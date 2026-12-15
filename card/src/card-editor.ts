import type {EpisodeAmpCardConfig} from "./types";

/** Minimal ha-form schema field (HA frontend types are not shipped to cards). */
export type ConfigFormSchema = {
  name?: string;
  label?: string;
  required?: boolean;
  default?: unknown;
  selector?: Record<string, unknown>;
  type?: "grid" | "expandable";
  flatten?: boolean;
  title?: string;
  schema?: ConfigFormSchema[];
};

export type ConfigFormResult = {
  schema: ConfigFormSchema[];
  computeLabel?: (schema: ConfigFormSchema) => string | undefined;
  computeHelper?: (schema: ConfigFormSchema) => string | undefined;
  assertConfig?: (config: EpisodeAmpCardConfig) => void;
};

const MEDIA_PLAYER_ENTITY = {
  entity: {
    multiple: false,
    filter: {domain: "media_player"},
  },
} as const;

const MEDIA_PLAYER_ENTITIES = {
  entity: {
    multiple: true,
    filter: {domain: "media_player"},
  },
} as const;

export const EPISODE_AMP_CARD_SCHEMA: ConfigFormSchema[] = [
  {
    name: "title",
    selector: {text: {}},
  },
  {
    name: "entity",
    selector: MEDIA_PLAYER_ENTITY,
  },
  {
    type: "expandable",
    name: "",
    flatten: true,
    title: "Advanced",
    schema: [
      {
        name: "entities",
        selector: MEDIA_PLAYER_ENTITIES,
      },
    ],
  },
];

const LABELS: Record<string, string> = {
  title: "Title",
  entity: "Zone entity",
  entities: "Zone entities",
};

const HELPERS: Record<string, string> = {
  title: "Optional heading above the amp chassis.",
  entity:
    "Any zone media_player on the amp; sibling zones are discovered via the shared device.",
  entities:
    "Optional explicit list of zone media_players (skips device discovery when set).",
};

/** Draft `zones` cannot be represented in the form — keep YAML mode. */
export function assertEpisodeAmpCardConfig(
  config: EpisodeAmpCardConfig,
): void {
  if (config?.zones != null) {
    throw new Error(
      "Draft zones are preview-only; remove zones to use the visual editor.",
    );
  }
}

export function computeEpisodeAmpCardLabel(
  schema: ConfigFormSchema,
): string | undefined {
  if (!schema.name) {
    return undefined;
  }
  return LABELS[schema.name];
}

export function computeEpisodeAmpCardHelper(
  schema: ConfigFormSchema,
): string | undefined {
  if (!schema.name) {
    return undefined;
  }
  return HELPERS[schema.name];
}

export function getEpisodeAmpCardConfigForm(): ConfigFormResult {
  return {
    schema: EPISODE_AMP_CARD_SCHEMA,
    computeLabel: computeEpisodeAmpCardLabel,
    computeHelper: computeEpisodeAmpCardHelper,
    assertConfig: assertEpisodeAmpCardConfig,
  };
}

/** First media_player id from HA stub entity lists. */
export function stubMediaPlayerEntity(
  entities?: string[],
  entitiesFallback?: string[],
): string {
  const pools = [entities ?? [], entitiesFallback ?? []];
  for (const pool of pools) {
    const hit = pool.find((id) => id.startsWith("media_player."));
    if (hit) {
      return hit;
    }
  }
  return "media_player.episode_zone_1";
}

export type EntitySuggestionContext = {
  entity_id?: string;
  entityId?: string;
};

/**
 * Suggest this card for media_player entities (prefer episode_rsp when known).
 */
export function entitySuggestionFor(
  entity: EntitySuggestionContext & {
    platform?: string;
    domain?: string;
  },
  cardType: string,
): {config: Record<string, unknown>} | null {
  const entityId = entity.entity_id ?? entity.entityId;
  if (!entityId || !entityId.startsWith("media_player.")) {
    return null;
  }
  if (entity.platform && entity.platform !== "episode_rsp") {
    return null;
  }
  return {
    config: {
      type: `custom:${cardType}`,
      entity: entityId,
    },
  };
}
