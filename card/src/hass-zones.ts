import type {
  EpisodeAmpCardConfig,
  HassEntity,
  HomeAssistant,
  ZoneGroup,
  ZoneState,
} from "./types";
import {ZONE_GROUPS} from "./types";

export const DOMAIN = "episode_rsp";
export const DRAFT_SOURCES = ["None", "Sonos"] as const;

const GROUP_FROM_LABEL: Record<string, ZoneGroup> = {
  A: "a",
  B: "b",
  C: "c",
  D: "d",
  E: "e",
  F: "f",
};

export function createDraftZones(): ZoneState[] {
  return [
    {
      id: "zone-1",
      name: "Zone 1",
      power: true,
      source: "Sonos",
      volume: 70,
      group: "a",
      sources: [...DRAFT_SOURCES],
    },
    {
      id: "zone-2",
      name: "Zone 2",
      power: true,
      source: "Sonos",
      volume: 55,
      group: "b",
      sources: [...DRAFT_SOURCES],
    },
    {
      id: "zone-3",
      name: "Zone 3",
      power: true,
      source: "Sonos",
      volume: 40,
      group: "c",
      sources: [...DRAFT_SOURCES],
    },
    {
      id: "zone-4",
      name: "Zone 4",
      power: true,
      source: "Sonos",
      volume: 40,
      group: "c",
      sources: [...DRAFT_SOURCES],
    },
  ];
}

export function cloneZones(zones: ZoneState[]): ZoneState[] {
  return zones.map((zone) => ({
    ...zone,
    sources: [...zone.sources],
  }));
}

export function normalizeGroup(value: unknown): ZoneGroup {
  if (typeof value === "string") {
    const lower = value.toLowerCase() as ZoneGroup;
    if ((ZONE_GROUPS as readonly string[]).includes(lower)) {
      return lower;
    }
    const fromLabel = GROUP_FROM_LABEL[value.toUpperCase()];
    if (fromLabel) {
      return fromLabel;
    }
  }
  if (typeof value === "number" && value >= 0 && value < ZONE_GROUPS.length) {
    return ZONE_GROUPS[value];
  }
  return "a";
}

export function groupLabel(group: ZoneGroup): string {
  return group.toUpperCase();
}

/**
 * Resolve zone media_player entity_ids from card config + hass registries.
 */
export function resolveZoneEntityIds(
  hass: HomeAssistant | undefined,
  config: EpisodeAmpCardConfig,
): string[] {
  if (config.entities?.length) {
    return [...config.entities];
  }

  const seed = config.entity;
  if (!seed || !hass?.states[seed]) {
    return [];
  }

  const deviceId = hass.entities?.[seed]?.device_id;
  if (!deviceId || !hass.entities) {
    return [seed];
  }

  const siblings = Object.values(hass.entities)
    .filter((entry) => {
      if (!entry?.entity_id?.startsWith("media_player.")) {
        return false;
      }
      if (entry.device_id !== deviceId) {
        return false;
      }
      if (entry.disabled_by || entry.hidden_by) {
        return false;
      }
      // Prefer episode_rsp when platform is present; otherwise keep device siblings.
      if (entry.platform && entry.platform !== DOMAIN) {
        return false;
      }
      return Boolean(hass.states[entry.entity_id]);
    })
    .map((entry) => entry.entity_id);

  return siblings.length ? siblings : [seed];
}

function volumePercent(entity: HassEntity): number {
  const level = entity.attributes.volume_level;
  if (typeof level !== "number" || Number.isNaN(level)) {
    return 0;
  }
  return Math.round(Math.min(1, Math.max(0, level)) * 100);
}

function entitySources(entity: HassEntity): string[] {
  const list = entity.attributes.source_list;
  if (Array.isArray(list) && list.length) {
    return list.map(String);
  }
  const current = entity.attributes.source;
  return current ? [String(current)] : ["None"];
}

/** EA-RSP SKU / model tokens that HA may prepend via has_entity_name. */
const EA_RSP_MODEL_PREFIX =
  /^(?:EA-RSP(?:-\d+D-\d+)?|Episode(?:\s+Amp)?)\s+/iu;

/**
 * Zone label for the strip — never the device/model-prefixed friendly_name.
 *
 * Prefer (1) `episode_zone_name` attr, (2) entity-registry name, (3) strip
 * device/model from friendly_name, (4) friendly_name / entity_id.
 */
