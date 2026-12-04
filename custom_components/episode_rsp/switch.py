"""Switches: amp power plus DSP-gated bridge and filter enables."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass

from aioepisode.const import (
    TYPE_SET_BRIDGEMODE,
    TYPE_SET_HIGHPASSENABLE,
    TYPE_SET_HIGHTILTENABLE,
    TYPE_SET_LOWPASSENABLE,
    TYPE_SET_LOWTILTENABLE,
)
from aioepisode.models import ZoneState

from homeassistant.components.switch import SwitchEntity, SwitchEntityDescription
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from . import EpisodeConfigEntry
from .coordinator import EpisodeCoordinator
from .entity import EpisodeEntity

PARALLEL_UPDATES = 0


@dataclass(frozen=True, kw_only=True)
class EpisodeSwitchDescription(SwitchEntityDescription):
    """Zone DSP switch description."""

    is_on_fn: Callable[[ZoneState], bool]
    set_type: str
    enabled_default: bool = False


ZONE_SWITCHES = (
    EpisodeSwitchDescription(
        key="bridge",
        translation_key="bridge",
        entity_category=EntityCategory.CONFIG,
        is_on_fn=lambda zone: zone.bridged,
        set_type=TYPE_SET_BRIDGEMODE,
        enabled_default=True,
    ),
    EpisodeSwitchDescription(
        key="low_tilt",
        translation_key="low_tilt",
        entity_category=EntityCategory.CONFIG,
        is_on_fn=lambda zone: zone.low_tilt_enable,
        set_type=TYPE_SET_LOWTILTENABLE,
    ),
    EpisodeSwitchDescription(
        key="high_tilt",
        translation_key="high_tilt",
        entity_category=EntityCategory.CONFIG,
        is_on_fn=lambda zone: zone.high_tilt_enable,
        set_type=TYPE_SET_HIGHTILTENABLE,
    ),
    EpisodeSwitchDescription(
        key="lowpass",
        translation_key="lowpass",
        entity_category=EntityCategory.CONFIG,
        is_on_fn=lambda zone: zone.lowpass_enable,
        set_type=TYPE_SET_LOWPASSENABLE,
    ),
    EpisodeSwitchDescription(
        key="highpass",
        translation_key="highpass",
        entity_category=EntityCategory.CONFIG,
        is_on_fn=lambda zone: zone.highpass_enable,
        set_type=TYPE_SET_HIGHPASSENABLE,
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: EpisodeConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up Episode switches."""
    coordinator = entry.runtime_data
    entities: list[SwitchEntity] = [EpisodePowerSwitch(coordinator)]
    if coordinator.enable_dsp:
        for zone in coordinator.data.zones:
            for description in ZONE_SWITCHES:
                entities.append(EpisodeZoneSwitch(coordinator, zone.index, description))
    async_add_entities(entities)


class EpisodePowerSwitch(EpisodeEntity, SwitchEntity):
    """Device-wide amplifier power (Power Button mode only)."""

    _attr_translation_key = "power"

    def __init__(self, coordinator: EpisodeCoordinator) -> None:
        super().__init__(coordinator)
        self._attr_unique_id = f"{coordinator.device_id}_power"

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        self._async_update_visibility()
        self.async_on_remove(
            self.coordinator.async_add_listener(self._async_update_visibility)
        )

    @callback
    def _async_update_visibility(self) -> None:
        """Hide amp power when Voltage Trigger or Audio Sense owns power."""
        registry = er.async_get(self.hass)
        entry = registry.async_get(self.entity_id)
        if entry is None:
            return
        manual = self.coordinator.manual_power_controls
        if manual and entry.hidden_by is er.RegistryEntryHider.INTEGRATION:
            registry.async_update_entity(self.entity_id, hidden_by=None)
        elif not manual and entry.hidden_by is None:
            registry.async_update_entity(
                self.entity_id, hidden_by=er.RegistryEntryHider.INTEGRATION
            )

    @property
    def available(self) -> bool:
        return super().available and self.coordinator.manual_power_controls

    @property
    def is_on(self) -> bool:
        return self.coordinator.data.power_on and not self.coordinator.data.standby

    async def async_turn_on(self, **kwargs: object) -> None:
        if not self.coordinator.manual_power_controls:
            return
        await self.coordinator.async_set_amp_power(True)

    async def async_turn_off(self, **kwargs: object) -> None:
        if not self.coordinator.manual_power_controls:
            return
        await self.coordinator.async_set_amp_power(False)


class EpisodeZoneSwitch(EpisodeEntity, SwitchEntity):
    """Per-zone DSP switch."""

    entity_description: EpisodeSwitchDescription

    def __init__(
        self,
        coordinator: EpisodeCoordinator,
        index: int,
        description: EpisodeSwitchDescription,
    ) -> None:
        super().__init__(coordinator)
        self.entity_description = description
        self._index = index
        self._attr_unique_id = f"{coordinator.device_id}_z{index}_{description.key}"
        self._attr_translation_placeholders = {"zone": coordinator.zone(index).name}
        self._attr_entity_registry_enabled_default = description.enabled_default

    @property
    def is_on(self) -> bool:
        return self.entity_description.is_on_fn(self.coordinator.zone(self._index))

    async def async_turn_on(self, **kwargs: object) -> None:
        await self.coordinator.async_set_indexed(
            self.entity_description.set_type, self._index, "1"
        )

    async def async_turn_off(self, **kwargs: object) -> None:
        await self.coordinator.async_set_indexed(
            self.entity_description.set_type, self._index, "0"
        )
