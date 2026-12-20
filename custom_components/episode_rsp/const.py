"""Constants for the Episode Home Assistant integration."""

from typing import Final

from aioepisode.const import (
    DEFAULT_PORT as AIO_DEFAULT_PORT,
    DEFAULT_USERNAME as AIO_DEFAULT_USERNAME,
    KNOWN_MODELS as AIO_KNOWN_MODELS,
    MODEL_8D,
)

DOMAIN: Final = "episode_rsp"

DEFAULT_PORT: Final = AIO_DEFAULT_PORT
DEFAULT_USERNAME: Final = AIO_DEFAULT_USERNAME
DEFAULT_MODEL: Final = MODEL_8D
KNOWN_MODELS: Final[tuple[str, ...]] = AIO_KNOWN_MODELS

CONF_MODEL: Final = "model"
CONF_ZONE_COUNT: Final = "zone_count"
CONF_INPUT_COUNT: Final = "input_count"
CONF_DETECTED_MODEL: Final = "detected_model"
CONF_DETECTED_ZONE_COUNT: Final = "detected_zone_count"
CONF_DETECTED_INPUT_COUNT: Final = "detected_input_count"

CONF_STANDBY_WHEN_ALL_OFF: Final = "standby_when_all_off"
CONF_ENABLE_DSP_CONTROLS: Final = "enable_dsp_controls"

DEFAULT_STANDBY_WHEN_ALL_OFF: Final = True
DEFAULT_ENABLE_DSP_CONTROLS: Final = False

# One websocket configure request returns the full amplifier state, so each
# refresh reads the whole snapshot. UI commands confirm immediately.
POWER_POLL_OFF_SECONDS: Final = 3
POWER_POLL_ON_SECONDS: Final = 10
SOURCE_DEBOUNCE_SECONDS: Final = 0.25

MANUFACTURER: Final = "Episode"
