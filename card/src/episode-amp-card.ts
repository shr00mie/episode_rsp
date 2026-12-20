import {LitElement, html, nothing} from "lit";
import {property, state} from "lit/decorators.js";

import brandMarkUrl from "../assets/brand-mark.png?url";
import {defineEpisodeElement} from "./define-element";
import {setGroupedVolume, setZoneGroup} from "./group-sync";
import {ensureHaCardShim} from "./ha-card-shim";
import {
  DOMAIN,
  cloneZones,
  createDraftZones,
  groupLabel,
  isLiveConfig,
  zonesFromHass,
} from "./hass-zones";
import {
  applyOptimistic,
  holdOptimistic,
  type OptimisticMap,
} from "./optimistic";
import {
  entitySuggestionFor,
  getEpisodeAmpCardConfigForm,
  stubMediaPlayerEntity,
} from "./card-editor";
import {cardHostStyles, cardStyles} from "./styles/card.css";
import type {
  EpisodeAmpCardConfig,
  HomeAssistant,
  LovelaceCardGridOptions,
  ZoneGroup,
  ZoneState,
} from "./types";
import {groupsForZoneCount} from "./types";
import {colsForWidth, layoutForZoneCount} from "./zone-layout";
import "./zone-strip";

export {createDraftZones} from "./hass-zones";

export const CARD_TYPE = "episode-amp-card";
export const CARD_NAME = "Episode Amplifier";
export const CARD_DESCRIPTION =
  "Multi-zone volume, power, source, and group controls for Episode EA-RSP amplifiers.";

export class EpisodeAmpCard extends LitElement {
  static override styles = [cardStyles, cardHostStyles];

  static getStubConfig(
    _hass?: HomeAssistant,
    entities?: string[],
    entitiesFallback?: string[],
  ): EpisodeAmpCardConfig {
    return {
      entity: stubMediaPlayerEntity(entities, entitiesFallback),
    };
  }

  static getConfigForm() {
    return getEpisodeAmpCardConfigForm();
  }

  @property({attribute: false})
  hass?: HomeAssistant;

  @state()
  private _config?: EpisodeAmpCardConfig;

  /** Local/optimistic zone strip state (draft or while awaiting HA). */
  @state()
  private _zones: ZoneState[] = createDraftZones();

  /** Active mixer columns from host/section width vs preferred row. */
  @state()
  private _cols = layoutForZoneCount(4).preferredCols;

  /** True while a fader drag is in progress — skip hass overwrite. */
  #volumeDragging = false;
  #volumePushTimer = 0;
  #volumeIdleTimer = 0;
  #volumesAtDragStart: number[] | null = null;
  /** Commanded values preferred over stale polls until HA catches up. */
  #optimistic: OptimisticMap = new Map();
  #resizeObserver: ResizeObserver | null = null;

  setConfig(config: EpisodeAmpCardConfig): void {
    if (!config || typeof config !== "object") {
      throw new Error("Invalid configuration for episode-amp-card");
    }

    // Config from Lovelace is frozen — copy before use.
    this._config = {
      ...config,
      entities: config.entities ? [...config.entities] : undefined,
      zones: config.zones ? cloneZones(config.zones) : undefined,
    };

    if (!isLiveConfig(this._config)) {
      this._zones = cloneZones(
        this._config.zones?.length ? this._config.zones : createDraftZones(),
      );
    } else {
      this.#syncFromHass();
    }
  }

  getCardSize(): number {
    const cols = this._cols || layoutForZoneCount(this._zones.length).preferredCols;
    const rows = Math.max(1, Math.ceil(this._zones.length / cols));
    return Math.max(3, 2 + rows * 2);
  }

