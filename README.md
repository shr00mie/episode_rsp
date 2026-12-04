# Episode Amplifier

Home Assistant custom integration for **Episode Response (EA-RSP)** multi-zone DSP amplifiers.

Domain: `episode_rsp`  
Library: [`aioepisode`](https://pypi.org/project/aioepisode/) (pinned in `manifest.json`)

## Install via Marketplace

1. Open **Settings → Marketplace**.
2. Accept the community-content warning if prompted.
3. Choose **Add from link** and paste:

   `https://github.com/shr00mie/episode_rsp`

4. Download / install the latest release, then add **Episode Amplifier** under **Settings → Devices & services**.

Home Assistant installs `aioepisode` from the requirement pinned in the integration manifest (PyPI preferred; git tag until trusted publishing is configured). A restart may be required after updates.

## Supported models

| SKU | Stereo zones |
| --- | --- |
| EA-RSP-2D-200 | 1 |
| EA-RSP-8D-100 | 4 |
| EA-RSP-12D-100 | 6 |
| EA-RSP-16D-100 | 8 |

After host and credentials, the integration auto-detects topology from the API and lets you override the model.

## Issues

Report bugs at https://github.com/shr00mie/episode_rsp/issues.

## License

MIT (see the `aioepisode` package and this repository).
