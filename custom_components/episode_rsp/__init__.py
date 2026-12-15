"""The Episode EA-RSP integration."""

from __future__ import annotations

from aioepisode import (
    EpisodeAuthError,
    EpisodeClient,
    EpisodeError,
    EpisodeVoltageTriggerError,
    topology_for_model,
)

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_HOST, CONF_PASSWORD, CONF_PORT, CONF_USERNAME, Platform
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed, ConfigEntryError, ConfigEntryNotReady
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.device_registry import DeviceEntry

from .const import (
    CONF_DETECTED_INPUT_COUNT,
    CONF_DETECTED_MODEL,
    CONF_DETECTED_ZONE_COUNT,
    CONF_INPUT_COUNT,
    CONF_MODEL,
    CONF_ZONE_COUNT,
    DEFAULT_MODEL,
    DOMAIN,
    KNOWN_MODELS,
)
from .coordinator import EpisodeCoordinator
from .frontend import async_register_frontend

type EpisodeConfigEntry = ConfigEntry[EpisodeCoordinator]

PLATFORMS: list[Platform] = [
    Platform.MEDIA_PLAYER,
    Platform.SWITCH,
    Platform.NUMBER,
    Platform.SELECT,
    Platform.SENSOR,
    Platform.BUTTON,
]


def _default_model(detected: str) -> str:
    if detected in KNOWN_MODELS:
        return detected
    return DEFAULT_MODEL


async def _async_migrate_topology(
    hass: HomeAssistant,
    entry: EpisodeConfigEntry,
    client: EpisodeClient,
) -> None:
    """Fill model/zone keys for entries created before auto-detect."""
    if CONF_MODEL in entry.data and CONF_ZONE_COUNT in entry.data:
        return
    identity = await client.async_discover_identity()
    model = entry.data.get(CONF_MODEL) or _default_model(identity.detected_model)
    if model not in KNOWN_MODELS:
        model = _default_model(identity.detected_model)
    zone_count, input_count = topology_for_model(model)
    hass.config_entries.async_update_entry(
        entry,
        data={
            **entry.data,
            CONF_MODEL: model,
            CONF_ZONE_COUNT: zone_count,
            CONF_INPUT_COUNT: input_count,
            CONF_DETECTED_MODEL: identity.detected_model,
            CONF_DETECTED_ZONE_COUNT: identity.zone_count,
            CONF_DETECTED_INPUT_COUNT: identity.input_count,
        },
    )


async def async_setup_entry(hass: HomeAssistant, entry: EpisodeConfigEntry) -> None:
    """Set up Episode from a config entry."""
    # Register the bundled Lovelace card before talking to the amp so a slow
    # or retrying setup cannot leave custom:episode-amp-card as a 404
    # Configuration error on dashboards.
    await async_register_frontend(hass)

    client = EpisodeClient(
        entry.data[CONF_HOST],
        entry.data[CONF_PORT],
        entry.data[CONF_USERNAME],
        entry.data[CONF_PASSWORD],
    )
    try:
        await client.async_connect()
        await _async_migrate_topology(hass, entry, client)
    except EpisodeVoltageTriggerError as err:
        ir.async_create_issue(
            hass,
            DOMAIN,
            "voltage_trigger_mode",
            is_fixable=False,
            severity=ir.IssueSeverity.ERROR,
            translation_key="voltage_trigger_mode",
        )
        raise ConfigEntryError(
            "Amplifier is in Voltage Trigger mode; switch to audio mode in the web UI"
        ) from err
    except EpisodeAuthError as err:
        raise ConfigEntryAuthFailed("Invalid credentials") from err
    except (OSError, TimeoutError, EpisodeError) as err:
        raise ConfigEntryNotReady(f"Unable to connect to amplifier: {err}") from err

    coordinator = EpisodeCoordinator(hass, client, entry)
    try:
        await coordinator.async_config_entry_first_refresh()
    except Exception:
        await client.async_disconnect()
        raise

    entry.runtime_data = coordinator
    entry.async_on_unload(entry.add_update_listener(_async_update_listener))
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)


async def async_unload_entry(hass: HomeAssistant, entry: EpisodeConfigEntry) -> None:
    """Unload a config entry."""
    await hass.config_entries.async_unload_platforms_or_raise(entry, PLATFORMS)
    await entry.runtime_data.client.async_disconnect()


async def async_remove_config_entry_device(
    hass: HomeAssistant,
    config_entry: EpisodeConfigEntry,
    device_entry: DeviceEntry,
) -> bool:
    """Allow deleting only devices that are no longer the live amplifier."""
    return not any(
        identifier[0] == DOMAIN and identifier[1] == config_entry.runtime_data.device_id
        for identifier in device_entry.identifiers
    )


async def _async_update_listener(hass: HomeAssistant, entry: EpisodeConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)
