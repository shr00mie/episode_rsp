import {LitElement, css, html, nothing} from "lit";
import {property, state} from "lit/decorators.js";

import {defineEpisodeElement} from "./define-element";
import {forwardHaptic} from "./haptics";
import {cardStyles} from "./styles/card.css";
import type {ZoneGroup, ZoneState} from "./types";
import {groupsForZoneCount} from "./types";

const METER_SEGMENTS = 32;
const ZONE_STRIP_TAG = "episode-zone-strip";

type OpenMenu = "source" | "group" | null;

export class EpisodeZoneStrip extends LitElement {
  static override styles = [
    cardStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        /* Content-sized for max-content mixer tracks; avoid 100% +
           size-containment collapse when the card wraps to 2 columns. */
        width: max-content;
        max-width: 100%;
        height: 100%;
      }

      /* Shorter faders when the section cell is under a 4-strip row (~540px). */
      @container (max-width: 540px) {
        .fader-row {
          --fader-travel: 12rem;
          height: var(--fader-travel);
        }
      }

      @media (max-width: 640px) {
        .fader-row {
          --fader-travel: 12rem;
          height: var(--fader-travel);
        }
      }
    `,
  ];

  @property({attribute: false})
  zone!: ZoneState;

  @property({type: Number})
  index = 0;

  /** Letters offered in the group menu (zone-count limited). */
  @property({attribute: false})
  groups: ZoneGroup[] = groupsForZoneCount(4);

  @state()
  private _openMenu: OpenMenu = null;

  #dragWell: HTMLElement | null = null;
  /** Last volume that fired a selection haptic during a drag. */
  #lastHapticVolume: number | null = null;

  override connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener("pointerdown", this.#onWindowPointerDown, true);
  }

  override disconnectedCallback(): void {
    this.#stopDragging();
    window.removeEventListener("pointerdown", this.#onWindowPointerDown, true);
    super.disconnectedCallback();
  }

  protected override render() {
    const zone = this.zone;
    if (!zone) {
      return nothing;
    }

    const volume = Math.round(zone.volume);
    const litSegments = Math.round((zone.volume / 100) * METER_SEGMENTS);

    return html`
      <div
        class="strip"
        data-powered=${zone.power ? "true" : "false"}
        data-group=${zone.group}
        data-unavailable=${zone.unavailable ? "true" : "false"}
      >
        <p class="zone-label">${zone.name}</p>

