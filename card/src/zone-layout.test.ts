import {describe, expect, it} from "vitest";

import {
  STRIP_APPROX_PX,
  colsForWidth,
  layoutForZoneCount,
} from "./zone-layout";

describe("layoutForZoneCount", () => {
  it("uses one column for a single zone", () => {
    expect(layoutForZoneCount(1)).toEqual({
      preferredCols: 1,
      compactCols: 1,
      wrapAtPx: STRIP_APPROX_PX,
    });
  });

  it("keeps 4 zones as 1×4 with compact 2×2", () => {
    expect(layoutForZoneCount(4)).toEqual({
      preferredCols: 4,
      compactCols: 2,
      wrapAtPx: 4 * STRIP_APPROX_PX,
    });
  });

  it("lays out 6 zones as 2×3 with compact 3×2", () => {
    expect(layoutForZoneCount(6)).toEqual({
      preferredCols: 3,
      compactCols: 2,
      wrapAtPx: 3 * STRIP_APPROX_PX,
    });
  });

  it("lays out 8 zones as 2×4 with compact 4×2", () => {
    expect(layoutForZoneCount(8)).toEqual({
      preferredCols: 4,
      compactCols: 2,
      wrapAtPx: 4 * STRIP_APPROX_PX,
    });
  });

  it("clamps invalid counts to at least one zone", () => {
    expect(layoutForZoneCount(0).preferredCols).toBe(1);
    expect(layoutForZoneCount(-3).preferredCols).toBe(1);
  });
});

describe("colsForWidth", () => {
  it("keeps preferred columns when the host is wide enough", () => {
    expect(colsForWidth(4, 540)).toBe(4);
    expect(colsForWidth(8, 600)).toBe(4);
    expect(colsForWidth(6, 405)).toBe(3);
  });

  it("collapses when the host is narrower than the preferred row", () => {
    expect(colsForWidth(4, 539)).toBe(2);
    expect(colsForWidth(8, 500)).toBe(2);
    expect(colsForWidth(6, 400)).toBe(2);
  });
});
