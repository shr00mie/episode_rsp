"""Serve and register the bundled Episode Amp Card Lovelace module."""

from __future__ import annotations

import json
import logging
from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.components.lovelace.const import LOVELACE_DATA
from homeassistant.components.lovelace.resources import ResourceStorageCollection
from homeassistant.const import EVENT_HOMEASSISTANT_STARTED
from homeassistant.core import Event, HomeAssistant

from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)

CARD_FILENAME = "episode-amp-card.js"
CARD_URL_PATH = f"/{DOMAIN}/{CARD_FILENAME}"
_REGISTERED = f"{DOMAIN}_frontend_registered"
# Drop legacy Marketplace/HACS plugin paths after the card was folded in.
_LEGACY_CARD_URL_MARKERS = (
    "/local/community/episode-amp-card/",
    "/hacsfiles/episode-amp-card/",
)


def _read_card_version() -> str:
    """Return the integration version from manifest.json for cache busting."""
    manifest_path = Path(__file__).parent / "manifest.json"
    try:
        data = json.loads(manifest_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return "0"
    return str(data.get("version", "0"))


def _is_card_url(url: object) -> bool:
    """True if url points at this card, with or without ?v= / host prefix."""
    if not isinstance(url, str):
        return False
    path = url.split("?", 1)[0]
    return path.endswith(CARD_URL_PATH)


def _is_legacy_card_url(url: object) -> bool:
    """True if url is the retired standalone episode-amp-card plugin."""
    if not isinstance(url, str):
        return False
    path = url.split("?", 1)[0]
    return any(marker in path for marker in _LEGACY_CARD_URL_MARKERS)


async def _async_register_lovelace_resource(hass: HomeAssistant) -> None:
    """Create or update the storage-mode Lovelace module resource."""
    lovelace_data = hass.data.get(LOVELACE_DATA)
    if lovelace_data is None:
        if hass.is_running:
            _LOGGER.warning(
                "Lovelace not initialised: card is served at %s but not "
                "registered as a resource",
                CARD_URL_PATH,
            )
            return

        async def _on_started(_event: Event) -> None:
            await _async_register_lovelace_resource(hass)

        hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STARTED, _on_started)
        return

    resources = lovelace_data.resources
    if not isinstance(resources, ResourceStorageCollection):
        if any(_is_card_url(item.get("url")) for item in resources.async_items() or []):
            return
        _LOGGER.warning(
            "Lovelace resources are in YAML mode and the card is not listed: "
            "add '- url: %s' with 'type: module' under 'lovelace: resources:' "
            "in configuration.yaml",
            CARD_URL_PATH,
        )
        return

    if not resources.loaded:
        await resources.async_load()
        resources.loaded = True

    # Remove retired standalone plugin resources so Lovelace does not try to
    # load a 404 and show Configuration error for custom:episode-amp-card.
    for item in list(resources.async_items()):
        if _is_legacy_card_url(item.get("url")):
            await resources.async_delete_item(item["id"])
            _LOGGER.info("Removed legacy Episode Amp card resource %s", item.get("url"))

    version = await hass.async_add_executor_job(_read_card_version)
    url = f"{CARD_URL_PATH}?v={version}"
    for item in resources.async_items():
        if item["url"].startswith(CARD_URL_PATH) or _is_card_url(item["url"]):
            if item["url"] != url:
                await resources.async_update_item(item["id"], {"url": url})
            return
    await resources.async_create_item({"res_type": "module", "url": url})


async def async_register_frontend(hass: HomeAssistant) -> None:
    """Serve www/ and register the card for Lovelace + frontend bootstrap."""
    if hass.data.get(_REGISTERED):
        # Static path / extra_js survive entry reload; still refresh the
        # Lovelace resource URL so a version bump cache-busts the browser.
        await _async_register_lovelace_resource(hass)
        return
    hass.data[_REGISTERED] = True

    card_path = Path(__file__).parent / "www" / CARD_FILENAME
    exists = await hass.async_add_executor_job(card_path.is_file)
    if not exists:
        _LOGGER.error("Bundled card missing at %s", card_path)
        return

    await hass.http.async_register_static_paths(
        [StaticPathConfig(CARD_URL_PATH, str(card_path), False)]
    )
    # Also register as an extra module so the card is imported with the
    # frontend shell (not only via Lovelace resources after paint).
    version = await hass.async_add_executor_job(_read_card_version)
    add_extra_js_url(hass, f"{CARD_URL_PATH}?v={version}")
    await _async_register_lovelace_resource(hass)
