import {describe, expect, it} from "vitest";

import {
  normalizeGroup,
  resolveZoneEntityIds,
  zoneDisplayName,
  zoneFromEntity,
  zonesFromHass,
} from "./hass-zones";
import type {HassEntity, HomeAssistant} from "./types";
import {groupsForZoneCount} from "./types";

function entity(
  id: string,
  overrides: Partial<HassEntity["attributes"]> & {state?: string} = {},
): HassEntity {
  const {state = "on", ...attributes} = overrides;
  return {
    entity_id: id,
    state,
    attributes: {
      friendly_name: id,
      source: "Sonos",
      source_list: ["None", "Sonos", "TV"],
      volume_level: 0.4,
      episode_zone_index: 0,
      episode_output_group: 0,
      episode_output_group_label: "A",
      ...attributes,
    },
  };
}

describe("normalizeGroup", () => {
  it("accepts letters and indexes", () => {
    expect(normalizeGroup("C")).toBe("c");
    expect(normalizeGroup("d")).toBe("d");
    expect(normalizeGroup(2)).toBe("c");
  });
});

describe("groupsForZoneCount", () => {
  it("limits letters to zone count, capped at A–F", () => {
    expect(groupsForZoneCount(1)).toEqual(["a"]);
    expect(groupsForZoneCount(4)).toEqual(["a", "b", "c", "d"]);
    expect(groupsForZoneCount(8)).toEqual(["a", "b", "c", "d", "e", "f"]);
  });
});

describe("resolveZoneEntityIds", () => {
  it("returns explicit entities list", () => {
    const hass = {states: {}, callService: () => undefined} as HomeAssistant;
    expect(
      resolveZoneEntityIds(hass, {
        entities: ["media_player.z1", "media_player.z2"],
      }),
    ).toEqual(["media_player.z1", "media_player.z2"]);
  });

  it("discovers siblings on the same device", () => {
    const hass: HomeAssistant = {
      states: {
        "media_player.z1": entity("media_player.z1", {episode_zone_index: 0}),
        "media_player.z2": entity("media_player.z2", {episode_zone_index: 1}),
        "media_player.other": entity("media_player.other"),
      },
      entities: {
        "media_player.z1": {
          entity_id: "media_player.z1",
          device_id: "amp1",
          platform: "episode_rsp",
        },
        "media_player.z2": {
          entity_id: "media_player.z2",
          device_id: "amp1",
          platform: "episode_rsp",
        },
        "media_player.other": {
          entity_id: "media_player.other",
          device_id: "amp2",
          platform: "episode_rsp",
        },
      },
      callService: () => undefined,
    };

    expect(resolveZoneEntityIds(hass, {entity: "media_player.z1"}).sort()).toEqual([
      "media_player.z1",
      "media_player.z2",
    ]);
  });
});

describe("zonesFromHass", () => {
  it("maps entities ordered by episode_zone_index", () => {
    const hass: HomeAssistant = {
      states: {
        "media_player.z2": entity("media_player.z2", {
          episode_zone_index: 1,
          episode_output_group_label: "B",
          volume_level: 0.55,
          source: "TV",
        }),
        "media_player.z1": entity("media_player.z1", {
          episode_zone_index: 0,
          episode_output_group_label: "A",
          volume_level: 0.7,
          is_volume_muted: false,
          friendly_name: "Living Room",
        }),
      },
      entities: {
        "media_player.z1": {
          entity_id: "media_player.z1",
          device_id: "amp1",
          platform: "episode_rsp",
        },
        "media_player.z2": {
          entity_id: "media_player.z2",
          device_id: "amp1",
          platform: "episode_rsp",
        },
      },
      callService: () => undefined,
    };

    const zones = zonesFromHass(hass, {entity: "media_player.z1"});
    expect(zones?.map((z) => z.entityId)).toEqual([
      "media_player.z1",
      "media_player.z2",
    ]);
    expect(zones?.[0]).toMatchObject({
      name: "Living Room",
      volume: 70,
      group: "a",
      source: "Sonos",
      power: true,
    });
    expect(zones?.[1]).toMatchObject({
      volume: 55,
      group: "b",
      source: "TV",
    });
  });
});

