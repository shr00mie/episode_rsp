# Episode Amplifier

Home Assistant custom integration for **Episode Response (EA-RSP)** multi-zone DSP amplifiers.

Domain: `episode_rsp`  
Library: [`aioepisode`](https://pypi.org/project/aioepisode/) (pinned in `manifest.json`)

## Install via Marketplace

<!--hide from marketplace:start-->
[![Open your Home Assistant instance and show the Marketplace repository.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=shr00mie&repository=episode_rsp&category=integration)

Or:
<!--hide from marketplace:end-->

1. Open **Settings → Marketplace**.
2. Accept the community-content warning if prompted.
3. Choose **Add from link** and paste:

   `https://github.com/shr00mie/episode_rsp`

4. Set the type to **Integration**, then download / install the latest release.
5. Add **Episode Amplifier** under **Settings → Devices & services** (host, credentials; model is auto-detected with a manual override).

Home Assistant installs `aioepisode` from the requirement pinned in the integration manifest. A restart may be required after updates.

## Supported models

| SKU | Stereo zones |
| --- | --- |
| EA-RSP-2D-200 | 1 |
| EA-RSP-8D-100 | 4 |
| EA-RSP-12D-100 | 6 |
| EA-RSP-16D-100 | 8 |

After host and credentials, the integration auto-detects topology from the API and lets you override the model.

## Dashboard card

The **Episode Amp Card** ships with this integration (no separate Marketplace plugin). After install, reload the browser and add:

```yaml
type: custom:episode-amp-card
entity: media_player.your_zone
grid_options:
  columns: full
  rows: auto
```

<img src="README-assets/preview.png" alt="Episode Amp Card preview" width="521" height="547" />

The integration serves `/episode_rsp/episode-amp-card.js` and registers it as a Lovelace module resource on setup. Card source and build files live under [`card/`](card/) in this repository.

**Sections layout:** use `grid_options.columns: full` (required for a full-width chassis).

YAML Lovelace mode: add `- url: /episode_rsp/episode-amp-card.js` with `type: module` under `lovelace: resources:` if the resource is not listed automatically.

**Upgrading from the standalone card:** If you previously installed the retired `episode-amp-card` plugin separately, uninstall it from HACS / Marketplace and remove its dashboard resource (`/hacsfiles/episode-amp-card/...` or `/local/community/episode-amp-card/...`) under **Settings → Dashboards → Resources** (or from `configuration.yaml` in YAML mode), then reload the browser. This integration only manages its own `/episode_rsp/episode-amp-card.js` resource and will not delete third-party or user-added resources automatically.

## Troubleshooting

- **Cannot connect**: Confirm host and LAN reachability from Home Assistant. The integration uses the amplifier web interface websocket at `ws://<host>/ws` on port 80. Leave the configured port at its default `8080`, or set it to `3000` to use the websocket server directly.
- **Communication**: The integration reads and controls the amplifier through the same websocket API as its web interface, so values such as turn-on volume match the web UI.
- **Status 403 / change default password**: Set a new password in the amplifier web UI, then add or reauthenticate the integration.
- **Voltage Trigger mode**: Standby status `701` is shown as off. Power follows the Voltage Trigger input, so manual power controls are hidden in that mode.
- **Entities unavailable**: The amp is offline; Home Assistant retries automatically.
- **Diagnostics**: Download from the integration card when opening an issue (credentials are redacted).

## Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md). Open a templated issue before non-trivial pull requests.

## Security

See [SECURITY.md](SECURITY.md) for private vulnerability reporting. Do not post passwords in public issues.

## Issues

Report bugs at https://github.com/shr00mie/episode_rsp/issues.

## License

MIT (see the `aioepisode` package and this repository).