  getGridOptions(): LovelaceCardGridOptions {
    // Fill the section cell so ResizeObserver sees real section width.
    // Visible ha-card stays fit-content (hugs zones); wrap uses host width.
    return {
      columns: "full",
      rows: "auto",
      min_columns: 6,
      min_rows: 6,
    };
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#resizeObserver = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? this.clientWidth;
      this.#syncCols(width);
    });
    this.#resizeObserver.observe(this);
  }

  override disconnectedCallback(): void {
    this.#resizeObserver?.disconnect();
    this.#resizeObserver = null;
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("hass") && isLiveConfig(this._config)) {
      this.#syncFromHass();
    }
    if (changed.has("_zones")) {
      this.#syncCols(this.clientWidth || layoutForZoneCount(this._zones.length).wrapAtPx);
    }
  }

  protected override firstUpdated(): void {
    ensureHaCardShim();
    if (!this._config) {
      this.setConfig({zones: createDraftZones()});
    }
    this.#syncCols(this.clientWidth);
  }

  protected override render() {
    const live = isLiveConfig(this._config);
    const missing =
      live && this.hass && this._zones.every((zone) => !zone.entityId);
    const layout = layoutForZoneCount(this._zones.length);
    const cols = this._cols;

    return html`
      <ha-card>
        <div class="brand-header">
          <img
            class="brand-mark"
            src=${brandMarkUrl}
            alt="Episode"
            draggable="false"
          />
        </div>
        ${missing
          ? html`<p class="card-status">
              Zone media players not found. Check
              <code>entity</code> / <code>entities</code> in the card config.
            </p>`
          : nothing}
        <div
          class="mixer"
          role="group"
          aria-label="Amplifier zones"
          data-cols=${cols}
          style=${`--cols: ${cols}; --cols-preferred: ${layout.preferredCols}; --cols-compact: ${layout.compactCols}`}
        >
          ${this._zones.map(
            (zone, index) => html`
              <episode-zone-strip
                .zone=${zone}
                .index=${index}
                .groups=${groupsForZoneCount(this._zones.length)}
                @zone-power=${this.#onPower}
                @zone-source=${this.#onSource}
                @zone-volume=${this.#onVolume}
                @zone-group=${this.#onGroup}
              ></episode-zone-strip>
            `,
          )}
        </div>
      </ha-card>
    `;
  }

  #syncCols(hostWidthPx: number): void {
    const next = colsForWidth(this._zones.length, hostWidthPx || 0);
    if (next !== this._cols) {
      this._cols = next;
    }
  }

  #syncFromHass(): void {
    if (this.#volumeDragging) {
      return;
    }
    const mapped = zonesFromHass(this.hass, this._config ?? {});
    if (mapped?.length) {
      this._zones = applyOptimistic(mapped, this.#optimistic);
      return;
    }
    if (isLiveConfig(this._config)) {
      this._zones = [];
      return;
    }
    this._zones = cloneZones(
      this._config?.zones?.length ? this._config.zones : createDraftZones(),
    );
  }

  #callService(
    domain: string,
    service: string,
    data?: Record<string, unknown>,
    entityId?: string,
  ): void {
    const hass = this.hass;
    if (!hass?.callService || !entityId) {
      return;
    }
    void hass.callService(domain, service, data, {entity_id: entityId});
  }

  #onPower(event: CustomEvent<{index: number; power: boolean}>): void {
    const {index, power} = event.detail;
    const zone = this._zones[index];
    if (!zone || zone.unavailable) {
      return;
    }

    // UI looks like power; HA action is zone mute (unmuted ⇔ “on”).
    this._zones = this._zones.map((item, i) =>
      i === index ? {...item, power} : item,
    );
    if (zone.entityId) {
      holdOptimistic(this.#optimistic, zone.entityId, {power});
    }

    this.#callService(
      "media_player",
      "volume_mute",
      {is_volume_muted: !power},
      zone.entityId,
    );
  }

  #onSource(event: CustomEvent<{index: number; source: string}>): void {
    const {index, source} = event.detail;
    const zone = this._zones[index];
    if (!zone || zone.unavailable) {
      return;
    }

    this._zones = this._zones.map((item, i) =>
      i === index ? {...item, source} : item,
    );
    if (zone.entityId) {
      holdOptimistic(this.#optimistic, zone.entityId, {source});
    }

    this.#callService(
      "media_player",
      "select_source",
      {source},
      zone.entityId,
    );
  }

  #pushVolumesToHass(): void {
    const baseline = this.#volumesAtDragStart;
    this._zones.forEach((zone, i) => {
      if (!zone.entityId || zone.unavailable) {
        return;
      }
      if (baseline && zone.volume === baseline[i]) {
        return;
      }
      holdOptimistic(this.#optimistic, zone.entityId, {volume: zone.volume});
      this.#callService(
        "media_player",
        "volume_set",
        {volume_level: zone.volume / 100},
        zone.entityId,
      );
    });
    // Next throttle window only sends further deltas.
    this.#volumesAtDragStart = this._zones.map((zone) => zone.volume);
  }

  #onVolume(event: CustomEvent<{index: number; volume: number}>): void {
    const {index, volume} = event.detail;
    if (this._zones[index]?.unavailable) {
      return;
    }
    if (!this.#volumeDragging) {
      this.#volumesAtDragStart = this._zones.map((zone) => zone.volume);
    }
    this.#volumeDragging = true;
    this._zones = setGroupedVolume(this._zones, index, volume);

    window.clearTimeout(this.#volumePushTimer);
    this.#volumePushTimer = window.setTimeout(() => {
      this.#pushVolumesToHass();
    }, 120);

    window.clearTimeout(this.#volumeIdleTimer);
    this.#volumeIdleTimer = window.setTimeout(() => {
      window.clearTimeout(this.#volumePushTimer);
      this.#pushVolumesToHass();
      this.#volumeDragging = false;
      this.#volumesAtDragStart = null;
      // Do not syncFromHass here — that snaps to stale HA until the amp
      // poll catches up. Optimistic holds keep the commanded volumes.
    }, 400);
  }

  #onGroup(event: CustomEvent<{index: number; group: ZoneGroup}>): void {
    const {index, group} = event.detail;
    const zone = this._zones[index];
    if (!zone || zone.unavailable) {
      return;
    }

    this._zones = setZoneGroup(this._zones, index, group);
    // Hold optimistic state for every zone the group sync may have touched.
    for (const item of this._zones) {
      if (item.entityId) {
        holdOptimistic(this.#optimistic, item.entityId, {
          group: item.group,
          source: item.source,
        });
      }
    }

    this.#callService(
      DOMAIN,
      "set_output_group",
      {group: groupLabel(group)},
      zone.entityId,
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "episode-amp-card": EpisodeAmpCard;
  }
}

defineEpisodeElement(CARD_TYPE, EpisodeAmpCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: CARD_TYPE,
  name: CARD_NAME,
  description: CARD_DESCRIPTION,
  preview: true,
  documentationURL: "https://github.com/shr00mie/episode_rsp",
  getEntitySuggestion: (hass, context) => {
    const entityId = context.entity_id ?? context.entityId;
    if (!entityId) {
      return null;
    }
    const platform = hass.entities?.[entityId]?.platform;
    return entitySuggestionFor({entity_id: entityId, platform}, CARD_TYPE);
  },
});
