"""Config flow for Episode EA-RSP."""

from __future__ import annotations

from collections.abc import Mapping
from typing import Any

from aioepisode import (
    AmpIdentity,
    EpisodeAuthError,
    EpisodeDefaultPasswordError,
    EpisodeError,
    EpisodeVoltageTriggerError,
    KNOWN_MODELS,
    async_discover,
    topology_for_model,
)
import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.const import CONF_HOST, CONF_PASSWORD, CONF_PORT, CONF_USERNAME
from homeassistant.core import callback
from homeassistant.helpers.selector import (
    BooleanSelector,
    NumberSelector,
    NumberSelectorConfig,
    NumberSelectorMode,
    SelectSelector,
    SelectSelectorConfig,
    SelectSelectorMode,
    TextSelector,
    TextSelectorConfig,
    TextSelectorType,
)

from .const import (
    CONF_DETECTED_INPUT_COUNT,
    CONF_DETECTED_MODEL,
    CONF_DETECTED_ZONE_COUNT,
    CONF_ENABLE_DSP_CONTROLS,
    CONF_INPUT_COUNT,
    CONF_MODEL,
    CONF_STANDBY_WHEN_ALL_OFF,
    CONF_ZONE_COUNT,
    DEFAULT_ENABLE_DSP_CONTROLS,
    DEFAULT_MODEL,
    DEFAULT_PORT,
    DEFAULT_STANDBY_WHEN_ALL_OFF,
    DEFAULT_USERNAME,
    DOMAIN,
)

STEP_USER_DATA_SCHEMA = vol.Schema(
    {
        vol.Required(CONF_HOST): TextSelector(),
        vol.Required(CONF_PORT, default=DEFAULT_PORT): NumberSelector(
            NumberSelectorConfig(min=1, max=65535, mode=NumberSelectorMode.BOX)
        ),
        vol.Required(CONF_USERNAME, default=DEFAULT_USERNAME): TextSelector(),
        vol.Required(CONF_PASSWORD): TextSelector(
            TextSelectorConfig(type=TextSelectorType.PASSWORD)
        ),
    }
)


def _default_model(detected: str) -> str:
    if detected in KNOWN_MODELS:
        return detected
    return DEFAULT_MODEL


def _model_selector() -> SelectSelector:
    return SelectSelector(
        SelectSelectorConfig(
            options=list(KNOWN_MODELS),
            mode=SelectSelectorMode.DROPDOWN,
        )
    )


def _entry_data_from_selection(
    *,
    host: str,
    port: int,
    username: str,
    password: str,
    identity: AmpIdentity,
    model: str,
) -> dict[str, Any]:
    zone_count, input_count = topology_for_model(model)
    return {
        CONF_HOST: host,
        CONF_PORT: port,
        CONF_USERNAME: username,
        CONF_PASSWORD: password,
        CONF_MODEL: model,
        CONF_ZONE_COUNT: zone_count,
        CONF_INPUT_COUNT: input_count,
        CONF_DETECTED_MODEL: identity.detected_model,
        CONF_DETECTED_ZONE_COUNT: identity.zone_count,
        CONF_DETECTED_INPUT_COUNT: identity.input_count,
    }


