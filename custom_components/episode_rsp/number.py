"""Number entities for volume limits, trim, tilt, delay, and related DSP."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass

from aioepisode.const import (
    TYPE_SET_DELAYMS,
    TYPE_SET_GAINOFFSET,
    TYPE_SET_HIGHPASSFREQ,
    TYPE_SET_HIGHTILTFREQ,
    TYPE_SET_HIGHTILTGAIN,
    TYPE_SET_LOWPASSFREQ,
    TYPE_SET_LOWTILTFREQ,
    TYPE_SET_LOWTILTGAIN,
    TYPE_SET_MAXVOL,
    TYPE_SET_TURNONVOL,
    VOLUME_MAX,
    VOLUME_MIN,
)
from aioepisode.models import InputState, ZoneState

from homeassistant.components.number import (
    NumberDeviceClass,
    NumberEntity,
    NumberEntityDescription,
    NumberMode,
)
from homeassistant.const import EntityCategory, UnitOfFrequency, UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from . import EpisodeConfigEntry
from .coordinator import EpisodeCoordinator
from .entity import EpisodeEntity

PARALLEL_UPDATES = 0


@dataclass(frozen=True, kw_only=True)
class EpisodeNumberDescription(NumberEntityDescription):
    """Zone DSP number description."""

    value_fn: Callable[[ZoneState], float]
    set_type: str
    as_int: bool = True
    enabled_default: bool = False


# Day-to-day volume limits — always created.
DAY_TO_DAY_NUMBERS = (
    EpisodeNumberDescription(
        key="max_volume",
        translation_key="max_volume",
        native_min_value=VOLUME_MIN,
        native_max_value=VOLUME_MAX,
        native_step=1,
        mode=NumberMode.SLIDER,
        entity_category=EntityCategory.CONFIG,
        value_fn=lambda zone: float(zone.max_vol),
        set_type=TYPE_SET_MAXVOL,
        enabled_default=True,
    ),
    EpisodeNumberDescription(
        key="turn_on_volume",
        translation_key="turn_on_volume",
        native_min_value=VOLUME_MIN,
        native_max_value=VOLUME_MAX,
        native_step=1,
        mode=NumberMode.SLIDER,
        entity_category=EntityCategory.CONFIG,
        value_fn=lambda zone: float(zone.turn_on_vol),
        set_type=TYPE_SET_TURNONVOL,
        enabled_default=True,
    ),
)

# Installer / deep DSP — only when enable_dsp_controls is on.
DSP_NUMBERS = (
    EpisodeNumberDescription(
        key="gain_offset",
        translation_key="gain_offset",
        native_min_value=-10,
        native_max_value=10,
        native_step=1,
        entity_category=EntityCategory.CONFIG,
        value_fn=lambda zone: float(zone.gain_offset),
        set_type=TYPE_SET_GAINOFFSET,
    ),
    EpisodeNumberDescription(
        key="low_tilt_freq",
        translation_key="low_tilt_freq",
        native_min_value=20,
        native_max_value=20000,
        native_step=1,
        native_unit_of_measurement=UnitOfFrequency.HERTZ,
        device_class=NumberDeviceClass.FREQUENCY,
        entity_category=EntityCategory.CONFIG,
        value_fn=lambda zone: float(zone.low_tilt_freq),
        set_type=TYPE_SET_LOWTILTFREQ,
    ),
    EpisodeNumberDescription(
        key="low_tilt_gain",
        translation_key="low_tilt_gain",
        native_min_value=-12,
        native_max_value=12,
        native_step=1,
        native_unit_of_measurement="dB",
        entity_category=EntityCategory.CONFIG,
        value_fn=lambda zone: float(zone.low_tilt_gain),
        set_type=TYPE_SET_LOWTILTGAIN,
    ),
    EpisodeNumberDescription(
        key="high_tilt_freq",
        translation_key="high_tilt_freq",
        native_min_value=20,
        native_max_value=20000,
        native_step=1,
        native_unit_of_measurement=UnitOfFrequency.HERTZ,
        device_class=NumberDeviceClass.FREQUENCY,
        entity_category=EntityCategory.CONFIG,
        value_fn=lambda zone: float(zone.high_tilt_freq),
        set_type=TYPE_SET_HIGHTILTFREQ,
    ),
    EpisodeNumberDescription(
        key="high_tilt_gain",
        translation_key="high_tilt_gain",
        native_min_value=-12,
        native_max_value=12,
        native_step=1,
        native_unit_of_measurement="dB",
        entity_category=EntityCategory.CONFIG,
        value_fn=lambda zone: float(zone.high_tilt_gain),
        set_type=TYPE_SET_HIGHTILTGAIN,
    ),
    EpisodeNumberDescription(
        key="lowpass_freq",
        translation_key="lowpass_freq",
        native_min_value=20,
        native_max_value=20000,
        native_step=1,
        native_unit_of_measurement=UnitOfFrequency.HERTZ,
        device_class=NumberDeviceClass.FREQUENCY,
        entity_category=EntityCategory.CONFIG,
        value_fn=lambda zone: float(zone.lowpass_freq),
        set_type=TYPE_SET_LOWPASSFREQ,
    ),
    EpisodeNumberDescription(
        key="highpass_freq",
        translation_key="highpass_freq",
        native_min_value=20,
        native_max_value=20000,
        native_step=1,
        native_unit_of_measurement=UnitOfFrequency.HERTZ,
        device_class=NumberDeviceClass.FREQUENCY,
        entity_category=EntityCategory.CONFIG,
        value_fn=lambda zone: float(zone.highpass_freq),
        set_type=TYPE_SET_HIGHPASSFREQ,
    ),
    EpisodeNumberDescription(
        key="delay_ms",
        translation_key="delay_ms",
        native_min_value=0,
        native_max_value=12,
        native_step=0.1,
        native_unit_of_measurement=UnitOfTime.MILLISECONDS,
        device_class=NumberDeviceClass.DURATION,
        entity_category=EntityCategory.CONFIG,
        value_fn=lambda zone: float(zone.delay_ms),
        set_type=TYPE_SET_DELAYMS,
        as_int=False,
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: EpisodeConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up Episode numbers."""
    coordinator = entry.runtime_data
    descriptions = list(DAY_TO_DAY_NUMBERS)
    if coordinator.enable_dsp:
        descriptions.extend(DSP_NUMBERS)
    entities: list[NumberEntity] = [
        EpisodeZoneNumber(coordinator, zone.index, description)
        for zone in coordinator.data.zones
        for description in descriptions
    ]
    if coordinator.enable_dsp:
        entities.extend(
            EpisodeInputTrimNumber(coordinator, inp.index)
            for inp in coordinator.data.inputs
        )
    async_add_entities(entities)


