export const MOODS = ["grumpy", "okay", "content", "cheerful", "blissful"] as const;
export type Mood = (typeof MOODS)[number];

export const SESSIONS = ["morning", "midday", "evening"] as const;
export type Session = (typeof SESSIONS)[number];

export const WEATHERS = ["sunny", "cloudy", "rain", "heat", "wind"] as const;
export type Weather = (typeof WEATHERS)[number];

export const THEMES = ["rain", "heat", "wind", "predator"] as const;
export type Theme = (typeof THEMES)[number];

export type TextKey = string;
export type Language = string;

/** activatesOn is an ISO date, for example "2027-01-01". */
export type Manifest = { id: string; version: string; activatesOn: string };

export type BreedTrait = { type: "moodProtection"; theme: Theme } | { type: "cosmetic" };

/** unlockLevel 1 means available from the start. */
export type Breed = {
  id: string;
  nameKey: TextKey;
  traitKey: TextKey;
  eggColor: string;
  unlockLevel: number;
  trait: BreedTrait;
};

/** The six rule types of design 3.3. */
export type QuirkRule =
  | { type: "eggChance"; secondEgg: Partial<Record<Session, "never" | "double">> }
  | { type: "hidingProtection" }
  | { type: "moodBonus"; on: "feed" | "visit" }
  | { type: "moodProtection"; against: "weatherThemes" | "grumpy" | "dayChange" }
  | { type: "foundEgg"; session: Session; chance: number }
  | { type: "cosmetic" };

export type Quirk = { id: string; nameKey: TextKey; behaviorKey: TextKey; rule: QuirkRule };

/** The four effects of design 5.2. count and sessions are checked against the limits, not by the format. */
export type Effect =
  | { type: "mood"; target: "one" | "all"; direction: "up" | "down" }
  | { type: "eggs"; direction: "in" | "out"; count: number }
  | { type: "hiding"; sessions: number }
  | { type: "moment"; momentKey: TextKey };

export type Answer = { labelKey: TextKey; outcomeKey: TextKey; effects: Effect[] };

/**
 * weather and sessions are conditions; absent means any.
 * A hardship has a theme and a warningKey, and its sessions name where the advance warning may fall.
 */
export type EventDef = {
  id: string;
  kind: "pleasant" | "hardship";
  theme?: Theme;
  weight: number;
  weather?: Weather[];
  sessions?: Session[];
  titleKey: TextKey;
  textKey: TextKey;
  warningKey?: TextKey;
  answers: [Answer, Answer];
  mildDefault: 0 | 1;
};

export type Detail = { id: string; nameKey: TextKey; source: "supply" | "challenge" };

/** The goal types of design 5.5. None counts days in a row. */
export type Goal =
  | { type: "eggsCollected"; count: number }
  /** A goal never depends on hardships: kind can only be "pleasant", and eventId must name a pleasant event. */
  | { type: "eventsExperienced"; count: number; eventId?: string; kind?: "pleasant" }
  | { type: "moodAtOnce"; count: number; atLeast: Mood }
  | { type: "sessionsCompleted"; count: number; session?: Session }
  | { type: "chickensVisited"; count: number }
  | { type: "breedsInFlock"; count: number };

export type Challenge = {
  id: string;
  titleKey: TextKey;
  textKey: TextKey;
  badgeKey: TextKey;
  goal: Goal;
  rewardDetailId: string;
};

export type Names = { chickens: string[]; roosters: string[] };
export type FarmNames = { first: TextKey[]; second: TextKey[] };

export type Pack = {
  manifest: Manifest;
  breeds: Breed[];
  quirks: Quirk[];
  events: EventDef[];
  details: Detail[];
  challenges: Challenge[];
  farmNames: FarmNames;
  texts: Record<Language, Record<TextKey, string>>;
  names: Record<Language, Names>;
};

/** All active packs merged. This is what RuleContext carries. */
export type Content = Omit<Pack, "manifest"> & { packs: Manifest[] };
