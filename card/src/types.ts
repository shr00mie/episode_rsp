/** Amp output-group letter (EA-RSP A–F hardware max). */
export type ZoneGroup = "a" | "b" | "c" | "d" | "e" | "f";

/** Full amp alphabet; UI exposes only as many letters as there are zones. */
export const ZONE_GROUPS: readonly ZoneGroup[] = [
  "a",
  "b",
  "c",
  "d",
  "e",
  "f",
];

/** Group picker options: one letter per zone, capped at amp A–F. */
export function groupsForZoneCount(zoneCount: number): ZoneGroup[] {
  const n = Math.max(1, Math.min(ZONE_GROUPS.length, Math.floor(zoneCount)));
  return ZONE_GROUPS.slice(0, n);
}

export interface ZoneState {
  id: string;
  /** media_player entity_id when bound to Home Assistant; draft id otherwise. */
  entityId?: string;
  name: string;
  power: boolean;
  source: string;
  volume: number;
  group: ZoneGroup;
  /** Available sources from the amp (or draft stub). */
  sources: string[];
  /** True while the Home Assistant entity is unavailable. */
  unavailable?: boolean;
}

export interface EpisodeAmpCardConfig {
  title?: string;
  /**
   * Any zone `media_player` on the amp. Sibling zones are discovered via the
   * shared Home Assistant device_id.
   */
  entity?: string;
  /** Explicit zone entity_ids (skips device discovery when set). */
  entities?: string[];
  /** Draft-only in-memory zones for the Vite preview (ignored when entity set). */
  zones?: ZoneState[];
}

export interface HassEntityAttributes {
  friendly_name?: string;
  source?: string | null;
  source_list?: string[];
  volume_level?: number;
  /** Zone mute; card power button maps to this. */
  is_volume_muted?: boolean;
  group_members?: string[];
  episode_zone_index?: number;
  /** Amp zone name only (no device/model prefix). */
  episode_zone_name?: string;
  episode_output_group?: number;
  episode_output_group_label?: string;
  [key: string]: unknown;
}

export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: HassEntityAttributes;
}

export interface HassEntityRegistryEntry {
  entity_id: string;
  device_id?: string | null;
  platform?: string;
  name?: string | null;
  original_name?: string | null;
  disabled_by?: string | null;
  hidden_by?: string | null;
}

export interface HassDeviceRegistryEntry {
  id: string;
  name?: string | null;
  name_by_user?: string | null;
  model?: string | null;
}

export interface HomeAssistant {
  states: Record<string, HassEntity>;
  entities?: Record<string, HassEntityRegistryEntry>;
  devices?: Record<string, HassDeviceRegistryEntry>;
  callService: (
    domain: string,
    service: string,
    serviceData?: Record<string, unknown>,
    target?: {entity_id?: string | string[]},
  ) => Promise<unknown> | unknown;
}

/** @deprecated Prefer HomeAssistant; kept for gradual call-site updates. */
export type HassStub = HomeAssistant;

export interface LovelaceCardGridOptions {
  columns?: number | "full";
  rows?: number | "auto";
  min_columns?: number;
  max_columns?: number;
  min_rows?: number;
  max_rows?: number;
}

export interface CustomCardEntitySuggestion {
  config: Record<string, unknown>;
  label?: string;
}

export interface CustomCardEntry {
  type: string;
  name: string;
  description: string;
  preview?: boolean;
  documentationURL?: string;
  getEntitySuggestion?: (
    hass: HomeAssistant,
    context: {entity_id?: string; entityId?: string},
  ) => CustomCardEntitySuggestion | CustomCardEntitySuggestion[] | null;
}

declare global {
  interface Window {
    customCards?: CustomCardEntry[];
  }
}