        <button
          class="power"
          type="button"
          aria-label="${zone.name} power"
          aria-pressed=${zone.power ? "true" : "false"}
          title=${zone.power ? "Power on" : "Power off"}
          ?disabled=${Boolean(zone.unavailable)}
          @click=${this.#onPowerClick}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path
              fill="currentColor"
              d="M13 3h-2v10h2V3zm4.83 2.17-1.42 1.42A6.92 6.92 0 0 1 19 12a7 7 0 1 1-14 0c0-2.16.98-4.1 2.53-5.41L6.11 5.17A8.96 8.96 0 0 0 3 12a9 9 0 1 0 18 0c0-2.74-1.23-5.2-3.17-6.83z"
            />
          </svg>
        </button>

        <div class="field">
          <span class="field-label" id="source-label-${zone.id}">Source</span>
          ${this.#renderMenu({
            kind: "source",
            labelId: `source-label-${zone.id}`,
            ariaLabel: `${zone.name} source`,
            display: zone.source,
            options: zone.sources.map((value) => ({
              value,
              label: value,
              selected: zone.source === value,
            })),
          })}
        </div>

        <div class="fader-block">
          <div class="fader-row">
            <div
              class="meter"
              role="img"
              aria-label="${zone.name} level ${volume} percent"
            >
              ${Array.from({length: METER_SEGMENTS}, (_, i) => {
                const on = i < litSegments;
                return html`<span
                  class="meter-seg"
                  ?data-on=${on}
                ></span>`;
              })}
            </div>

            <div
              class="fader-well"
              role="slider"
              tabindex=${zone.unavailable ? "-1" : "0"}
              aria-disabled=${zone.unavailable ? "true" : "false"}
              aria-label="${zone.name} volume"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow=${volume}
              aria-valuetext="${volume} percent"
              style=${`--fader-volume: ${volume}`}
              @pointerdown=${this.#onFaderPointerDown}
              @keydown=${this.#onFaderKeyDown}
            >
              <div class="fader-groove" aria-hidden="true"></div>
              <div class="fader-thumb" aria-hidden="true"></div>
            </div>
          </div>

          <div class="volume-readout">
            <strong>${volume}</strong>%
          </div>
        </div>

        <div class="field">
          <span class="field-label" id="group-label-${zone.id}">Group</span>
          ${this.#renderMenu({
            kind: "group",
            labelId: `group-label-${zone.id}`,
            ariaLabel: `${zone.name} zone group`,
            display: zone.group.toUpperCase(),
            options: this.#groupOptions().map((value) => ({
              value,
              label: value.toUpperCase(),
              selected: zone.group === value,
            })),
          })}
        </div>
      </div>
    `;
  }

  #renderMenu(args: {
    kind: Exclude<OpenMenu, null>;
    labelId: string;
    ariaLabel: string;
    display: string;
    options: Array<{value: string; label: string; selected: boolean}>;
  }) {
    const open = this._openMenu === args.kind;
    return html`
      <div class="menu" data-kind=${args.kind}>
        <button
          class="menu-trigger"
          type="button"
          aria-labelledby=${args.labelId}
          aria-label="${args.ariaLabel}, ${args.display}"
          aria-haspopup="listbox"
          aria-expanded=${open ? "true" : "false"}
          ?disabled=${Boolean(this.zone.unavailable)}
          @click=${(event: Event) => this.#toggleMenu(args.kind, event)}
        >
          <span>${args.display}</span>
        </button>
        ${open
          ? html`
              <ul
                class="menu-list"
                role="listbox"
                aria-label=${args.ariaLabel}
              >
                ${args.options.map(
                  (option) => html`
                    <li role="presentation">
                      <button
                        class="menu-option"
                        type="button"
                        role="option"
                        aria-selected=${option.selected ? "true" : "false"}
                        data-selected=${option.selected ? "true" : "false"}
                        @click=${(event: Event) =>
                          this.#chooseMenuValue(
                            args.kind,
                            option.value,
                            event,
                          )}
                      >
                        ${option.label}
                      </button>
                    </li>
                  `,
                )}
              </ul>
            `
          : nothing}
      </div>
    `;
  }

  #groupOptions(): ZoneGroup[] {
    const available = this.groups.length
      ? this.groups
      : groupsForZoneCount(4);
    if (available.includes(this.zone.group)) {
      return available;
    }
    // Keep a stale amp letter visible until the user picks a valid one.
    return [...available, this.zone.group];
  }

  #toggleMenu(kind: Exclude<OpenMenu, null>, event: Event): void {
    event.stopPropagation();
    if (this.zone.unavailable) {
      return;
    }
    this._openMenu = this._openMenu === kind ? null : kind;
  }

  #chooseMenuValue(
    kind: Exclude<OpenMenu, null>,
    value: string,
    event: Event,
  ): void {
    event.stopPropagation();
    this._openMenu = null;
    if (kind === "source") {
      this.dispatchEvent(
        new CustomEvent("zone-source", {
          detail: {index: this.index, source: value},
          bubbles: true,
          composed: true,
        }),
      );
      return;
    }
    this.dispatchEvent(
      new CustomEvent("zone-group", {
        detail: {index: this.index, group: value as ZoneGroup},
        bubbles: true,
        composed: true,
      }),
    );
  }

  #onWindowPointerDown = (event: PointerEvent): void => {
    if (!this._openMenu) {
      return;
    }
    const path = event.composedPath();
    if (path.includes(this)) {
      const hitMenu = path.some(
        (node) =>
          node instanceof HTMLElement && node.classList.contains("menu"),
      );
      if (hitMenu) {
        return;
      }
    }
    this._openMenu = null;
  };

  #emitVolume(volume: number, haptic: boolean): void {
    if (haptic && volume !== this.#lastHapticVolume) {
      this.#lastHapticVolume = volume;
      forwardHaptic(this, "selection");
    }
    this.dispatchEvent(
      new CustomEvent("zone-volume", {
        detail: {index: this.index, volume},
        bubbles: true,
        composed: true,
      }),
    );
  }

  #volumeFromClientY(well: HTMLElement, clientY: number): number {
    const rect = well.getBoundingClientRect();
    const thumbEl = well.querySelector(".fader-thumb");
    const thumbHeight = thumbEl
      ? thumbEl.getBoundingClientRect().height
      : rect.height * 0.06;
    const travel = Math.max(rect.height - thumbHeight, 1);
    const y = clientY - rect.top - thumbHeight / 2;
    const clamped = Math.min(Math.max(y, 0), travel);
    return Math.round(100 - (clamped / travel) * 100);
  }

  #onFaderPointerDown(event: PointerEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.zone.unavailable) {
      return;
    }
    this._openMenu = null;
    const well = event.currentTarget as HTMLElement;
    this.#dragWell = well;
    this.#lastHapticVolume = null;
    well.setPointerCapture(event.pointerId);
    forwardHaptic(this, "light");
    this.#emitVolume(this.#volumeFromClientY(well, event.clientY), true);

    well.addEventListener("pointermove", this.#onFaderPointerMove);
    well.addEventListener("pointerup", this.#onFaderPointerUp);
    well.addEventListener("pointercancel", this.#onFaderPointerUp);
  }

  #onFaderPointerMove = (event: PointerEvent): void => {
    if (!this.#dragWell) {
      return;
    }
    this.#emitVolume(
      this.#volumeFromClientY(this.#dragWell, event.clientY),
      true,
    );
  };

  #onFaderPointerUp = (event: PointerEvent): void => {
    if (this.#dragWell) {
      try {
        this.#dragWell.releasePointerCapture(event.pointerId);
      } catch {
        // Already released.
      }
    }
    this.#stopDragging();
  };

  #stopDragging(): void {
    if (!this.#dragWell) {
      return;
    }
    this.#dragWell.removeEventListener("pointermove", this.#onFaderPointerMove);
    this.#dragWell.removeEventListener("pointerup", this.#onFaderPointerUp);
    this.#dragWell.removeEventListener("pointercancel", this.#onFaderPointerUp);
    this.#dragWell = null;
    this.#lastHapticVolume = null;
  }

  #onFaderKeyDown(event: KeyboardEvent): void {
    if (this.zone.unavailable) {
      return;
    }
    const step = event.shiftKey ? 10 : 1;
    let next: number | undefined;
    switch (event.key) {
      case "ArrowUp":
      case "ArrowRight":
        next = Math.min(100, this.zone.volume + step);
        break;
      case "ArrowDown":
      case "ArrowLeft":
        next = Math.max(0, this.zone.volume - step);
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = 100;
        break;
      case "PageUp":
        next = Math.min(100, this.zone.volume + 10);
        break;
      case "PageDown":
        next = Math.max(0, this.zone.volume - 10);
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.#emitVolume(next, true);
  }

  #onPowerClick(event: Event): void {
    event.stopPropagation();
    if (this.zone.unavailable) {
      return;
    }
    this._openMenu = null;
    forwardHaptic(this, "medium");
    this.dispatchEvent(
      new CustomEvent("zone-power", {
        detail: {index: this.index, power: !this.zone.power},
        bubbles: true,
        composed: true,
      }),
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "episode-zone-strip": EpisodeZoneStrip;
  }
}

defineEpisodeElement(ZONE_STRIP_TAG, EpisodeZoneStrip);
