"""Shared entity helpers for Episode devices."""

from __future__ import annotations

from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import CONF_MODEL, DEFAULT_MODEL, DOMAIN, MANUFACTURER
from .coordinator import EpisodeCoordinator


class EpisodeEntity(CoordinatorEntity[EpisodeCoordinator]):
    """Base entity attached to the amplifier device."""

    _attr_has_entity_name = True

    def __init__(self, coordinator: EpisodeCoordinator) -> None:
        super().__init__(coordinator)
        model = coordinator.config_entry.data.get(CONF_MODEL, DEFAULT_MODEL)
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, coordinator.device_id)},
            manufacturer=MANUFACTURER,
            model=model,
            name=coordinator.amp_name,
            configuration_url=f"http://{coordinator.client.host}",
        )
