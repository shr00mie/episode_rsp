import {describe, expect, it, vi} from "vitest";

import {forwardHaptic} from "./haptics";

describe("forwardHaptic", () => {
  it("dispatches a composed haptic event with the type as detail", () => {
    const target = new EventTarget();
    const spy = vi.fn();
    target.addEventListener("haptic", spy);

    forwardHaptic(target, "selection");

    expect(spy).toHaveBeenCalledOnce();
    const event = spy.mock.calls[0][0] as Event & {detail: string};
    expect(event.type).toBe("haptic");
    expect(event.bubbles).toBe(true);
    expect(event.composed).toBe(true);
    expect(event.detail).toBe("selection");
  });
});
