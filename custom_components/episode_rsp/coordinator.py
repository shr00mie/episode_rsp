"""DataUpdateCoordinator for the Episode EA-RSP."""

from __future__ import annotations

from collections.abc import Awaitable, Callable, Coroutine
from datetime import timedelta
from typing import Any, Literal
import asyncio
import logging

from aioepisode import (
    AmpState,
    EpisodeAuthError,
    EpisodeClient,
    EpisodeCommandError,
    EpisodeError,
    EpisodeVoltageTriggerError,
    ZoneState,
    parse_bool01,
    parse_indexed_map,
    volume_from_ha,
)
from aioepisode.const import (
    ATTR_VALUE,
    OUTPUT_GROUP_MAX,
    OUTPUT_GROUPS,
    SOURCE_DISCONNECTED,
    STATUS_STANDBY,
    TYPE_GET_MUTEOUTPUT,
    TYPE_GET_OUTPUTGROUP,
    TYPE_GET_OUTPUTSOURCE1,
    TYPE_GET_OUTPUTVOL,
    TYPE_SET_MAXVOL,
    TYPE_SET_TURNONVOL,
    VOLUME_MAX,
    VOLUME_MIN,
)

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed, HomeAssistantError
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .const import (
    CONF_ENABLE_DSP_CONTROLS,
    CONF_INPUT_COUNT,
    CONF_MODEL,
    CONF_STANDBY_WHEN_ALL_OFF,
    CONF_ZONE_COUNT,
    DEFAULT_ENABLE_DSP_CONTROLS,
    DEFAULT_MODEL,
    DEFAULT_STANDBY_WHEN_ALL_OFF,
    DOMAIN,
    POWER_POLL_OFF_SECONDS,
    POWER_POLL_ON_SECONDS,
    SOURCE_DEBOUNCE_SECONDS,
)

ConfirmKind = Literal["volumes", "mutes", "sources", "groups", "runtime", "full"]

_LOGGER = logging.getLogger(__name__)