export function zoneDisplayName(
  entity: HassEntity,
  hass?: HomeAssistant,
): string {
  const attrName = entity.attributes.episode_zone_name;
  if (typeof attrName === "string" && attrName.trim()) {
    return attrName.trim();
  }

  const reg = hass?.entities?.[entity.entity_id];
  for (const candidate of [reg?.name, reg?.original_name]) {
    if (typeof candidate === "string" && candidate.trim()) {
      return candidate.trim();
    }
  }

  const friendly = entity.attributes.friendly_name?.trim();
  if (!friendly) {
    return entity.entity_id;
  }

  const prefixes: string[] = [];
  const device = reg?.device_id ? hass?.devices?.[reg.device_id] : undefined;
  if (device) {
    for (const candidate of [
      device.name_by_user,
      device.name,
      device.model,
    ]) {
      if (typeof candidate === "string" && candidate.trim()) {
        prefixes.push(candidate.trim());
      }
    }
  }

  let name = friendly;
  for (const prefix of prefixes) {
    if (name === prefix) {
      continue;
    }
    if (name.startsWith(`${prefix} `)) {
      name = name.slice(prefix.length + 1).trim();
      break;
    }
  }

  name = name.replace(EA_RSP_MODEL_PREFIX, "").trim();
  return name || friendly;
}

export function zoneFromEntity(
  entity: HassEntity,
  hass?: HomeAssistant,
): ZoneState {
  const label =
    entity.attributes.episode_output_group_label ??
    entity.attributes.episode_output_group;
  const source = entity.attributes.source;
  const sources = entitySources(entity);

  // Power chrome is cosmetic: pressed = unmuted. Require an explicit
  // false so missing attrs (common when state is off) read as released.
  const unmuted = entity.attributes.is_volume_muted === false;

  return {
    id: entity.entity_id,
    entityId: entity.entity_id,
    name: zoneDisplayName(entity, hass),
    power: entity.state !== "unavailable" && unmuted,
    source: source ? String(source) : "None",
    volume: volumePercent(entity),
    group: normalizeGroup(label),
    sources: sources.includes("None") ? sources : ["None", ...sources],
  };
}

interface RememberedZone {
  index: number;
  zone: ZoneState;
}

const rememberedZones = new Map<string, RememberedZone>();

function isUnavailable(entity: HassEntity): boolean {
  return entity.state === "unavailable";
}

function zoneSortKey(entity: HassEntity): number {
  const index = entity.attributes.episode_zone_index;
  if (typeof index === "number") {
    return index;
  }
  return rememberedZones.get(entity.entity_id)?.index ?? Number.MAX_SAFE_INTEGER;
}

/**
 * Build strip state from Home Assistant. Returns null when the card should
 * fall back to draft/local zones.
 */
export function zonesFromHass(
  hass: HomeAssistant | undefined,
  config: EpisodeAmpCardConfig,
): ZoneState[] | null {
  if (!hass) {
    return null;
  }

  const entityIds = resolveZoneEntityIds(hass, config);
  if (!entityIds.length) {
    return null;
  }

  const entities = entityIds
    .map((id) => hass.states[id])
    .filter((entity): entity is HassEntity => Boolean(entity));

  if (!entities.length) {
    return null;
  }

  entities.sort((a, b) => {
    const diff = zoneSortKey(a) - zoneSortKey(b);
    if (diff !== 0) {
      return diff;
    }
    return a.entity_id.localeCompare(b.entity_id);
  });

  return entities.map((entity) => {
    const remembered = rememberedZones.get(entity.entity_id);
    if (isUnavailable(entity)) {
      const previous = remembered?.zone ?? zoneFromEntity(entity, hass);
      return {
        ...previous,
        id: entity.entity_id,
        entityId: entity.entity_id,
        sources: [...previous.sources],
        unavailable: true,
      };
    }

    const zone = zoneFromEntity(entity, hass);
    const index = entity.attributes.episode_zone_index;
    rememberedZones.set(entity.entity_id, {
      index:
        typeof index === "number"
          ? index
          : (remembered?.index ?? Number.MAX_SAFE_INTEGER),
      zone: {...zone, sources: [...zone.sources], unavailable: false},
    });
    return {...zone, unavailable: false};
  });
}

export function isLiveConfig(config: EpisodeAmpCardConfig | undefined): boolean {
  return Boolean(config?.entity || config?.entities?.length);
}
