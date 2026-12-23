import { describe, expect, expectTypeOf, it } from "vitest";
import type { z } from "zod";
import type {
  Breed,
  Challenge,
  Detail,
  EventDef,
  FarmNames,
  Manifest,
  Names,
  Quirk,
} from "./model.ts";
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
} from "./schema.ts";

const manifest = { id: "base", version: "1.0.0", activatesOn: "2027-01-01" };

const breed = {
  id: "sussex",
  nameKey: "breed.sussex.name",
  traitKey: "breed.sussex.trait",
  eggColor: "cream",
  unlockLevel: 1,
  trait: { type: "moodProtection", theme: "rain" },
};

const quirk = {
  id: "adventurous",
  nameKey: "quirk.adventurous.name",
  behaviorKey: "quirk.adventurous.behavior",
  rule: { type: "foundEgg", session: "midday", chance: 0.1 },
};

const pleasantEvent = {
  id: "rainbow",
  kind: "pleasant",
  weight: 3,
  weather: ["rain"],
  titleKey: "event.rainbow.title",
  textKey: "event.rainbow.text",
  answers: [
    {
      labelKey: "event.rainbow.answer.0",
      outcomeKey: "event.rainbow.outcome.0",
      effects: [{ type: "mood", target: "all", direction: "up" }],
    },
    {
      labelKey: "event.rainbow.answer.1",
      outcomeKey: "event.rainbow.outcome.1",
      effects: [{ type: "moment", momentKey: "moment.rainbow" }],
    },
  ],
  mildDefault: 0,
};

const hardship = {
  id: "fox",
  kind: "hardship",
  theme: "predator",
  weight: 1,
  sessions: ["morning", "midday"],
  titleKey: "event.fox.title",
  textKey: "event.fox.text",
  warningKey: "event.fox.warning",
  answers: [
    {
      labelKey: "event.fox.answer.0",
      outcomeKey: "event.fox.outcome.0",
      effects: [{ type: "hiding", sessions: 2 }],
    },
    {
      labelKey: "event.fox.answer.1",
      outcomeKey: "event.fox.outcome.1",
      effects: [{ type: "eggs", direction: "out", count: 2 }],
    },
  ],
  mildDefault: 1,
};

const detail = { id: "bench", nameKey: "detail.bench.name", source: "supply" };

const challenge = {
  id: "thirty-eggs",
  titleKey: "challenge.thirty-eggs.title",
  textKey: "challenge.thirty-eggs.text",
  badgeKey: "challenge.thirty-eggs.badge",
  goal: { type: "eggsCollected", count: 30 },
  rewardDetailId: "golden-egg-cup",
};

const farmNames = { first: ["farm.first.sunny"], second: ["farm.second.meadow"] };
const texts = { "breed.sussex.name": "Sussex", "event.fox.title": "{name} sees a fox" };
const names = { chickens: ["Henrietta"], roosters: ["Gus"] };

/** The path of the first issue, or "valid" if the input passes. */
function faultPath(schema: z.ZodType, input: unknown): string {
  const result = schema.safeParse(input);
  return result.success ? "valid" : (result.error.issues[0]?.path.join(".") ?? "");
}

describe("pack schemas accept a minimal valid file", () => {
  it.each([
    ["manifest", manifestSchema, manifest],
    ["breeds", breedsSchema, [breed]],
    ["quirks", quirksSchema, [quirk]],
    ["events", eventsSchema, [pleasantEvent, hardship]],
    ["details", detailsSchema, [detail]],
    ["challenges", challengesSchema, [challenge]],
    ["farm names", farmNamesSchema, farmNames],
    ["texts", textsSchema, texts],
    ["names", namesSchema, names],
  ] as const)("%s", (_, schema, input) => {
    expect(faultPath(schema, input)).toBe("valid");
  });

  it("accepts every goal type", () => {
    const goals = [
      { type: "eggsCollected", count: 30 },
      { type: "eventsExperienced", count: 3, eventId: "rainbow" },
      { type: "eventsExperienced", count: 5, kind: "pleasant" },
      { type: "moodAtOnce", count: 5, atLeast: "blissful" },
      { type: "sessionsCompleted", count: 10, session: "evening" },
      { type: "chickensVisited", count: 12 },
      { type: "breedsInFlock", count: 4 },
    ];
    for (const goal of goals) {
      expect(faultPath(challengesSchema, [{ ...challenge, goal }])).toBe("valid");
    }
  });

  it("accepts every quirk rule type", () => {
    const rules = [
      { type: "eggChance", secondEgg: { morning: "never", evening: "double" } },
      { type: "hidingProtection" },
      { type: "moodBonus", on: "feed" },
      { type: "moodProtection", against: "weatherThemes" },
      { type: "foundEgg", session: "midday", chance: 1 },
      { type: "cosmetic" },
    ];
    for (const rule of rules) {
      expect(faultPath(quirksSchema, [{ ...quirk, rule }])).toBe("valid");
    }
  });
});