class EpisodeConfigFlow(ConfigFlow, domain=DOMAIN):
    """Handle a config flow for Episode."""

    VERSION = 1

    def __init__(self) -> None:
        """Initialize flow state for the confirm step."""
        self._host: str | None = None
        self._port: int | None = None
        self._username: str | None = None
        self._password: str | None = None
        self._identity: AmpIdentity | None = None

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Handle a flow initialized by the user."""
        errors: dict[str, str] = {}
        if user_input is not None:
            host = str(user_input[CONF_HOST])
            port = int(user_input[CONF_PORT])
            username = str(user_input[CONF_USERNAME])
            password = str(user_input[CONF_PASSWORD])
            await self.async_set_unique_id(f"{host}:{port}")
            self._abort_if_unique_id_configured()
            identity, errors = await self._async_discover(
                host, port, username, password
            )
            if not errors and identity is not None:
                self._host = host
                self._port = port
                self._username = username
                self._password = password
                self._identity = identity
                return await self.async_step_confirm()

        return self.async_show_form(
            step_id="user",
            data_schema=STEP_USER_DATA_SCHEMA,
            errors=errors,
        )

    async def async_step_confirm(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Confirm or override the detected amplifier model."""
        assert self._identity is not None
        assert self._host is not None
        assert self._port is not None
        assert self._username is not None
        assert self._password is not None

        default_model = _default_model(self._identity.detected_model)
        if user_input is not None:
            model = str(user_input[CONF_MODEL])
            if model not in KNOWN_MODELS:
                model = DEFAULT_MODEL
            return self.async_create_entry(
                title=self._identity.name or self._host,
                data=_entry_data_from_selection(
                    host=self._host,
                    port=self._port,
                    username=self._username,
                    password=self._password,
                    identity=self._identity,
                    model=model,
                ),
                options={
                    CONF_STANDBY_WHEN_ALL_OFF: DEFAULT_STANDBY_WHEN_ALL_OFF,
                    CONF_ENABLE_DSP_CONTROLS: DEFAULT_ENABLE_DSP_CONTROLS,
                },
            )

        detected = self._identity.detected_model
        description_placeholders = {
            "detected_model": detected,
            "zone_count": str(self._identity.zone_count),
            "input_count": str(self._identity.input_count),
        }
        return self.async_show_form(
            step_id="confirm",
            data_schema=vol.Schema(
                {
                    vol.Required(CONF_MODEL, default=default_model): _model_selector(),
                }
            ),
            description_placeholders=description_placeholders,
        )

    async def async_step_reauth(
        self, entry_data: Mapping[str, Any]
    ) -> ConfigFlowResult:
        """Perform reauthentication when credentials fail."""
        return await self.async_step_reauth_confirm()

    async def async_step_reauth_confirm(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Confirm reauthentication with new credentials."""
        errors: dict[str, str] = {}
        reauth_entry = self._get_reauth_entry()
        if user_input is not None:
            username = str(user_input[CONF_USERNAME])
            password = str(user_input[CONF_PASSWORD])
            identity, errors = await self._async_discover(
                reauth_entry.data[CONF_HOST],
                reauth_entry.data[CONF_PORT],
                username,
                password,
            )
            if not errors and identity is not None:
                updates = {
                    CONF_USERNAME: username,
                    CONF_PASSWORD: password,
                    CONF_DETECTED_MODEL: identity.detected_model,
                    CONF_DETECTED_ZONE_COUNT: identity.zone_count,
                    CONF_DETECTED_INPUT_COUNT: identity.input_count,
                }
                if CONF_MODEL not in reauth_entry.data:
                    model = _default_model(identity.detected_model)
                    zone_count, input_count = topology_for_model(model)
                    updates[CONF_MODEL] = model
                    updates[CONF_ZONE_COUNT] = zone_count
                    updates[CONF_INPUT_COUNT] = input_count
                # Update listener in async_setup_entry schedules the reload.
                return self.async_update_and_abort(
                    reauth_entry,
                    data_updates=updates,
                )
        return self.async_show_form(
            step_id="reauth_confirm",
            data_schema=vol.Schema(
                {
                    vol.Required(
                        CONF_USERNAME,
                        default=reauth_entry.data.get(CONF_USERNAME, DEFAULT_USERNAME),
                    ): TextSelector(),
                    vol.Required(CONF_PASSWORD): TextSelector(
                        TextSelectorConfig(type=TextSelectorType.PASSWORD)
                    ),
                }
            ),
            errors=errors,
        )

    async def async_step_reconfigure(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Handle reconfiguration of host, port, and credentials."""
        errors: dict[str, str] = {}
        reconfigure_entry = self._get_reconfigure_entry()
        if user_input is not None:
            host = str(user_input[CONF_HOST])
            port = int(user_input[CONF_PORT])
            username = str(user_input[CONF_USERNAME])
            password = str(user_input[CONF_PASSWORD])
            identity, errors = await self._async_discover(
                host, port, username, password
            )
            if not errors and identity is not None:
                new_unique_id = f"{host}:{port}"
                await self.async_set_unique_id(new_unique_id)
                if new_unique_id == reconfigure_entry.unique_id:
                    self._abort_if_unique_id_mismatch()
                else:
                    # Host/port changed; abort only if another entry owns the id.
                    self._abort_if_unique_id_configured()
                model = str(
                    user_input.get(
                        CONF_MODEL,
                        reconfigure_entry.data.get(
                            CONF_MODEL, _default_model(identity.detected_model)
                        ),
                    )
                )
                if model not in KNOWN_MODELS:
                    model = _default_model(identity.detected_model)
                data = _entry_data_from_selection(
                    host=host,
                    port=port,
                    username=username,
                    password=password,
                    identity=identity,
                    model=model,
                )
                # Update listener in async_setup_entry schedules the reload.
                return self.async_update_and_abort(
                    reconfigure_entry,
                    unique_id=f"{host}:{port}",
                    title=identity.name or host,
                    data_updates=data,
                )
        current_model = reconfigure_entry.data.get(CONF_MODEL, DEFAULT_MODEL)
        return self.async_show_form(
            step_id="reconfigure",
            data_schema=vol.Schema(
                {
                    vol.Required(
                        CONF_HOST, default=reconfigure_entry.data[CONF_HOST]
                    ): TextSelector(),
                    vol.Required(
                        CONF_PORT, default=reconfigure_entry.data[CONF_PORT]
                    ): NumberSelector(
                        NumberSelectorConfig(
                            min=1, max=65535, mode=NumberSelectorMode.BOX
                        )
                    ),
                    vol.Required(
                        CONF_USERNAME,
                        default=reconfigure_entry.data[CONF_USERNAME],
                    ): TextSelector(),
                    vol.Required(CONF_PASSWORD): TextSelector(
                        TextSelectorConfig(type=TextSelectorType.PASSWORD)
                    ),
                    vol.Required(CONF_MODEL, default=current_model): _model_selector(),
                }
            ),
            errors=errors,
        )

    async def _async_discover(
        self, host: str, port: int, username: str, password: str
    ) -> tuple[AmpIdentity | None, dict[str, str]]:
        try:
            identity = await async_discover(host, port, username, password)
        except EpisodeDefaultPasswordError:
            return None, {"base": "default_password"}
        except EpisodeVoltageTriggerError:
            return None, {"base": "voltage_trigger"}
        except EpisodeAuthError:
            return None, {"base": "invalid_auth"}
        except (EpisodeError, OSError, TimeoutError):
            return None, {"base": "cannot_connect"}
        except Exception:  # noqa: BLE001
            return None, {"base": "unknown"}
        return identity, {}

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> EpisodeOptionsFlow:
        """Get the options flow for this handler."""
        return EpisodeOptionsFlow()


class EpisodeOptionsFlow(OptionsFlow):
    """Options for standby, DSP entities, and model override."""

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Manage Episode options."""
        if user_input is not None:
            model = str(user_input[CONF_MODEL])
            if model not in KNOWN_MODELS:
                model = DEFAULT_MODEL
            zone_count, input_count = topology_for_model(model)
            self.hass.config_entries.async_update_entry(
                self.config_entry,
                data={
                    **self.config_entry.data,
                    CONF_MODEL: model,
                    CONF_ZONE_COUNT: zone_count,
                    CONF_INPUT_COUNT: input_count,
                },
            )
            return self.async_create_entry(
                title="",
                data={
                    CONF_STANDBY_WHEN_ALL_OFF: user_input[CONF_STANDBY_WHEN_ALL_OFF],
                    CONF_ENABLE_DSP_CONTROLS: user_input[CONF_ENABLE_DSP_CONTROLS],
                },
            )
        options = self.config_entry.options
        current_model = self.config_entry.data.get(CONF_MODEL, DEFAULT_MODEL)
        return self.async_show_form(
            step_id="init",
            data_schema=vol.Schema(
                {
                    vol.Required(
                        CONF_MODEL,
                        default=current_model,
                    ): _model_selector(),
                    vol.Required(
                        CONF_STANDBY_WHEN_ALL_OFF,
                        default=options.get(
                            CONF_STANDBY_WHEN_ALL_OFF, DEFAULT_STANDBY_WHEN_ALL_OFF
                        ),
                    ): BooleanSelector(),
                    vol.Required(
                        CONF_ENABLE_DSP_CONTROLS,
                        default=options.get(
                            CONF_ENABLE_DSP_CONTROLS, DEFAULT_ENABLE_DSP_CONTROLS
                        ),
                    ): BooleanSelector(),
                }
            ),
        )
