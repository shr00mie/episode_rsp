import type {ZoneGroup, ZoneState} from "./types";

/** How long to prefer a commanded value over a stale HA poll. */
export const OPTIMISTIC_HOLD_MS = 3000;

export interface OptimisticPatch {
  volume?: number;
  power?: boolean;
  source?: string;
  group?: ZoneGroup;
  until: number;
}

export type OptimisticMap = Map<string, OptimisticPatch>;

export function holdOptimistic(
  map: OptimisticMap,
  entityId: string,
  patch: Omit<OptimisticPatch, "until">,
  now = Date.now(),
  holdMs = OPTIMISTIC_HOLD_MS,
): void {
  const prev = map.get(entityId);
  map.set(entityId, {
    ...prev,
    ...patch,
    until: now + holdMs,
  });
}

/**
 * Merge HA-mapped zones with pending optimistic commands. Clears fields
 * that have caught up (or expired).
 */
export function applyOptimistic(
  zones: ZoneState[],
  map: OptimisticMap,
  now = Date.now(),
): ZoneState[] {
  return zones.map((zone) => {
    const id = zone.entityId;
    if (!id) {
      return zone;
    }
    const pending = map.get(id);
    if (!pending) {
      return zone;
    }
    if (pending.until < now) {
      map.delete(id);
      return zone;
    }

    const next: OptimisticPatch = {until: pending.until};
    let volume = zone.volume;
    let power = zone.power;
    let source = zone.source;
    let group = zone.group;

    if (pending.volume !== undefined) {
      if (Math.abs(zone.volume - pending.volume) <= 1) {
        // Caught up — drop hold.
      } else {
        next.volume = pending.volume;
        volume = pending.volume;
      }
    }
    if (pending.power !== undefined) {
      if (zone.power === pending.power) {
        // Caught up.
      } else {
        next.power = pending.power;
        power = pending.power;
      }
    }
    if (pending.source !== undefined) {
      if (zone.source === pending.source) {
        // Caught up.
      } else {
        next.source = pending.source;
        source = pending.source;
      }
    }
    if (pending.group !== undefined) {
      if (zone.group === pending.group) {
        // Caught up.
      } else {
        next.group = pending.group;
        group = pending.group;
      }
    }

    const hasHold =
      next.volume !== undefined ||
      next.power !== undefined ||
      next.source !== undefined ||
      next.group !== undefined;
    if (!hasHold) {
      map.delete(id);
    } else {
      map.set(id, next);
    }

    return {...zone, volume, power, source, group};
  });
}
