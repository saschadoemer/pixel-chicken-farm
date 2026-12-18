import {
  breedsSchema,
  challengesSchema,
  detailsSchema,
  eventsSchema,
  farmNamesSchema,
  manifestSchema,
  namesSchema,
  quirksSchema,
  textsSchema,
} from "@pixel-chicken-farm/content";
import { describe, expect, it } from "vitest";
import { SESSION_TASKS } from "../types.ts";
import { aChicken, aFarm, at } from "./builders.ts";
import { fixtureContent } from "./fixture-content.ts";

/** Every string under a property whose name ends in "Key", plus the farm name parts. */
function referencedTextKeys(): Set<string> {
  const keys = new Set<string>([
    ...fixtureContent.farmNames.first,
    ...fixtureContent.farmNames.second,
  ]);
  const walk = (value: unknown): void => {
    if (Array.isArray(value)) {
      value.forEach(walk);
    } else if (value !== null && typeof value === "object") {
      for (const [property, inner] of Object.entries(value)) {
        if (property.endsWith("Key") && typeof inner === "string") keys.add(inner);
        else walk(inner);
      }
    }
  };
  walk([
    fixtureContent.breeds,
    fixtureContent.quirks,
    fixtureContent.events,
    fixtureContent.details,
    fixtureContent.challenges,
  ]);
  return keys;
}

describe("fixtureContent", () => {
  it("passes every pack schema", () => {
    for (const manifest of fixtureContent.packs) manifestSchema.parse(manifest);
    breedsSchema.parse(fixtureContent.breeds);
    quirksSchema.parse(fixtureContent.quirks);
    eventsSchema.parse(fixtureContent.events);
    detailsSchema.parse(fixtureContent.details);
    challengesSchema.parse(fixtureContent.challenges);
    farmNamesSchema.parse(fixtureContent.farmNames);
    for (const texts of Object.values(fixtureContent.texts)) textsSchema.parse(texts);
    for (const names of Object.values(fixtureContent.names)) namesSchema.parse(names);
  });

  it("has three starting breeds, one protected against rain, and one breed from level 3", () => {
    const starting = fixtureContent.breeds.filter((breed) => breed.unlockLevel === 1);
    expect(starting).toHaveLength(3);
    expect(starting.map((breed) => breed.trait)).toContainEqual({
      type: "moodProtection",
      theme: "rain",
    });
    expect(fixtureContent.breeds.filter((breed) => breed.unlockLevel === 3)).toHaveLength(1);
  });

  it("has one quirk per rule type variant", () => {
    const variants = fixtureContent.quirks.map(({ rule }) => {
      if (rule.type === "moodBonus") return `${rule.type}:${rule.on}`;
      if (rule.type === "moodProtection") return `${rule.type}:${rule.against}`;
      if (rule.type === "eggChance") return `${rule.type}:${JSON.stringify(rule.secondEgg)}`;
      return rule.type;
    });
    expect(new Set(variants).size).toBe(variants.length);
    expect(variants).toEqual(
      expect.arrayContaining([
        "hidingProtection",
        "moodBonus:feed",
        "moodBonus:visit",
        "moodProtection:weatherThemes",
        "moodProtection:grumpy",
        "moodProtection:dayChange",
        "foundEgg",
        "cosmetic",
      ]),
    );
    expect(variants.filter((variant) => variant.startsWith("eggChance:"))).toHaveLength(2);
  });

  it("has three pleasant events and two hardships with the themes rain and predator", () => {
    const pleasant = fixtureContent.events.filter((event) => event.kind === "pleasant");
    const hardships = fixtureContent.events.filter((event) => event.kind === "hardship");
    expect(pleasant).toHaveLength(3);
    expect(hardships.map((event) => event.theme).sort()).toEqual(["predator", "rain"]);
  });

  it("has four supply details and one reward detail per challenge", () => {
    const supply = fixtureContent.details.filter((detail) => detail.source === "supply");
    const rewards = fixtureContent.details.filter((detail) => detail.source === "challenge");
    expect(supply).toHaveLength(4);
    expect(fixtureContent.challenges).toHaveLength(3);
    expect(fixtureContent.challenges.map((challenge) => challenge.rewardDetailId).sort()).toEqual(
      rewards.map((detail) => detail.id).sort(),
    );
  });

  it("has every referenced text key in English and German", () => {
    const keys = [...referencedTextKeys()].sort();
    expect(Object.keys(fixtureContent.texts).sort()).toEqual(["de", "en"]);
    for (const texts of Object.values(fixtureContent.texts)) {
      expect(Object.keys(texts).sort()).toEqual(keys);
    }
  });

  it("has five chicken names and two rooster names in English and German", () => {
    expect(Object.keys(fixtureContent.names).sort()).toEqual(["de", "en"]);
    for (const names of Object.values(fixtureContent.names)) {
      expect(names.chickens).toHaveLength(5);
      expect(names.roosters).toHaveLength(2);
    }
  });
});

