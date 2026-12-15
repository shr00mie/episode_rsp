/**
 * Home Assistant Companion listens for `haptic` events (same as core
 * `forwardHaptic`). Types match iOS HIG / HA frontend.
 */
export type HapticType =
  | "success"
  | "warning"
  | "failure"
  | "light"
  | "medium"
  | "heavy"
  | "selection";

export function forwardHaptic(
  node: EventTarget,
  hapticType: HapticType,
): void {
  const event = new Event("haptic", {
    bubbles: true,
    composed: true,
    cancelable: false,
  });
  (event as Event & {detail: HapticType}).detail = hapticType;
  node.dispatchEvent(event);
}