describe("pack schemas reject a faulty file with the path of the fault", () => {
  it("rejects an event with one answer", () => {
    const answers = pleasantEvent.answers.slice(0, 1);
    expect(faultPath(eventsSchema, [{ ...pleasantEvent, answers }])).toBe("0.answers");
  });

  it("rejects an event with three answers", () => {
    const answers = [...pleasantEvent.answers, pleasantEvent.answers[0]];
    expect(faultPath(eventsSchema, [pleasantEvent, { ...pleasantEvent, answers }])).toBe(
      "1.answers",
    );
  });

  it("rejects a weight of 0", () => {
    expect(faultPath(eventsSchema, [{ ...pleasantEvent, weight: 0 }])).toBe("0.weight");
  });

  it("rejects a weight that is not an integer", () => {
    expect(faultPath(eventsSchema, [{ ...pleasantEvent, weight: 1.5 }])).toBe("0.weight");
  });

  it("rejects an unknown mood in a goal", () => {
    const goal = { type: "moodAtOnce", count: 5, atLeast: "ecstatic" };
    expect(faultPath(challengesSchema, [{ ...challenge, goal }])).toBe("0.goal.atLeast");
  });

  it("rejects an id with spaces", () => {
    expect(faultPath(breedsSchema, [{ ...breed, id: "light sussex" }])).toBe("0.id");
  });

  it("rejects an id that is not kebab-case", () => {
    expect(faultPath(detailsSchema, [{ ...detail, id: "GoldenBench" }])).toBe("0.id");
  });

  it("rejects a chance of 0", () => {
    const rule = { type: "foundEgg", session: "midday", chance: 0 };
    expect(faultPath(quirksSchema, [{ ...quirk, rule }])).toBe("0.rule.chance");
  });

  it("rejects a chance above 1", () => {
    const rule = { type: "foundEgg", session: "midday", chance: 1.1 };
    expect(faultPath(quirksSchema, [{ ...quirk, rule }])).toBe("0.rule.chance");
  });

  it("rejects a mildDefault of 2", () => {
    expect(faultPath(eventsSchema, [{ ...pleasantEvent, mildDefault: 2 }])).toBe("0.mildDefault");
  });

  it("rejects an eggs effect with a count of 0", () => {
    const answers = [
      { ...hardship.answers[0], effects: [{ type: "eggs", direction: "out", count: 0 }] },
      hardship.answers[1],
    ];
    expect(faultPath(eventsSchema, [{ ...hardship, answers }])).toBe("0.answers.0.effects.0.count");
  });

  it("rejects a goal that depends on hardships", () => {
    const goal = { type: "eventsExperienced", count: 2, kind: "hardship" };
    expect(faultPath(challengesSchema, [{ ...challenge, goal }])).toBe("0.goal.kind");
  });

  it("rejects a hardship without a theme", () => {
    const { theme: _, ...withoutTheme } = hardship;
    expect(faultPath(eventsSchema, [withoutTheme])).toBe("0.theme");
  });

  it("rejects a hardship without an advance warning", () => {
    const { warningKey: _, ...withoutWarning } = hardship;
    expect(faultPath(eventsSchema, [withoutWarning])).toBe("0.warningKey");
  });

  it("rejects an empty weather condition", () => {
    expect(faultPath(eventsSchema, [{ ...pleasantEvent, weather: [] }])).toBe("0.weather");
  });

  it("rejects an activation date that is not an ISO date", () => {
    expect(faultPath(manifestSchema, { ...manifest, activatesOn: "01.01.2027" })).toBe(
      "activatesOn",
    );
  });

  it("rejects a text key with spaces", () => {
    expect(faultPath(textsSchema, { "breed sussex": "Sussex" })).toBe("breed sussex");
  });

  it("rejects a chicken name longer than 20 characters", () => {
    const chickens = ["Henrietta of Hen Hill Farm"];
    expect(faultPath(namesSchema, { ...names, chickens })).toBe("chickens.0");
  });

  it("rejects a name that is blank after trimming", () => {
    expect(faultPath(namesSchema, { ...names, roosters: ["  "] })).toBe("roosters.0");
  });

  it("rejects a name with leading or trailing whitespace", () => {
    expect(faultPath(namesSchema, { ...names, chickens: [" Henrietta "] })).toBe("chickens.0");
  });

  it("rejects a name with a control character", () => {
    expect(faultPath(namesSchema, { ...names, chickens: ["Hen\nrietta"] })).toBe("chickens.0");
  });

  it("rejects an unknown property, so a misspelled optional field cannot pass unnoticed", () => {
    expect(faultPath(detailsSchema, [{ ...detail, nmeKey: "detail.bench.name" }])).toBe("0");
  });

  it("rejects a version that is not major.minor.patch", () => {
    expect(faultPath(manifestSchema, { ...manifest, version: "1.0" })).toBe("version");
  });

  it("rejects an egg color that is not kebab-case", () => {
    expect(faultPath(breedsSchema, [{ ...breed, eggColor: "Light Brown" }])).toBe("0.eggColor");
  });

  it("rejects an empty session condition", () => {
    expect(faultPath(eventsSchema, [{ ...pleasantEvent, sessions: [] }])).toBe("0.sessions");
  });

  it("rejects a text key with spaces inside a content file", () => {
    expect(faultPath(breedsSchema, [{ ...breed, nameKey: "breed sussex" }])).toBe("0.nameKey");
  });
});

describe("schemas and model types cannot drift", () => {
  it("infers exactly the model types", () => {
    expectTypeOf<z.infer<typeof manifestSchema>>().toEqualTypeOf<Manifest>();
    expectTypeOf<z.infer<typeof breedsSchema>>().toEqualTypeOf<Breed[]>();
    expectTypeOf<z.infer<typeof quirksSchema>>().toEqualTypeOf<Quirk[]>();
    expectTypeOf<z.infer<typeof eventsSchema>>().toEqualTypeOf<EventDef[]>();
    expectTypeOf<z.infer<typeof detailsSchema>>().toEqualTypeOf<Detail[]>();
    expectTypeOf<z.infer<typeof challengesSchema>>().toEqualTypeOf<Challenge[]>();
    expectTypeOf<z.infer<typeof farmNamesSchema>>().toEqualTypeOf<FarmNames>();
    expectTypeOf<z.infer<typeof textsSchema>>().toEqualTypeOf<Record<string, string>>();
    expectTypeOf<z.infer<typeof namesSchema>>().toEqualTypeOf<Names>();
  });
});