class EpisodeCoordinator(DataUpdateCoordinator[AmpState]):
    """Poll the amp and expose command helpers."""

    config_entry: ConfigEntry

    def __init__(
        self,
        hass: HomeAssistant,
        client: EpisodeClient,
        config_entry: ConfigEntry,
    ) -> None:
        super().__init__(
            hass,
            _LOGGER,
            name="Episode EA-RSP",
            update_interval=timedelta(seconds=POWER_POLL_OFF_SECONDS),
            config_entry=config_entry,
        )
        self.client = client
        self.device_id = f"{client.host}:{client.port}"
        self._zone_entity_ids: dict[int, str] = {}
        # Last commanded turn-on volumes. Control4 also distrusts get_turnonvol;
        # some firmware replies mirror maxvol and would couple the two knobs.
        self._turn_on_cmd: dict[int, int] = {}
        self._debounced_confirm: dict[str, asyncio.TimerHandle] = {}
        self._debounced_source: dict[
            int, tuple[asyncio.TimerHandle, asyncio.Future[bool]]
        ] = {}

    @property
    def amp_name(self) -> str:
        if self.data is None:
            return "Episode Amp"
        return self.data.name

    @property
    def model(self) -> str:
        return self.config_entry.data.get(CONF_MODEL, DEFAULT_MODEL)

    @property
    def zone_count(self) -> int | None:
        return self.config_entry.data.get(CONF_ZONE_COUNT)

    @property
    def input_count(self) -> int | None:
        return self.config_entry.data.get(CONF_INPUT_COUNT)

    @property
    def enable_dsp(self) -> bool:
        return self.config_entry.options.get(
            CONF_ENABLE_DSP_CONTROLS, DEFAULT_ENABLE_DSP_CONTROLS
        )

    @property
    def standby_when_all_off(self) -> bool:
        return self.config_entry.options.get(
            CONF_STANDBY_WHEN_ALL_OFF, DEFAULT_STANDBY_WHEN_ALL_OFF
        )

    @property
    def manual_power_controls(self) -> bool:
        """Expose amp/zone power only in Power Button mode."""
        if self.data is None:
            return True
        return self.data.manual_power_controls

    def register_zone_entity(self, index: int, entity_id: str) -> None:
        """Map a zone index to its media_player entity_id for grouping."""
        self._zone_entity_ids[index] = entity_id

    def zone_entity_id(self, index: int) -> str | None:
        return self._zone_entity_ids.get(index)

    def zone_index_for_entity_id(self, entity_id: str) -> int:
        for index, registered in self._zone_entity_ids.items():
            if registered == entity_id:
                return index
        raise HomeAssistantError(
            translation_domain=DOMAIN,
            translation_key="unknown_group_member",
            translation_placeholders={"entity_id": entity_id},
        )

    def group_member_entity_ids(self, index: int) -> list[str]:
        """Return entity_ids sharing this zone's amp output group (self first)."""
        group = self.zone(index).output_group
        members = [
            self._zone_entity_ids[zone.index]
            for zone in sorted(self.data.zones, key=lambda item: item.index)
            if zone.output_group == group and zone.index in self._zone_entity_ids
        ]
        self_id = self._zone_entity_ids.get(index)
        if self_id is None:
            return members
        return [self_id, *[member for member in members if member != self_id]]

    def _allocate_solo_group(self, index: int) -> int:
        """Pick a free output-group letter for an unjoined zone."""
        used_by_others = {
            zone.output_group
            for zone in self.data.zones
            if zone.index != index
        }
        for candidate in range(OUTPUT_GROUP_MAX + 1):
            if candidate not in used_by_others:
                return candidate
        # More zones than letters: prefer the least-populated letter.
        counts = {candidate: 0 for candidate in range(OUTPUT_GROUP_MAX + 1)}
        for zone in self.data.zones:
            if zone.index == index:
                continue
            counts[zone.output_group] = counts.get(zone.output_group, 0) + 1
        return min(counts, key=lambda key: (counts[key], key))

    def zone(self, index: int) -> ZoneState:
        return self.data.zone(index)

    def source_list(self) -> list[str]:
        """Input names plus None for a disconnected zone source."""
        return ["None", *[item.name for item in self.data.inputs]]

    def source_name(self, zone: ZoneState) -> str | None:
        if zone.source < 0:
            return "None"
        if zone.source >= len(self.data.inputs):
            return f"Input {zone.source + 1}"
        return self.data.inputs[zone.source].name

    def source_index_for_name(self, name: str) -> int:
        if name == "None":
            return SOURCE_DISCONNECTED
        for item in self.data.inputs:
            if item.name == name:
                return item.index
        raise HomeAssistantError(
            translation_domain=DOMAIN,
            translation_key="unknown_source",
            translation_placeholders={"source": name},
        )

    @staticmethod
    def output_group_label(group: int) -> str:
        for label, value in OUTPUT_GROUPS.items():
            if value == group:
                return label
        return "A"

    def _amp_is_on(self, state: AmpState | None = None) -> bool:
        data = self.data if state is None else state
        return data is not None and data.power_on and not data.standby

    def _sync_update_interval(self, state: AmpState | None = None) -> None:
        """Poll power faster while off; slower while on."""
        seconds = (
            POWER_POLL_ON_SECONDS if self._amp_is_on(state) else POWER_POLL_OFF_SECONDS
        )
        self.update_interval = timedelta(seconds=seconds)

    async def _async_update_data(self) -> AmpState:
        previous = self.data
        try:
            if previous is None:
                state = await self._async_full_poll(None)
            else:
                was_on = self._amp_is_on(previous)
                power_on, standby = await self._async_fetch_power()
                is_on = power_on and not standby
                # Poll power only while steady (on or off); full sync on off→on.
                if is_on and not was_on:
                    state = await self._async_full_poll(previous)
                else:
                    previous.power_on = power_on
                    previous.standby = standby
                    previous.last_status = self.client.last_status
                    previous.last_type = self.client.last_type
                    state = previous
        except EpisodeAuthError as err:
            raise ConfigEntryAuthFailed("Invalid credentials") from err
        except EpisodeVoltageTriggerError as err:
            ir.async_create_issue(
                self.hass,
                DOMAIN,
                "voltage_trigger_mode",
                is_fixable=False,
                severity=ir.IssueSeverity.ERROR,
                translation_key="voltage_trigger_mode",
            )
            raise UpdateFailed(str(err)) from err
        except (EpisodeError, TimeoutError, OSError, ConnectionError) as err:
            raise UpdateFailed(str(err)) from err
        ir.async_delete_issue(self.hass, DOMAIN, "voltage_trigger_mode")
        self._sync_update_interval(state)
        return state

    async def _async_full_poll(self, previous: AmpState | None) -> AmpState:
        state = await self.client.async_poll(
            include_dsp=self.enable_dsp,
            zone_count=self.zone_count,
            input_count=self.input_count,
            model=self.model,
        )
        if previous is not None:
            for zone in state.zones:
                try:
                    old = previous.zone(zone.index)
                except (IndexError, KeyError):
                    continue
                if zone.source < 0:
                    zone.last_source = old.last_source
        self._reconcile_turn_on_volumes(state)
        return state

    async def _async_fetch_power(self) -> tuple[bool, bool]:
        try:
            power_on = await self.client.async_get_powerstatus()
            standby = self.client.last_status == STATUS_STANDBY
        except EpisodeCommandError as err:
            if err.status == STATUS_STANDBY:
                return False, True
            raise
        return power_on and not standby, standby

    async def _async_fetch_indexed(self, msg_type: str) -> dict[int, str]:
        payload = (await self.client.async_get(msg_type)).get(ATTR_VALUE)
        return parse_indexed_map(payload)

    def _apply_volumes(self, state: AmpState, volumes: dict[int, str]) -> None:
        for zone in state.zones:
            raw = volumes.get(zone.index)
            if raw is None:
                continue
            try:
                zone.volume = int(float(raw))
            except ValueError:
                continue

    def _apply_mutes(self, state: AmpState, mutes: dict[int, str]) -> None:
        for zone in state.zones:
            raw = mutes.get(zone.index)
            if raw is None:
                continue
            zone.muted = parse_bool01(raw)

    def _apply_sources(self, state: AmpState, sources: dict[int, str]) -> None:
        for zone in state.zones:
            raw = sources.get(zone.index)
            if raw is None:
                continue
            try:
                source = int(raw)
            except ValueError:
                source = SOURCE_DISCONNECTED
            if source >= 0:
                zone.last_source = source
            zone.source = source

    def _apply_groups(self, state: AmpState, groups: dict[int, str]) -> None:
        for zone in state.zones:
            raw = groups.get(zone.index)
            if raw is None:
                continue
            try:
                group = int(raw)
            except ValueError:
                continue
            zone.output_group = max(0, min(OUTPUT_GROUP_MAX, group))

    async def _async_runtime_poll(self, previous: AmpState) -> AmpState:
        """Light poll: power + volume/mute/source/group only."""
        power_on, standby = await self._async_fetch_power()
        volumes = await self._async_fetch_indexed(TYPE_GET_OUTPUTVOL)
        mutes = await self._async_fetch_indexed(TYPE_GET_MUTEOUTPUT)
        sources = await self._async_fetch_indexed(TYPE_GET_OUTPUTSOURCE1)
        groups = await self._async_fetch_indexed(TYPE_GET_OUTPUTGROUP)

        previous.power_on = power_on
        previous.standby = standby
        previous.last_status = self.client.last_status
        previous.last_type = self.client.last_type
        self._apply_volumes(previous, volumes)
        self._apply_mutes(previous, mutes)
        self._apply_sources(previous, sources)
        self._apply_groups(previous, groups)
        return previous

    async def _async_confirm_volumes(self) -> None:
        if self.data is None:
            return
        volumes = await self._async_fetch_indexed(TYPE_GET_OUTPUTVOL)
        self._apply_volumes(self.data, volumes)
        self._publish_optimistic()

    async def _async_confirm_mutes(self) -> None:
        if self.data is None:
            return
        mutes = await self._async_fetch_indexed(TYPE_GET_MUTEOUTPUT)
        self._apply_mutes(self.data, mutes)
        self._publish_optimistic()

    async def _async_confirm_sources(self) -> None:
        if self.data is None:
            return
        power_on, standby = await self._async_fetch_power()
        sources = await self._async_fetch_indexed(TYPE_GET_OUTPUTSOURCE1)
        mutes = await self._async_fetch_indexed(TYPE_GET_MUTEOUTPUT)
        self.data.power_on = power_on
        self.data.standby = standby
        self._apply_sources(self.data, sources)
        self._apply_mutes(self.data, mutes)
        self._publish_optimistic()

    async def _async_confirm_groups(self) -> None:
        if self.data is None:
            return
        groups = await self._async_fetch_indexed(TYPE_GET_OUTPUTGROUP)
        sources = await self._async_fetch_indexed(TYPE_GET_OUTPUTSOURCE1)
        self._apply_groups(self.data, groups)
        self._apply_sources(self.data, sources)
        self._publish_optimistic()

    async def _async_confirm_runtime(self) -> None:
        if self.data is None:
            return
        await self._async_runtime_poll(self.data)
        self._publish_optimistic()

    async def _async_confirm_full(self) -> None:
        state = await self._async_full_poll(self.data)
        self._sync_update_interval(state)
        self.async_set_updated_data(state)

    def _reconcile_turn_on_volumes(self, state: AmpState) -> None:
        """Keep turn-on distinct from max when get_turnonvol mirrors maxvol."""
        for zone in state.zones:
            commanded = self._turn_on_cmd.get(zone.index)
            if commanded is None:
                if zone.turn_on_vol != zone.max_vol:
                    self._turn_on_cmd[zone.index] = zone.turn_on_vol
                continue
            commanded = max(0, min(zone.max_vol, commanded))
            self._turn_on_cmd[zone.index] = commanded
            if zone.turn_on_vol == commanded:
                continue
            if zone.turn_on_vol == zone.max_vol and commanded != zone.max_vol:
                _LOGGER.debug(
                    "Zone %s get_turnonvol mirrored max_vol=%s; keeping commanded %s",
                    zone.index,
                    zone.max_vol,
                    commanded,
                )
                zone.turn_on_vol = commanded
                continue
            # Amp/web UI reported a different non-mirrored value — adopt it.
            self._turn_on_cmd[zone.index] = zone.turn_on_vol

    def _publish_optimistic(self) -> None:
        """Push in-memory amp state to entities after a UI command."""
        if self.data is not None:
            self._sync_update_interval(self.data)
            self.async_set_updated_data(self.data)

    def _schedule_confirm(self, kind: ConfirmKind, delay: float = 0.25) -> None:
        """Debounce a targeted confirm GET for the aspect that changed."""
        confirmers: dict[ConfirmKind, Callable[[], Coroutine[Any, Any, None]]] = {
            "volumes": self._async_confirm_volumes,
            "mutes": self._async_confirm_mutes,
            "sources": self._async_confirm_sources,
            "groups": self._async_confirm_groups,
            "runtime": self._async_confirm_runtime,
            "full": self._async_confirm_full,
        }
        pending = self._debounced_confirm.pop(kind, None)
        if pending is not None:
            pending.cancel()

        def _fire() -> None:
            self._debounced_confirm.pop(kind, None)
            self.hass.async_create_task(
                confirmers[kind](),
                name=f"{DOMAIN}_confirm_{kind}",
            )

        self._debounced_confirm[kind] = self.hass.loop.call_later(delay, _fire)

    async def _async_run_command(
        self,
        awaitable: Awaitable[None],
        *,
        confirm: ConfirmKind | None = "runtime",
    ) -> None:
        try:
            await awaitable
        except EpisodeAuthError as err:
            raise ConfigEntryAuthFailed("Invalid credentials") from err
        except EpisodeError as err:
            raise HomeAssistantError(
                translation_domain=DOMAIN,
                translation_key="command_failed",
            ) from err
        if confirm is not None:
            self._schedule_confirm(confirm)

    async def async_set_volume(self, index: int, ha_level: float) -> None:
        volume = volume_from_ha(ha_level)

        async def _set() -> None:
            await self.client.async_set_output_volume(index, volume)
            self.zone(index).volume = volume
            self._publish_optimistic()

        await self._async_run_command(_set(), confirm="volumes")

    async def async_volume_step(self, index: int, up: bool) -> None:
        async def _step() -> None:
            await self.client.async_volume_step(index, up)
            zone = self.zone(index)
            zone.volume = max(
                VOLUME_MIN,
                min(VOLUME_MAX, zone.volume + (1 if up else -1)),
            )
            self._publish_optimistic()

        await self._async_run_command(_step(), confirm="volumes")

    async def async_set_mute(self, index: int, muted: bool) -> None:
        async def _mute() -> None:
            await self.client.async_set_mute(index, muted)
            self.zone(index).muted = muted
            self._publish_optimistic()

        await self._async_run_command(_mute(), confirm="mutes")

    def _cancel_pending_source(self, index: int) -> None:
        """Cancel a queued source switch for a zone so only the latest sends."""
        pending = self._debounced_source.pop(index, None)
        if pending is None:
            return
        handle, waiter = pending
        handle.cancel()
        if not waiter.done():
            waiter.set_result(False)

    async def async_shutdown(self) -> None:
        """Cancel pending debounce timers when unloading."""
        for index in list(self._debounced_source):
            self._cancel_pending_source(index)
        for handle in self._debounced_confirm.values():
            handle.cancel()
        self._debounced_confirm.clear()
        await super().async_shutdown()

    async def async_select_source(self, index: int, source_name: str) -> None:
        source = self.source_index_for_name(source_name)
        zone = self.zone(index)
        self._cancel_pending_source(index)

        # Reflect the requested source immediately while debouncing rapid edits.
        zone.source = source
        if source != SOURCE_DISCONNECTED:
            zone.muted = False
        self._publish_optimistic()

        waiter: asyncio.Future[bool] = self.hass.loop.create_future()

        def _ready() -> None:
            self._debounced_source.pop(index, None)
            if not waiter.done():
                waiter.set_result(True)

        handle = self.hass.loop.call_later(SOURCE_DEBOUNCE_SECONDS, _ready)
        self._debounced_source[index] = (handle, waiter)
        try:
            should_send = await waiter
        except asyncio.CancelledError:
            handle.cancel()
            if self._debounced_source.get(index) == (handle, waiter):
                self._debounced_source.pop(index, None)
            raise
        if not should_send:
            return

        async def _select() -> None:
            if source == SOURCE_DISCONNECTED:
                await self.client.async_set_source(index, SOURCE_DISCONNECTED)
                zone.source = SOURCE_DISCONNECTED
                self._publish_optimistic()
                return
            await self.client.async_set_powerstatus(True)
            await self.client.async_set_source(index, source)
            await self.client.async_set_mute(index, False)
            zone.source = source
            zone.muted = False
            self.data.power_on = True
            self.data.standby = False
            self._publish_optimistic()

        await self._async_run_command(_select(), confirm="sources")

    async def async_turn_zone_on(self, index: int) -> None:
        if not self.manual_power_controls:
            raise HomeAssistantError(
                translation_domain=DOMAIN,
                translation_key="power_mode_automatic",
            )
        self._cancel_pending_source(index)
        zone = self.zone(index)
        source = zone.last_source if zone.last_source >= 0 else 0

        async def _on() -> None:
            await self.client.async_set_powerstatus(True)
            await self.client.async_set_source(index, source)
            await self.client.async_set_mute(index, False)
            zone.source = source
            zone.muted = False
            self.data.power_on = True
            self.data.standby = False
            self._publish_optimistic()

        await self._async_run_command(_on(), confirm="sources")

    async def async_turn_zone_off(self, index: int) -> None:
        if not self.manual_power_controls:
            raise HomeAssistantError(
                translation_domain=DOMAIN,
                translation_key="power_mode_automatic",
            )
        self._cancel_pending_source(index)

        async def _off() -> None:
            await self.client.async_set_mute(index, True)
            await self.client.async_set_source(index, SOURCE_DISCONNECTED)
            zone = self.zone(index)
            zone.muted = True
            zone.source = SOURCE_DISCONNECTED
            others_connected = any(
                z.is_connected for z in self.data.zones if z.index != index
            )
            if self.standby_when_all_off and not others_connected:
                await self.client.async_set_powerstatus(False)
                self.data.power_on = False
                self.data.standby = True
            self._publish_optimistic()

        await self._async_run_command(_off(), confirm="runtime")

    async def async_set_amp_power(self, on: bool) -> None:
        if not self.manual_power_controls:
            raise HomeAssistantError(
                translation_domain=DOMAIN,
                translation_key="power_mode_automatic",
            )

        async def _power() -> None:
            await self.client.async_set_powerstatus(on)
            self.data.power_on = on
            self.data.standby = not on
            self._publish_optimistic()

        await self._async_run_command(_power(), confirm="runtime")

    async def async_set_indexed(self, msg_type: str, index: int, value: str) -> None:
        if msg_type == TYPE_SET_TURNONVOL and self.data is not None:
            max_vol = self.zone(index).max_vol
            clamped = max(VOLUME_MIN, min(max_vol, int(round(float(value)))))
            value = str(clamped)
            self._turn_on_cmd[index] = clamped
        elif msg_type == TYPE_SET_MAXVOL:
            new_max = max(VOLUME_MIN, min(VOLUME_MAX, int(round(float(value)))))
            value = str(new_max)
            if index in self._turn_on_cmd and self._turn_on_cmd[index] > new_max:
                self._turn_on_cmd[index] = new_max

        async def _set() -> None:
            await self.client.async_set_dsp_field(msg_type, index, value)
            if self.data is not None:
                zone = self.zone(index)
                if msg_type == TYPE_SET_MAXVOL:
                    zone.max_vol = int(round(float(value)))
                    if zone.turn_on_vol > zone.max_vol:
                        zone.turn_on_vol = zone.max_vol
                elif msg_type == TYPE_SET_TURNONVOL:
                    zone.turn_on_vol = int(round(float(value)))
                self.async_set_updated_data(self.data)

        await self._async_run_command(_set(), confirm=None)

    async def async_set_input_trim(self, index: int, value: int) -> None:
        await self._async_run_command(
            self.client.async_set_input_trim(index, value),
            confirm=None,
        )

    async def async_join_zones(self, index: int, member_entity_ids: list[str]) -> None:
        """Assign listed zones (plus self) to this zone's amp output group."""
        target_group = self.zone(index).output_group
        target_source = self.zone(index).source
        indexes = {index}
        for entity_id in member_entity_ids:
            indexes.add(self.zone_index_for_entity_id(entity_id))

        async def _join() -> None:
            for zone_index in sorted(indexes):
                await self.client.async_set_output_group(zone_index, target_group)
                self.zone(zone_index).output_group = target_group
                # Joiners adopt the host zone's source.
                if zone_index != index:
                    await self.client.async_set_source(zone_index, target_source)
                    self.zone(zone_index).source = target_source
            self._publish_optimistic()

        await self._async_run_command(_join(), confirm="groups")

    async def async_unjoin_zone(self, index: int) -> None:
        """Move a zone onto its own amp output-group letter."""
        solo_group = self._allocate_solo_group(index)

        async def _unjoin() -> None:
            await self.client.async_set_output_group(index, solo_group)
            self.zone(index).output_group = solo_group
            self._publish_optimistic()

        await self._async_run_command(_unjoin(), confirm="groups")

    async def async_set_output_group_label(self, index: int, label: str) -> None:
        """Move a zone to amp output-group letter A–F; adopt peer source if any."""
        try:
            group = OUTPUT_GROUPS[label.upper()]
        except KeyError as err:
            raise HomeAssistantError(
                translation_domain=DOMAIN,
                translation_key="unknown_output_group",
                translation_placeholders={"group": label},
            ) from err

        peer = next(
            (
                zone
                for zone in self.data.zones
                if zone.index != index and zone.output_group == group
            ),
            None,
        )

        async def _set_group() -> None:
            await self.client.async_set_output_group(index, group)
            zone = self.zone(index)
            zone.output_group = group
            if peer is not None:
                await self.client.async_set_source(index, peer.source)
                zone.source = peer.source
            self._publish_optimistic()

        await self._async_run_command(_set_group(), confirm="groups")

    async def async_reboot(self) -> None:
        await self._async_run_command(self.client.async_reboot(), confirm="full")
