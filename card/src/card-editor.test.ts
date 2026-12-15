import {describe, expect, it} from "vitest";

import {
  assertEpisodeAmpCardConfig,
  computeEpisodeAmpCardHelper,
  computeEpisodeAmpCardLabel,
  entitySuggestionFor,
  getEpisodeAmpCardConfigForm,
  stubMediaPlayerEntity,
} from "./card-editor";

describe("assertEpisodeAmpCardConfig", () => {
  it("allows entity / entities configs", () => {
    expect(() =>
      assertEpisodeAmpCardConfig({entity: "media_player.zone_1"}),
    ).not.toThrow();
    expect(() =>
      assertEpisodeAmpCardConfig({
        entities: ["media_player.zone_1", "media_player.zone_2"],
      }),
    ).not.toThrow();
  });

  it("rejects draft zones so YAML mode stays available", () => {
    expect(() =>
      assertEpisodeAmpCardConfig({
        zones: [
          {
            id: "z1",
            name: "Z1",
            power: true,
            source: "None",
            volume: 0,
            group: "a",
            sources: ["None"],
          },
        ],
      }),
    ).toThrow(/zones/i);
  });
});

describe("getEpisodeAmpCardConfigForm", () => {
  it("returns schema with title, entity, and entities", () => {
    const form = getEpisodeAmpCardConfigForm();
    expect(form.schema.map((s) => s.type ?? s.name)).toEqual([
      "title",
      "entity",
      "expandable",
    ]);
    const advanced = form.schema[2];
    expect(advanced?.schema?.[0]?.name).toBe("entities");
    expect(form.assertConfig).toBeTypeOf("function");
    expect(form.computeLabel?.({name: "entity"})).toBe("Zone entity");
    expect(form.computeHelper?.({name: "entity"})).toMatch(/sibling/i);
    expect(computeEpisodeAmpCardLabel({name: "title"})).toBe("Title");
    expect(computeEpisodeAmpCardHelper({name: "entities"})).toMatch(/explicit/i);
  });
});

describe("stubMediaPlayerEntity", () => {
  it("prefers entities then fallback, else default", () => {
    expect(
      stubMediaPlayerEntity(
        ["light.x", "media_player.a"],
        ["media_player.b"],
      ),
    ).toBe("media_player.a");
    expect(stubMediaPlayerEntity([], ["media_player.b"])).toBe(
      "media_player.b",
    );
    expect(stubMediaPlayerEntity()).toBe("media_player.episode_zone_1");
  });
});

describe("entitySuggestionFor", () => {
  it("suggests for media_player and episode_rsp", () => {
    expect(
      entitySuggestionFor(
        {entity_id: "media_player.family", platform: "episode_rsp"},
        "episode-amp-card",
      ),
    ).toEqual({
      config: {
        type: "custom:episode-amp-card",
        entity: "media_player.family",
      },
    });
  });

  it("suggests media_player without platform", () => {
    expect(
      entitySuggestionFor({entity_id: "media_player.x"}, "episode-amp-card")
        ?.config.entity,
    ).toBe("media_player.x");
  });

  it("skips non media_player and other platforms", () => {
    expect(
      entitySuggestionFor({entity_id: "light.x"}, "episode-amp-card"),
    ).toBeNull();
    expect(
      entitySuggestionFor(
        {entity_id: "media_player.x", platform: "sonos"},
        "episode-amp-card",
      ),
    ).toBeNull();
  });
});
