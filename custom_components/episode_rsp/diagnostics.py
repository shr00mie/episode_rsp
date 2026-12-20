"""Diagnostics dump with credentials and device identifiers redacted."""

from __future__ import annotations

from typing import Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.const import CONF_PASSWORD, CONF_USERNAME
from homeassistant.core import HomeAssistant

from . import EpisodeConfigEntry

TO_REDACT = {
    CONF_PASSWORD,
    CONF_USERNAME,
    "password",
    "username",
    "serialnumber",
    "serial_number",
    "macaddress",
    "mac_address",
}


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant,
    entry: EpisodeConfigEntry,
) -> dict[str, Any]:
    """Return diagnostics for a config entry."""
    coordinator = entry.runtime_data
    data = coordinator.data
    return {
        "entry": async_redact_data(dict(entry.as_dict()), TO_REDACT),
        "amp": {
            "name": data.name,
            "model": data.model,
            "power_on": data.power_on,
            "standby": data.standby,
            "auto_mode": data.auto_mode,
            "manual_power_controls": data.manual_power_controls,
            "temperature": data.temperature,
            "ip": async_redact_data(data.ip, TO_REDACT),
            "last_status": data.last_status,
            "last_type": data.last_type,
            "inputs": [
                {"index": item.index, "name": item.name, "trim": item.trim}
                for item in data.inputs
            ],
            "zones": [
                {
                    "index": zone.index,
                    "name": zone.name,
                    "volume": zone.volume,
                    "muted": zone.muted,
                    "source": zone.source,
                    "last_source": zone.last_source,
                    "output_group": zone.output_group,
                    "max_vol": zone.max_vol,
                    "turn_on_vol": zone.turn_on_vol,
                    "stereo_mono": zone.stereo_mono,
                    "bridged": zone.bridged,
                    "dsp_preset": zone.dsp_preset,
                }
                for zone in data.zones
            ],
        },
        "client": {
            "host": coordinator.client.host,
            "port": coordinator.client.port,
            "last_status": coordinator.client.last_status,
            "last_type": coordinator.client.last_type,
            "last_payloads": async_redact_data(
                coordinator.client.last_payloads, TO_REDACT
            ),
        },
    }
