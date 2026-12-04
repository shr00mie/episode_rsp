"""Temperature sensor (Celsius; live EA-RSP-8D-100 reports integer °C)."""

from __future__ import annotations

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.const import EntityCategory, UnitOfTemperature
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
    """Set up the temperature sensor."""
    coordinator = entry.runtime_data
    if not coordinator.enable_dsp:
        return
    async_add_entities([EpisodeTemperatureSensor(coordinator)])


class EpisodeTemperatureSensor(EpisodeEntity, SensorEntity):
    """Amplifier temperature."""

    _attr_translation_key = "temperature"
    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_device_class = SensorDeviceClass.TEMPERATURE
    _attr_native_unit_of_measurement = UnitOfTemperature.CELSIUS
    _attr_entity_registry_enabled_default = False

    def __init__(self, coordinator: EpisodeCoordinator) -> None:
        super().__init__(coordinator)
        self._attr_unique_id = f"{coordinator.device_id}_temperature"

    @property
    def native_value(self) -> float | None:
        raw = self.coordinator.data.temperature
        if raw is None or raw == "":
            return None
        try:
            return float(raw)
        except ValueError:
            return None
