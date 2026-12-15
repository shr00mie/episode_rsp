/**
 * Minimal ha-card stand-in for the Vite preview (and any host that has not
 * loaded Home Assistant's frontend). Real HA replaces this with its own
 * custom element when the resource is loaded in Lovelace.
 */
class HaCardShim extends HTMLElement {
  static get observedAttributes(): string[] {
    return ["header"];
  }

  #headerEl: HTMLHeadingElement | null = null;

  get header(): string | null {
    return this.getAttribute("header");
  }

  set header(value: string | null | undefined) {
    if (value === null || value === undefined || value === "") {
      this.removeAttribute("header");
      return;
    }
    this.setAttribute("header", value);
  }

  connectedCallback(): void {
    if (this.shadowRoot) {
      return;
    }

    const root = this.attachShadow({mode: "open"});
    root.innerHTML = `
      <style>
        :host {
          display: block;
          background: var(
            --ha-card-background,
            var(--card-background-color, #1a1c1e)
          );
          border-radius: var(--ha-card-border-radius, 12px);
          border: var(--ha-card-border-width, 1px) solid
            var(--ha-card-border-color, var(--divider-color, #3a3d42));
          box-shadow: var(--ha-card-box-shadow, none);
          color: var(--primary-text-color, #f0f0f0);
          overflow: visible;
        }
        .header {
          display: none;
          margin: 0;
          padding: 16px 16px 0;
          font-size: var(--ha-card-header-font-size, 1.2em);
          color: var(--ha-card-header-color, var(--primary-text-color, #f0f0f0));
          font-weight: 500;
        }
        .header[data-visible] {
          display: block;
        }
        .content {
          display: block;
        }
      </style>
      <h1 class="header" part="header"></h1>
      <div class="content"><slot></slot></div>
    `;

    this.#headerEl = root.querySelector(".header");
    this.#syncHeader();
  }

  attributeChangedCallback(): void {
    this.#syncHeader();
  }

  #syncHeader(): void {
    if (!this.#headerEl) {
      return;
    }
    const header = this.getAttribute("header");
    if (header) {
      this.#headerEl.textContent = header;
      this.#headerEl.setAttribute("data-visible", "");
    } else {
      this.#headerEl.textContent = "";
      this.#headerEl.removeAttribute("data-visible");
    }
  }
}

export function ensureHaCardShim(): void {
  if (!customElements.get("ha-card")) {
    customElements.define("ha-card", HaCardShim);
  }
}
