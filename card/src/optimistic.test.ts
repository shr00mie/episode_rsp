import {describe, expect, it} from "vitest";

import {applyOptimistic, holdOptimistic} from "./optimistic";
import type {ZoneState} from "./types";

function zone(partial: Partial<ZoneState> & {id: string}): ZoneState {
  return {
    name: partial.id,
    power: true,
    source: "Sonos",
    volume: 40,
    group: "a",
    sources: ["None", "Sonos"],
    entityId: partial.id,
    ...partial,
  };
}

describe("applyOptimistic", () => {
  it("keeps commanded volume until HA catches up", () => {
    const map = new Map();
    holdOptimistic(map, "media_player.z1", {volume: 70}, 1000, 3000);
    const hass = [zone({id: "media_player.z1", volume: 40})];
    const merged = applyOptimistic(hass, map, 1500);
    expect(merged[0].volume).toBe(70);
    expect(map.get("media_player.z1")?.volume).toBe(70);
  });

  it("clears volume hold once HA matches within 1%", () => {
    const map = new Map();
    holdOptimistic(map, "media_player.z1", {volume: 70}, 1000, 3000);
    const hass = [zone({id: "media_player.z1", volume: 70})];
    const merged = applyOptimistic(hass, map, 1500);
    expect(merged[0].volume).toBe(70);
    expect(map.has("media_player.z1")).toBe(false);
  });

  it("expires holds after until", () => {
    const map = new Map();
    holdOptimistic(map, "media_player.z1", {volume: 70}, 1000, 500);
    const hass = [zone({id: "media_player.z1", volume: 40})];
    const merged = applyOptimistic(hass, map, 2000);
    expect(merged[0].volume).toBe(40);
    expect(map.has("media_player.z1")).toBe(false);
  });

  it("holds power/source/group independently", () => {
    const map = new Map();
    holdOptimistic(
      map,
      "media_player.z1",
      {power: false, source: "TV", group: "b"},
      1000,
      3000,
    );
    const hass = [
      zone({
        id: "media_player.z1",
        power: true,
        source: "Sonos",
        group: "a",
        volume: 40,
      }),
    ];
    const merged = applyOptimistic(hass, map, 1500);
    expect(merged[0]).toMatchObject({
      power: false,
      source: "TV",
      group: "b",
      volume: 40,
    });
  });
});