describe("zonesFromHass unavailable zones", () => {
  function liveHass(): HomeAssistant {
    return {
      states: {
        "media_player.episode_dining_room": entity("media_player.episode_dining_room", {
          episode_zone_index: 1,
          episode_zone_name: "Dining Room",
          volume_level: 0.5,
          source: "Sonos",
          source_list: ["None", "Sonos", "input2"],
          is_volume_muted: false,
          episode_output_group_label: "B",
        }),
        "media_player.episode_family_room": entity("media_player.episode_family_room", {
          episode_zone_index: 0,
          episode_zone_name: "Family Room",
          volume_level: 0.7,
          source: "Sonos",
          source_list: ["None", "Sonos", "input2"],
          is_volume_muted: true,
          episode_output_group_label: "A",
        }),
      },
      callService: () => undefined,
    };
  }

  it("keeps zone order and last values while entities are unavailable", () => {
    const hass = liveHass();
    const config = {
      entities: [
        "media_player.episode_dining_room",
        "media_player.episode_family_room",
      ],
    };
    const available = zonesFromHass(hass, config);
    expect(available?.map((zone) => zone.name)).toEqual([
      "Family Room",
      "Dining Room",
    ]);

    for (const id of config.entities) {
      hass.states[id] = {
        entity_id: id,
        state: "unavailable",
        attributes: {friendly_name: id},
      };
    }

    const unavailable = zonesFromHass(hass, config);
    expect(unavailable?.map((zone) => zone.entityId)).toEqual([
      "media_player.episode_family_room",
      "media_player.episode_dining_room",
    ]);
    expect(unavailable?.[0]).toMatchObject({
      name: "Family Room",
      volume: 70,
      source: "Sonos",
      power: false,
      group: "a",
      unavailable: true,
    });
    expect(unavailable?.[1]).toMatchObject({
      name: "Dining Room",
      volume: 50,
      source: "Sonos",
      power: true,
      group: "b",
      unavailable: true,
      sources: ["None", "Sonos", "input2"],
    });

    hass.states["media_player.episode_family_room"] = entity(
      "media_player.episode_family_room",
      {
        episode_zone_index: 0,
        episode_zone_name: "Family Room",
        volume_level: 0.6,
        is_volume_muted: false,
      },
    );
    const restored = zonesFromHass(hass, config);
    expect(restored?.[0]).toMatchObject({
      name: "Family Room",
      volume: 60,
      unavailable: false,
    });
  });
});

describe("zoneFromEntity", () => {
  it("maps mute to power chrome (muted = off)", () => {
    expect(
      zoneFromEntity(
        entity("media_player.z1", {is_volume_muted: true}),
      ).power,
    ).toBe(false);
    expect(
      zoneFromEntity(
        entity("media_player.z1", {is_volume_muted: false}),
      ).power,
    ).toBe(true);
  });

  it("treats missing mute attr as powered down", () => {
    expect(zoneFromEntity(entity("media_player.z1", {state: "off"})).power).toBe(
      false,
    );
  });

  it("treats unavailable as powered down", () => {
    const zone = zoneFromEntity(
      entity("media_player.z1", {state: "unavailable", is_volume_muted: false}),
    );
    expect(zone.power).toBe(false);
  });

  it("prefers episode_zone_name over friendly_name", () => {
    const zone = zoneFromEntity(
      entity("media_player.z1", {
        friendly_name: "EA-RSP-8D-100 Dining Room",
        episode_zone_name: "Dining Room",
      }),
    );
    expect(zone.name).toBe("Dining Room");
  });
});

describe("zoneDisplayName", () => {
  it("prefers entity registry name over friendly_name", () => {
    const hass: HomeAssistant = {
      states: {},
      entities: {
        "media_player.z1": {
          entity_id: "media_player.z1",
          device_id: "amp1",
          name: "Dining Room",
        },
      },
      devices: {
        amp1: {
          id: "amp1",
          name: "EA-RSP-8D-100",
          model: "EA-RSP-8D-100",
        },
      },
      callService: () => undefined,
    };

    expect(
      zoneDisplayName(
        entity("media_player.z1", {
          friendly_name: "EA-RSP-8D-100 Dining Room",
        }),
        hass,
      ),
    ).toBe("Dining Room");
  });

  it("strips device name/model prepended by has_entity_name", () => {
    const hass: HomeAssistant = {
      states: {},
      entities: {
        "media_player.z1": {
          entity_id: "media_player.z1",
          device_id: "amp1",
        },
      },
      devices: {
        amp1: {
          id: "amp1",
          name: "EA-RSP-8D-100",
          model: "EA-RSP-8D-100",
        },
      },
      callService: () => undefined,
    };

    expect(
      zoneDisplayName(
        entity("media_player.z1", {
          friendly_name: "EA-RSP-8D-100 Dining Room",
        }),
        hass,
      ),
    ).toBe("Dining Room");
  });

  it("strips EA-RSP model tokens without a device registry", () => {
    expect(
      zoneDisplayName(
        entity("media_player.z1", {
          friendly_name: "EA-RSP-8D-100 Patio Left",
        }),
      ),
    ).toBe("Patio Left");
  });
});
