import type {ZoneGroup, ZoneState} from "./types";

const MIN_VOLUME = 0;
const MAX_VOLUME = 100;

export function clampVolume(value: number): number {
  if (Number.isNaN(value)) {
    return MIN_VOLUME;
  }
  return Math.min(MAX_VOLUME, Math.max(MIN_VOLUME, value));
}

/**
 * Apply an absolute volume delta to every zone in the same group as
 * `sourceIndex`. Each zone clamps independently so a member already at
 * max/min stays put while siblings continue catching up.
 */
export function applyGroupVolumeDelta(
  zones: readonly ZoneState[],
  sourceIndex: number,
  delta: number,
): ZoneState[] {
  if (sourceIndex < 0 || sourceIndex >= zones.length || delta === 0) {
    return zones.map((zone) => ({...zone}));
  }

  const group: ZoneGroup = zones[sourceIndex].group;

  return zones.map((zone) => {
    if (zone.group !== group || zone.unavailable) {
      return {...zone};
    }
    return {
      ...zone,
      volume: clampVolume(zone.volume + delta),
    };
  });
}

/**
 * Set the dragged zone to `nextVolume` and move siblings in its group by
 * the same absolute delta (with independent clamping).
 */
export function setGroupedVolume(
  zones: readonly ZoneState[],
  sourceIndex: number,
  nextVolume: number,
): ZoneState[] {
  if (sourceIndex < 0 || sourceIndex >= zones.length) {
    return zones.map((zone) => ({...zone}));
  }

  const current = zones[sourceIndex].volume;
  const target = clampVolume(nextVolume);
  const delta = target - current;
  return applyGroupVolumeDelta(zones, sourceIndex, delta);
}

/**
 * Move `zoneIndex` into `group`. If another zone already occupies that
 * group, the joining zone adopts that peer's source.
 */
export function setZoneGroup(
  zones: readonly ZoneState[],
  zoneIndex: number,
  group: ZoneGroup,
): ZoneState[] {
  if (zoneIndex < 0 || zoneIndex >= zones.length) {
    return zones.map((zone) => ({...zone}));
  }

  const peer = zones.find(
    (zone, index) => index !== zoneIndex && zone.group === group,
  );

  return zones.map((zone, index) => {
    if (index !== zoneIndex) {
      return {...zone};
    }
    return {
      ...zone,
      group,
      source: peer?.source ?? zone.source,
    };
  });
}
