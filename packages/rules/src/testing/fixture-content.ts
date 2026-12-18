/**
 * A small hand-written content that rule tests use instead of the base game.
 * It is not a game pack: its texts and names are placeholders, and the German ones are marked
 * "[de]" so that no German text lives outside the language files and name lists of a pack.
 * It is deeply frozen, so neither a test nor rule code can change it for the tests that follow.
 */
import type {
  Breed,
  Challenge,
  Content,
  Detail,
  EventDef,
  FarmNames,
  Names,
  Quirk,
  TextKey,
} from "@pixel-chicken-farm/content";

const breeds: Breed[] = [
  {
    id: "sussex",
    nameKey: "breed.sussex.name",
    traitKey: "breed.sussex.trait",
    eggColor: "cream",
    unlockLevel: 1,
    trait: { type: "moodProtection", theme: "rain" },
  },
  {
    id: "leghorn",
    nameKey: "breed.leghorn.name",
    traitKey: "breed.leghorn.trait",
    eggColor: "white",
    unlockLevel: 1,
    trait: { type: "cosmetic" },
  },
  {
    id: "orpington",
    nameKey: "breed.orpington.name",
    traitKey: "breed.orpington.trait",
    eggColor: "light-brown",
    unlockLevel: 1,
    trait: { type: "cosmetic" },
  },
  {
    id: "marans",
    nameKey: "breed.marans.name",
    traitKey: "breed.marans.trait",
    eggColor: "dark-brown",
    unlockLevel: 3,
    trait: { type: "cosmetic" },
  },
];

function quirk(id: string, rule: Quirk["rule"]): Quirk {
  return { id, nameKey: `quirk.${id}.name`, behaviorKey: `quirk.${id}.behavior`, rule };
}

const quirks: Quirk[] = [
  quirk("sleepy", { type: "eggChance", secondEgg: { morning: "never", evening: "double" } }),
  quirk("early-bird", { type: "eggChance", secondEgg: { morning: "double", evening: "never" } }),
  quirk("brave", { type: "hidingProtection" }),
  quirk("greedy", { type: "moodBonus", on: "feed" }),
  quirk("cuddly", { type: "moodBonus", on: "visit" }),
  quirk("laid-back", { type: "moodProtection", against: "weatherThemes" }),
  quirk("happy-go-lucky", { type: "moodProtection", against: "grumpy" }),
  quirk("dreamy", { type: "moodProtection", against: "dayChange" }),
  quirk("adventurous", { type: "foundEgg", session: "midday", chance: 0.1 }),
  quirk("curious", { type: "cosmetic" }),
];

function answers(id: string, first: EventDef["answers"][0]["effects"], second: typeof first) {
  return [
    { labelKey: `event.${id}.answer.0`, outcomeKey: `event.${id}.outcome.0`, effects: first },
    { labelKey: `event.${id}.answer.1`, outcomeKey: `event.${id}.outcome.1`, effects: second },
  ] satisfies EventDef["answers"];
}

/**
 * The pleasant share is at least half for every weather and every session. The tightest case is a
 * rainy morning: butterflies (3) and rainbow (2) against downpour (2) and fox (2). Narrowing
 * rainbow or butterflies breaks the share.
 * The two answers of an event differ only slightly (design 2.7), and both are fine.
 */
const events: EventDef[] = [
  {
    id: "butterflies",
    kind: "pleasant",
    weight: 3,
    titleKey: "event.butterflies.title",
    textKey: "event.butterflies.text",
    answers: answers(
      "butterflies",
      [{ type: "mood", target: "all", direction: "up" }],
      [
        { type: "mood", target: "all", direction: "up" },
        { type: "moment", momentKey: "moment.butterflies" },
      ],
    ),
    mildDefault: 0,
  },
  {
    id: "rainbow",
    kind: "pleasant",
    weight: 2,
    weather: ["rain"],
    titleKey: "event.rainbow.title",
    textKey: "event.rainbow.text",
    answers: answers(
      "rainbow",
      [{ type: "eggs", direction: "in", count: 2 }],
      [
        { type: "eggs", direction: "in", count: 1 },
        { type: "moment", momentKey: "moment.rainbow" },
      ],
    ),
    mildDefault: 1,
  },
  {
    id: "circus",
    kind: "pleasant",
    weight: 2,
    sessions: ["midday", "evening"],
    titleKey: "event.circus.title",
    textKey: "event.circus.text",
    answers: answers(
      "circus",
      [{ type: "mood", target: "one", direction: "up" }],
      [
        { type: "eggs", direction: "in", count: 1 },
        { type: "moment", momentKey: "moment.circus" },
      ],
    ),
    mildDefault: 0,
  },
  {
    id: "downpour",
    kind: "hardship",
    theme: "rain",
    weight: 2,
    weather: ["rain"],
    sessions: ["morning", "midday"],
    titleKey: "event.downpour.title",
    textKey: "event.downpour.text",
    warningKey: "event.downpour.warning",
    answers: answers(
      "downpour",
      [{ type: "mood", target: "one", direction: "down" }],
      [{ type: "eggs", direction: "out", count: 1 }],
    ),
    mildDefault: 1,
  },
  {
    id: "fox",
    kind: "hardship",
    theme: "predator",
    weight: 2,
    sessions: ["morning", "midday"],
    titleKey: "event.fox.title",
    textKey: "event.fox.text",
    warningKey: "event.fox.warning",
    answers: answers(
      "fox",
      [{ type: "hiding", sessions: 2 }],
      [{ type: "eggs", direction: "out", count: 3 }],
    ),
    mildDefault: 0,
  },
];