describe("at", () => {
  it("turns a local winter time in Berlin into the matching instant", () => {
    expect(at("2027-03-10T07:00").now.toISOString()).toBe("2027-03-10T06:00:00.000Z");
  });

  it("turns a local summer time in Berlin into the matching instant", () => {
    expect(at("2027-07-10T07:00").now.toISOString()).toBe("2027-07-10T05:00:00.000Z");
  });

  it("uses the time zone of the overrides", () => {
    const context = at("2027-03-10T07:00", { timeZone: "America/New_York" });
    expect(context.now.toISOString()).toBe("2027-03-10T12:00:00.000Z");
    expect(context.timeZone).toBe("America/New_York");
  });

  it("defaults to Berlin, English and the fixture content", () => {
    const context = at("2027-03-10T07:00");
    expect(context.timeZone).toBe("Europe/Berlin");
    expect(context.language).toBe("en");
    expect(context.content).toBe(fixtureContent);
  });

  it("refuses a local time that does not exist in the zone", () => {
    expect(() => at("2027-03-28T02:30")).toThrow(/does not exist/);
    expect(() => at("2027-03-14T02:30", { timeZone: "America/New_York" })).toThrow(
      /does not exist/,
    );
  });

  it("takes the earlier instant for a local time that exists twice", () => {
    expect(at("2027-10-31T02:30").now.toISOString()).toBe("2027-10-31T00:30:00.000Z");
    expect(at("2027-11-07T01:30", { timeZone: "America/New_York" }).now.toISOString()).toBe(
      "2027-11-07T05:30:00.000Z",
    );
  });

  it("refuses an impossible date or hour", () => {
    expect(() => at("2027-02-30T07:00")).toThrow(/not a valid local time/);
    expect(() => at("2027-03-10T24:00")).toThrow(/not a valid local time/);
    expect(() => at("2027-03-10 07:00")).toThrow(/not a valid local time/);
    expect(() => at("2027-03-10T07:30:60")).toThrow(/not a valid local time/);
  });
});

describe("fixtureContent is frozen", () => {
  it("cannot be changed by a test or by rule code", () => {
    const context = at("2027-03-10T07:00");
    const [firstEvent] = context.content.events;
    expect(() => {
      if (firstEvent) firstEvent.weight = 0;
    }).toThrow(TypeError);
    expect(() => context.content.events.push(context.content.events[0] as never)).toThrow(
      TypeError,
    );
    expect(() => {
      const [firstAnswer] = context.content.events[1]?.answers ?? [];
      firstAnswer?.effects.push({ type: "moment", momentKey: "moment.extra" });
    }).toThrow(TypeError);
    expect(() => {
      const english = context.content.texts.en;
      if (english) english["extra.key"] = "extra";
    }).toThrow(TypeError);
  });
});

describe("aChicken and aFarm", () => {
  it("builds a chicken of a fixture breed and quirk, overridable field by field", () => {
    const chicken = aChicken({ name: "Mabel", mood: "blissful" });
    expect(chicken.name).toBe("Mabel");
    expect(chicken.mood).toBe("blissful");
    expect(fixtureContent.breeds.map((breed) => breed.id)).toContain(chicken.breedId);
    expect(fixtureContent.quirks.map((quirk) => quirk.id)).toContain(chicken.quirkId);
  });

  it("builds a farm on 2027-03-10 with three content chickens of the fixture", () => {
    const farm = aFarm();
    expect(farm.farmDay).toBe("2027-03-10");
    expect(farm.flock).toHaveLength(3);
    expect(farm.flock.every((chicken) => chicken.mood === "content")).toBe(true);
    expect(new Set(farm.flock.map((chicken) => chicken.id)).size).toBe(3);
    expect(farm.nextChickenNumber).toBe(4);
    const startingBreeds = fixtureContent.breeds.filter((breed) => breed.unlockLevel === 1);
    expect(farm.unlockedBreeds.sort()).toEqual(startingBreeds.map((breed) => breed.id).sort());
    for (const session of Object.keys(SESSION_TASKS)) {
      expect(farm.sessions[session as keyof typeof SESSION_TASKS].opened).toBe(false);
    }
  });

  it("takes overrides field by field", () => {
    const farm = aFarm({ level: 4, weather: "rain" });
    expect(farm.level).toBe(4);
    expect(farm.weather).toBe("rain");
    expect(farm.flock).toHaveLength(3);
  });

  it("never shares mutable parts between two farms", () => {
    const first = aFarm();
    const second = aFarm();
    first.flock[0]?.story.push({ day: "2027-03-10", eventId: "butterflies" });
    first.nest.push("cream");
    first.sessions.morning.opened = true;
    first.challenge.badges.push("thirty-eggs");
    expect(second.flock[0]?.story).toEqual([]);
    expect(second.nest).toEqual([]);
    expect(second.sessions.morning.opened).toBe(false);
    expect(second.challenge.badges).toEqual([]);
  });
});
