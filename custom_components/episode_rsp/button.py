"""Reboot button (no reply expected from the amp)."""

from __future__ import annotations

from homeassistant.components.button import ButtonEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from . import EpisodeConfigEntry
from .coordinator import EpisodeCoordinator
from .entity import EpisodeEntity

PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant,
    entry: EpisodeConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up the reboot button."""
    coordinator = entry.runtime_data
    if not coordinator.enable_dsp:
        return
    async_add_entities([EpisodeRebootButton(coordinator)])


class EpisodeRebootButton(EpisodeEntity, ButtonEntity):
    """Reboot the amplifier."""

    _attr_translation_key = "reboot"
    _attr_entity_category = EntityCategory.CONFIG
    _attr_entity_registry_enabled_default = False

    def __init__(self, coordinator: EpisodeCoordinator) -> None:
        super().__init__(coordinator)
        self._attr_unique_id = f"{coordinator.device_id}_reboot"

    async def async_press(self) -> None:
        await self.coordinator.async_reboot()