class EpisodeZoneNumber(EpisodeEntity, NumberEntity):
    """Per-zone number."""

    entity_description: EpisodeNumberDescription

    def __init__(
        self,
        coordinator: EpisodeCoordinator,
        index: int,
        description: EpisodeNumberDescription,
    ) -> None:
        super().__init__(coordinator)
        self.entity_description = description
        self._index = index
        self._attr_unique_id = f"{coordinator.device_id}_z{index}_{description.key}"
        self._attr_translation_placeholders = {"zone": coordinator.zone(index).name}
        self._attr_entity_registry_enabled_default = description.enabled_default

    @property
    def native_value(self) -> float:
        return self.entity_description.value_fn(self.coordinator.zone(self._index))

    @property
    def native_min_value(self) -> float:
        if self.entity_description.key in ("max_volume", "turn_on_volume"):
            return float(VOLUME_MIN)
        return float(self.entity_description.native_min_value or 0)

    @property
    def native_max_value(self) -> float:
        # Max volume is always 0–100. Turn-on volume is capped at current max.
        if self.entity_description.key == "max_volume":
            return float(VOLUME_MAX)
        if self.entity_description.key == "turn_on_volume":
            return float(self.coordinator.zone(self._index).max_vol)
        return float(self.entity_description.native_max_value or VOLUME_MAX)

    async def async_set_native_value(self, value: float) -> None:
        if self.entity_description.key == "max_volume":
            value = max(VOLUME_MIN, min(VOLUME_MAX, value))
        elif self.entity_description.key == "turn_on_volume":
            value = max(VOLUME_MIN, min(self.native_max_value, value))
        if self.entity_description.as_int:
            raw = str(int(round(value)))
        else:
            raw = str(value)
        await self.coordinator.async_set_indexed(
            self.entity_description.set_type, self._index, raw
        )


class EpisodeInputTrimNumber(EpisodeEntity, NumberEntity):
    """Per-input trim."""

    _attr_translation_key = "input_trim"
    _attr_entity_category = EntityCategory.CONFIG
    _attr_native_min_value = -12
    _attr_native_max_value = 12
    _attr_native_step = 1
    _attr_mode = NumberMode.BOX
    _attr_entity_registry_enabled_default = False

    def __init__(self, coordinator: EpisodeCoordinator, index: int) -> None:
        super().__init__(coordinator)
        self._index = index
        self._attr_unique_id = f"{coordinator.device_id}_input{index}_trim"
        self._attr_translation_placeholders = {
            "name": coordinator.data.inputs[index].name
        }

    @property
    def native_value(self) -> float:
        inp: InputState = self.coordinator.data.inputs[self._index]
        return float(inp.trim)

    async def async_set_native_value(self, value: float) -> None:
        await self.coordinator.async_set_input_trim(self._index, int(round(value)))
