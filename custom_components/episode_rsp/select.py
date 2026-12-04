"""Select entities for DSP preset and optional installer DSP controls."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass

from aioepisode.const import (
    DSP_PRESETS,
    HPF_LPF_SLOPES,
    LIMITER_OPTIONS,
    SOURCE2_MODE_OPTIONS,
    STEREO_MONO_OPTIONS,
    TYPE_SET_DSPPRESET,
    TYPE_SET_HIGHPASSFILTER,
    TYPE_SET_LIMITER,
    TYPE_SET_LOWPASSFILTER,
    TYPE_SET_OUTPUTSOURCE2,
    TYPE_SET_OUTPUTSOURCE2MODE,
    TYPE_SET_STEREOMONO,
)
from aioepisode.models import ZoneState

from homeassistant.components.select import SelectEntity, SelectEntityDescription
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from . import EpisodeConfigEntry
from .coordinator import EpisodeCoordinator
from .entity import EpisodeEntity

PARALLEL_UPDATES = 0

DSP_BY_VALUE = {value: name for name, value in DSP_PRESETS.items()}
STEREO_BY_VALUE = {value: name for name, value in STEREO_MONO_OPTIONS.items()}
SOURCE2_MODE_BY_VALUE = {value: name for name, value in SOURCE2_MODE_OPTIONS.items()}


def _dsp_current(zone: ZoneState) -> str:
    return DSP_BY_VALUE.get(zone.dsp_preset, str(zone.dsp_preset))


def _dsp_to_api(option: str) -> str:
    return str(DSP_PRESETS[option])


def _stereo_current(zone: ZoneState) -> str:
    return STEREO_BY_VALUE.get(zone.stereo_mono, "Stereo")


def _source2_options(coordinator: EpisodeCoordinator) -> list[str]:
    return ["Disconnected", *[item.name for item in coordinator.data.inputs]]


def _source2_to_api(coordinator: EpisodeCoordinator, option: str) -> str:
    if option == "Disconnected":
        return "-1"
    for item in coordinator.data.inputs:
        if item.name == option:
            return str(item.index)
    raise ValueError(option)


@dataclass(frozen=True, kw_only=True)
class EpisodeSelectDescription(SelectEntityDescription):
    """Zone DSP select description."""

    current_fn: Callable[[ZoneState], str]
    set_type: str
    option_to_api: Callable[[str], str] | None = None
    enabled_default: bool = False


# Day-to-day — always created.
DAY_TO_DAY_SELECTS = (
    EpisodeSelectDescription(
        key="dsp_preset",
        translation_key="dsp_preset",
        options=list(DSP_PRESETS.keys()),
        entity_category=EntityCategory.CONFIG,
        current_fn=_dsp_current,
        set_type=TYPE_SET_DSPPRESET,
        option_to_api=_dsp_to_api,
        enabled_default=True,
    ),
)

# Installer / deep DSP — only when enable_dsp_controls is on.
DSP_SELECTS = (
    EpisodeSelectDescription(
        key="stereo_mono",
        translation_key="stereo_mono",
        options=list(STEREO_MONO_OPTIONS.keys()),
        entity_category=EntityCategory.CONFIG,
        current_fn=_stereo_current,
        set_type=TYPE_SET_STEREOMONO,
        option_to_api=lambda option: STEREO_MONO_OPTIONS[option],
        enabled_default=True,
    ),
    EpisodeSelectDescription(
        key="source2_mode",
        translation_key="source2_mode",
        options=list(SOURCE2_MODE_OPTIONS.keys()),
        entity_category=EntityCategory.CONFIG,
        current_fn=lambda zone: SOURCE2_MODE_BY_VALUE.get(zone.source2_mode, "Off"),
        set_type=TYPE_SET_OUTPUTSOURCE2MODE,
        option_to_api=lambda option: SOURCE2_MODE_OPTIONS[option],
    ),
    EpisodeSelectDescription(
        key="lowpass_slope",
        translation_key="lowpass_slope",
        options=list(HPF_LPF_SLOPES),
        entity_category=EntityCategory.CONFIG,
        current_fn=lambda zone: zone.lowpass_filter,
        set_type=TYPE_SET_LOWPASSFILTER,
    ),
    EpisodeSelectDescription(
        key="highpass_slope",
        translation_key="highpass_slope",
        options=list(HPF_LPF_SLOPES),
        entity_category=EntityCategory.CONFIG,
        current_fn=lambda zone: zone.highpass_filter,
        set_type=TYPE_SET_HIGHPASSFILTER,
    ),
    EpisodeSelectDescription(
        key="limiter",
        translation_key="limiter",
        options=list(LIMITER_OPTIONS),
        entity_category=EntityCategory.CONFIG,
        current_fn=lambda zone: zone.limiter,
        set_type=TYPE_SET_LIMITER,
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: EpisodeConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up Episode selects."""
    coordinator = entry.runtime_data
    descriptions = list(DAY_TO_DAY_SELECTS)
    if coordinator.enable_dsp:
        descriptions.extend(DSP_SELECTS)
    entities: list[SelectEntity] = [
        EpisodeZoneSelect(coordinator, zone.index, description)
        for zone in coordinator.data.zones
        for description in descriptions
    ]
    if coordinator.enable_dsp:
        entities.extend(
            EpisodeSource2Select(coordinator, zone.index)
            for zone in coordinator.data.zones
        )
    async_add_entities(entities)


class EpisodeZoneSelect(EpisodeEntity, SelectEntity):
    """Per-zone select."""

    entity_description: EpisodeSelectDescription

    def __init__(
        self,
        coordinator: EpisodeCoordinator,
        index: int,
        description: EpisodeSelectDescription,
    ) -> None:
        super().__init__(coordinator)
        self.entity_description = description
        self._index = index
        self._attr_unique_id = f"{coordinator.device_id}_z{index}_{description.key}"
        self._attr_translation_placeholders = {"zone": coordinator.zone(index).name}
        self._attr_entity_registry_enabled_default = description.enabled_default

    @property
    def current_option(self) -> str | None:
        return self.entity_description.current_fn(self.coordinator.zone(self._index))

    async def async_select_option(self, option: str) -> None:
        convert = self.entity_description.option_to_api
        raw = option if convert is None else convert(option)
        await self.coordinator.async_set_indexed(
            self.entity_description.set_type, self._index, raw
        )


class EpisodeSource2Select(EpisodeEntity, SelectEntity):
    """Paging overlay source; not part of media_player source_list."""

    _attr_translation_key = "source2"
    _attr_entity_category = EntityCategory.CONFIG
    _attr_entity_registry_enabled_default = False

    def __init__(self, coordinator: EpisodeCoordinator, index: int) -> None:
        super().__init__(coordinator)
        self._index = index
        self._attr_unique_id = f"{coordinator.device_id}_z{index}_source2"
        self._attr_translation_placeholders = {"zone": coordinator.zone(index).name}

    @property
    def options(self) -> list[str]:
        return _source2_options(self.coordinator)

    @property
    def current_option(self) -> str | None:
        zone = self.coordinator.zone(self._index)
        if zone.source2 < 0:
            return "Disconnected"
        if zone.source2 < len(self.coordinator.data.inputs):
            return self.coordinator.data.inputs[zone.source2].name
        return f"Input {zone.source2 + 1}"

    async def async_select_option(self, option: str) -> None:
        raw = _source2_to_api(self.coordinator, option)
        await self.coordinator.async_set_indexed(
            TYPE_SET_OUTPUTSOURCE2, self._index, raw
        )
