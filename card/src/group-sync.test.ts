import {describe, expect, it} from "vitest";

import {
  applyGroupVolumeDelta,
  clampVolume,
  setGroupedVolume,
  setZoneGroup,
} from "./group-sync";
import type {ZoneState} from "./types";

function zones(
  volumes: number[],
  groups: Array<ZoneState["group"]> = ["a", "b", "c", "c"],
  sources: string[] = [],
): ZoneState[] {
  return volumes.map((volume, index) => ({
    id: `zone-${index + 1}`,
    name: `Zone ${index + 1}`,
    power: true,
    source: sources[index] ?? "Sonos",
    volume,
    group: groups[index] ?? "a",
    sources: ["None", "Sonos"],
  }));
}

describe("clampVolume", () => {
  it("clamps to 0–100", () => {
    expect(clampVolume(-5)).toBe(0);
    expect(clampVolume(150)).toBe(100);
    expect(clampVolume(42.5)).toBe(42.5);
  });
});

describe("applyGroupVolumeDelta", () => {
  it("moves only members of the same group by the same delta", () => {
    const next = applyGroupVolumeDelta(zones([70, 55, 40, 40]), 2, 10);
    expect(next.map((z) => z.volume)).toEqual([70, 55, 50, 50]);
  });

  it("keeps the loudest at max while quieter siblings catch up", () => {
    // Zones 3+4 in group c: 95 and 80. Raise by +10 → 100 and 90.
    const next = applyGroupVolumeDelta(zones([70, 55, 95, 80]), 2, 10);
    expect(next.map((z) => z.volume)).toEqual([70, 55, 100, 90]);

    // Another +10 → 100 stays, 90 → 100.
    const caught = applyGroupVolumeDelta(next, 3, 10);
    expect(caught.map((z) => z.volume)).toEqual([70, 55, 100, 100]);
  });

  it("keeps the quietest at min while louder siblings continue down", () => {
    const next = applyGroupVolumeDelta(zones([70, 55, 10, 25]), 2, -15);
    expect(next.map((z) => z.volume)).toEqual([70, 55, 0, 10]);
  });

  it("leaves other groups untouched", () => {
    const next = applyGroupVolumeDelta(zones([70, 55, 40, 40]), 0, 5);
    expect(next.map((z) => z.volume)).toEqual([75, 55, 40, 40]);
  });

  it("returns copies when delta is zero", () => {
    const input = zones([70, 55, 40, 40]);
    const next = applyGroupVolumeDelta(input, 0, 0);
    expect(next.map((z) => z.volume)).toEqual([70, 55, 40, 40]);
    expect(next).not.toBe(input);
  });
});

describe("setGroupedVolume", () => {
  it("derives delta from the dragged zone target", () => {
    const next = setGroupedVolume(zones([70, 55, 40, 40]), 3, 55);
    expect(next.map((z) => z.volume)).toEqual([70, 55, 55, 55]);
  });

  it("clamps the dragged target before applying", () => {
    const next = setGroupedVolume(zones([70, 55, 90, 80]), 2, 120);
    expect(next.map((z) => z.volume)).toEqual([70, 55, 100, 90]);
  });
});

describe("setZoneGroup", () => {
  it("adopts the existing group's source when joining", () => {
    const input = zones(
      [70, 55, 40, 40],
      ["a", "b", "c", "c"],
      ["None", "Sonos", "Sonos", "Sonos"],
    );
    // Zone 1 (None) joins group c → source becomes Sonos.
    const next = setZoneGroup(input, 0, "c");
    expect(next[0]).toMatchObject({group: "c", source: "Sonos"});
    expect(next.slice(1).map((z) => z.source)).toEqual([
      "Sonos",
      "Sonos",
      "Sonos",
    ]);
  });

  it("keeps source when moving into an empty group letter", () => {
    // Only zone 3+4 share c; move zone 3 alone into a (empty of others).
    const input = zones(
      [70, 55, 40, 40],
      ["b", "b", "c", "c"],
      ["Sonos", "Sonos", "None", "None"],
    );
    const next = setZoneGroup(input, 2, "a");
    expect(next[2]).toMatchObject({group: "a", source: "None"});
  });

  it("does not change other zones", () => {
    const input = zones(
      [70, 55, 40, 40],
      ["a", "b", "c", "c"],
      ["None", "Sonos", "Sonos", "Sonos"],
    );
    const next = setZoneGroup(input, 1, "c");
    expect(next[0]).toMatchObject({group: "a", source: "None"});
    expect(next[1]).toMatchObject({group: "c", source: "Sonos"});
    expect(next[2]).toMatchObject({group: "c", source: "Sonos"});
    expect(next[3]).toMatchObject({group: "c", source: "Sonos"});
  });
});
