# Contributing to Episode Amplifier (`episode_rsp`)

Thanks for helping improve the Home Assistant Marketplace integration for Episode EA-RSP amplifiers (including the bundled Episode Amp Card).

## Issues first

1. Search [existing issues](https://github.com/shr00mie/episode_rsp/issues) (open and closed).
2. Open an issue with the **Bug report** or **Feature request** template before non-trivial code changes.
3. Keep “how do I…?” setup questions on the [Home Assistant Community](https://community.home-assistant.io/) unless they reveal a bug.

When filing a bug, attach **Diagnostics** from the integration card when possible (credentials are redacted). Never paste amplifier passwords. For dashboard UI bugs, include a minimal YAML snippet and browser console errors.

## Pull requests

Pull requests are welcome after an issue is agreed (docs/typo fixes can skip that).

- Link the related issue.
- Keep changes focused.
- Do not commit credentials, `.env` files, or unredacted diagnostics.
- Protocol-only changes may belong in [`aioepisode`](https://github.com/shr00mie/aioepisode) instead.
- Card source lives under [`card/`](card/) in this repository. Rebuild with `npm ci && npm run build`, then copy `dist/episode-amp-card.js` to `custom_components/episode_rsp/www/`.

Development happens in a private monorepo and is synced into this public Marketplace repository. Public PRs are reviewed and ported by the maintainer.

## Related repositories

- Protocol library: [aioepisode](https://github.com/shr00mie/aioepisode)