function detail(id: string, source: Detail["source"]): Detail {
  return { id, nameKey: `detail.${id}.name`, source };
}

const details: Detail[] = [
  detail("bench", "supply"),
  detail("flower-bed", "supply"),
  detail("weather-vane", "supply"),
  detail("bird-bath", "supply"),
  detail("golden-egg-cup", "challenge"),
  detail("rainbow-flag", "challenge"),
  detail("butterfly-garden", "challenge"),
];

function challenge(id: string, goal: Challenge["goal"], rewardDetailId: string): Challenge {
  return {
    id,
    titleKey: `challenge.${id}.title`,
    textKey: `challenge.${id}.text`,
    badgeKey: `challenge.${id}.badge`,
    goal,
    rewardDetailId,
  };
}

const challenges: Challenge[] = [
  challenge("thirty-eggs", { type: "eggsCollected", count: 30 }, "golden-egg-cup"),
  challenge(
    "three-rainbows",
    { type: "eventsExperienced", count: 3, eventId: "rainbow" },
    "rainbow-flag",
  ),
  challenge(
    "three-blissful",
    { type: "moodAtOnce", count: 3, atLeast: "blissful" },
    "butterfly-garden",
  ),
];

const farmNames: FarmNames = {
  first: ["farm.first.sunny", "farm.first.little"],
  second: ["farm.second.meadow", "farm.second.acre"],
};

const names: Record<string, Names> = {
  en: {
    chickens: ["Henrietta", "Clementine", "Dottie", "Mabel", "Pearl"],
    roosters: ["Gus", "Rufus"],
  },
  de: {
    chickens: ["[de] Henrietta", "[de] Clementine", "[de] Dottie", "[de] Mabel", "[de] Pearl"],
    roosters: ["[de] Gus", "[de] Rufus"],
  },
};

/** Every text key the fixture refers to, in order of appearance. */
function textKeys(): TextKey[] {
  const keys = new Set<TextKey>([...farmNames.first, ...farmNames.second]);
  for (const breed of breeds) keys.add(breed.nameKey).add(breed.traitKey);
  for (const { nameKey, behaviorKey } of quirks) keys.add(nameKey).add(behaviorKey);
  for (const event of events) {
    keys.add(event.titleKey).add(event.textKey);
    if (event.warningKey !== undefined) keys.add(event.warningKey);
    for (const answer of event.answers) {
      keys.add(answer.labelKey).add(answer.outcomeKey);
      for (const effect of answer.effects) {
        if (effect.type === "moment") keys.add(effect.momentKey);
      }
    }
  }
  for (const { nameKey } of details) keys.add(nameKey);
  for (const { titleKey, textKey, badgeKey } of challenges) {
    keys.add(titleKey).add(textKey).add(badgeKey);
  }
  return [...keys];
}

function placeholderTexts(prefix: string): Record<TextKey, string> {
  return Object.fromEntries(textKeys().map((key) => [key, `${prefix}${key}`]));
}

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
    for (const inner of Object.values(value)) deepFreeze(inner);
    Object.freeze(value);
  }
  return value;
}

export const fixtureContent: Content = deepFreeze({
  packs: [{ id: "fixture", version: "1.0.0", activatesOn: "2027-01-01" }],
  breeds,
  quirks,
  events,
  details,
  challenges,
  farmNames,
  texts: { en: placeholderTexts(""), de: placeholderTexts("[de] ") },
  names,
});
