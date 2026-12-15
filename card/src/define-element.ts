/**
 * Define a custom element, then re-define through HA's scoped registry once
 * it swaps in. Without this, cold loads can land definitions in the native
 * registry while Lovelace looks them up on the polyfill → "Configuration error".
 *
 * @see https://github.com/home-assistant/frontend/issues/52960
 */
export function defineEpisodeElement(
  tagName: string,
  constructor: CustomElementConstructor,
): void {
  if (!customElements.get(tagName)) {
    customElements.define(tagName, constructor);
  }

  const reregister = (): void => {
    if (customElements.get(tagName) !== constructor) {
      customElements.define(tagName, constructor);
    }
  };

  customElements.whenDefined("home-assistant").then(reregister).catch(() => {
    /* preview / non-HA hosts */
  });
  // Fallback if home-assistant is slow or absent from the polyfill swap window.
  globalThis.setTimeout(reregister, 2000);
}
