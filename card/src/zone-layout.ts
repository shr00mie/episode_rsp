/** Approx natural strip width (padding + source field); used for wrap threshold. */
export const STRIP_APPROX_PX = 135;

export type ZoneLayout = {
  preferredCols: number;
  compactCols: number;
  /** Host/section width below which compact columns are used. */
  wrapAtPx: number;
};

/**
 * Preferred columns cap at 4 per row (8→2×4, 6→2×3). Compact halves
 * (or 3→2) when the section cell is narrower than the preferred row.
 */
export function layoutForZoneCount(zoneCount: number): ZoneLayout {
  const n = Math.max(1, Math.floor(zoneCount) || 1);
  let preferredCols: number;
  if (n <= 4) {
    preferredCols = n;
  } else if (n === 6) {
    preferredCols = 3;
  } else {
    preferredCols = 4;
  }
  const compactCols = Math.max(1, Math.ceil(preferredCols / 2));
  return {
    preferredCols,
    compactCols,
    wrapAtPx: preferredCols * STRIP_APPROX_PX,
  };
}

/** Active column count for a measured host/section width. */
export function colsForWidth(zoneCount: number, hostWidthPx: number): number {
  const {preferredCols, compactCols, wrapAtPx} = layoutForZoneCount(zoneCount);
  // Before layout (width 0), keep preferred to avoid a compact flash.
  if (hostWidthPx <= 0) {
    return preferredCols;
  }
  return hostWidthPx < wrapAtPx ? compactCols : preferredCols;
}
