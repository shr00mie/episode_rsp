"""Zone media players for Episode EA-RSP."""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from aioepisode import volume_to_ha
from aioepisode.const import OUTPUT_GROUPS

from homeassistant.components.media_player import (
    MediaPlayerDeviceClass,
    MediaPlayerEntity,
    MediaPlayerEntityFeature,
    MediaPlayerState,
)
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv, entity_platform
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from . import EpisodeConfigEntry
from .coordinator import EpisodeCoordinator
from .entity import EpisodeEntity

PARALLEL_UPDATES = 0

SUPPORT_ZONE_BASE = (
    MediaPlayerEntityFeature.VOLUME_MUTE
    | MediaPlayerEntityFeature.VOLUME_SET
    | MediaPlayerEntityFeature.VOLUME_STEP
    | MediaPlayerEntityFeature.SELECT_SOURCE
    | MediaPlayerEntityFeature.GROUPING
)

SUPPORT_ZONE_POWER = (
    MediaPlayerEntityFeature.TURN_ON | MediaPlayerEntityFeature.TURN_OFF
)

SERVICE_SET_OUTPUT_GROUP = "set_output_group"
ATTR_GROUP = "group"


async def async_setup_entry(
    hass: HomeAssistant,
    entry: EpisodeConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up zone media players."""
    coordinator = entry.runtime_data
    async_add_entities(
        EpisodeZoneMediaPlayer(coordinator, zone.index) for zone in coordinator.data.zones
    )

    platform = entity_platform.async_get_current_platform()
    platform.async_register_entity_service(
        SERVICE_SET_OUTPUT_GROUP,
        {
            vol.Required(ATTR_GROUP): vol.All(
                cv.string,
                vol.Upper,
                vol.In(list(OUTPUT_GROUPS)),
            )
        },
        "async_set_output_group",
    )


class EpisodeZoneMediaPlayer(EpisodeEntity, MediaPlayerEntity):
    """One stereo output as a speaker zone."""

    _attr_device_class = MediaPlayerDeviceClass.SPEAKER
    _attr_translation_key = "zone"

    def __init__(self, coordinator: EpisodeCoordinator, index: int) -> None:
        super().__init__(coordinator)
        self._index = index
        self._attr_unique_id = f"{coordinator.device_id}_zone_{index}"
        self._attr_translation_placeholders = {"name": coordinator.zone(index).name}

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        self.coordinator.register_zone_entity(self._index, self.entity_id)

    @property
    def supported_features(self) -> MediaPlayerEntityFeature:
        features = SUPPORT_ZONE_BASE
        if self.coordinator.manual_power_controls:
            features |= SUPPORT_ZONE_POWER
        return features

    @property
    def state(self) -> MediaPlayerState:
        data = self.coordinator.data
        zone = data.zone(self._index)
        # Disconnected outputs are truly off.
        if not zone.is_connected:
            return MediaPlayerState.OFF
        # Voltage-trigger / audio-sense often reports powerstatus=false while
        # zones remain commandable. MediaPlayerEntity strips volume/mute/source
        # from state attributes when OFF, which breaks the Episode Amp card.
        if not data.power_on or data.standby:
            return MediaPlayerState.IDLE
        return MediaPlayerState.ON

    @property
    def volume_level(self) -> float | None:
        return volume_to_ha(self.coordinator.zone(self._index).volume)

    @property
    def is_volume_muted(self) -> bool:
        return self.coordinator.zone(self._index).muted

    @property
    def source(self) -> str | None:
        return self.coordinator.source_name(self.coordinator.zone(self._index))

    @property
    def source_list(self) -> list[str]:
        return self.coordinator.source_list()

    @property
    def group_members(self) -> list[str] | None:
        members = self.coordinator.group_member_entity_ids(self._index)
        return members or None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        zone = self.coordinator.zone(self._index)
        label = self.coordinator.output_group_label(zone.output_group)
        return {
            "episode_zone_index": self._index,
            "episode_zone_name": zone.name,
            "episode_output_group": zone.output_group,
            "episode_output_group_label": label,
        }

    async def async_set_volume_level(self, volume: float) -> None:
        await self.coordinator.async_set_volume(self._index, volume)

    async def async_volume_up(self) -> None:
        await self.coordinator.async_volume_step(self._index, True)

    async def async_volume_down(self) -> None:
        await self.coordinator.async_volume_step(self._index, False)

    async def async_mute_volume(self, mute: bool) -> None:
        await self.coordinator.async_set_mute(self._index, mute)

    async def async_select_source(self, source: str) -> None:
        await self.coordinator.async_select_source(self._index, source)

    async def async_turn_on(self) -> None:
        if not self.coordinator.manual_power_controls:
            return
        await self.coordinator.async_turn_zone_on(self._index)

    async def async_turn_off(self) -> None:
        if not self.coordinator.manual_power_controls:
            return
        await self.coordinator.async_turn_zone_off(self._index)

    async def async_join_players(self, group_members: list[str]) -> None:
        await self.coordinator.async_join_zones(self._index, group_members)

    async def async_unjoin_player(self) -> None:
        await self.coordinator.async_unjoin_zone(self._index)

    async def async_set_output_group(self, group: str) -> None:
        """Entity service: move this zone to amp output-group letter A–F."""
        await self.coordinator.async_set_output_group_label(self._index, group)
