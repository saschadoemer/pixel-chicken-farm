import type { Content, Mood, Session, TextKey, Weather } from "@pixel-chicken-farm/content";

/** The local date on which the farm day began, "YYYY-MM-DD". */
export type FarmDay = string;

export type RuleContext = { now: Date; timeZone: string; language: string; content: Content };
export type RuleResult = { state: FarmState; happenings: Happening[] };

export const TASKS = [
  "openCoop",
  "feed",
  "collectEggs",
  "refillWater",
  "visitChicken",
  "callIn",
  "closeCoop",
] as const;
export type Task = (typeof TASKS)[number];

/** Design 2.2, in the binding order of design 2.1. */
export const SESSION_TASKS: Record<Session, readonly [Task, Task, Task]> = {
  morning: ["openCoop", "feed", "collectEggs"],
  midday: ["refillWater", "visitChicken", "collectEggs"],
  evening: ["collectEggs", "callIn", "closeCoop"],
};

export type StoryEntry = { day: FarmDay; eventId: string };

export type Chicken = {
  id: string;
  name: string;
  breedId: string;
  quirkId: string;
  mood: Mood;
  movedInOn: FarmDay;
  eggsLaid: number;
  story: StoryEntry[];
};

/** On the holiday meadow a chicken has no mood (design 3.4). */
export type MeadowChicken = Omit<Chicken, "mood">;

export type Rooster = { name: string; look: number };

export type SessionEvent = { eventId: string; phase: "warning" | "decision"; answered: boolean };

export type SessionState = {
  opened: boolean;
  tasksDone: 0 | 1 | 2 | 3;
  event: SessionEvent | null;
  completed: boolean;
};

export type ChickenOffer = { breedId: string; quirkId: string; name: string };

export type ChallengeState = {
  active: { id: string; progress: number } | null;
  suggestions: string[];
  badges: string[];
};

export type FarmState = {
  format: 1;
  seed: number;
  rng: number;
  farmName: { first: TextKey; second: TextKey };
  rooster: Rooster;
  level: number;
  eggsTowardNextLevel: number;
  eggsCollected: number;
  /** Egg colors, oldest first. */
  nest: string[];
  flock: Chicken[];
  meadow: MeadowChicken[];
  nextChickenNumber: number;
  details: string[];
  unlockedBreeds: string[];
  farmDay: FarmDay;
  weather: Weather;
  /** At least one routine task was done on this farm day. */
  dayPlayed: boolean;
  /** For how many session slots of this farm day eggs have been laid. */
  slotsLaid: 0 | 1 | 2 | 3;
  sessions: Record<Session, SessionState>;
  /** No hardship may begin on this farm day: one already began, or the day is a day of rest (design 2.7). */
  hardshipRest: boolean;
  /** Completed sessions still missing after the last missed farm day. No hardship begins while this is above 0. */
  returnSessionsLeft: 0 | 1 | 2;
  /** Id of a hardship that was announced and is decided in the next session. */
  pendingHardship: string | null;
  hiding: { chickenId: string; slotsLeft: 1 | 2 | 3 } | null;
  pendingLevelUps: number;
  /** The open choice of three chickens, or null. */
  offers: ChickenOffer[] | null;
  challenge: ChallengeState;
};

export type Placement = { to: "flock" } | { to: "flock"; swapOut: string } | { to: "meadow" };

export type Action =
  | { type: "openCoop" }
  | { type: "feed" }
  | { type: "collectEggs" }
  | { type: "refillWater" }
  | { type: "visitChicken"; chickenId: string }
  | { type: "callIn" }
  | { type: "closeCoop" }
  | { type: "answerEvent"; answer: 0 | 1 }
  | { type: "chooseChicken"; offer: 0 | 1 | 2; name?: string; place: Placement }
  | { type: "swapChickens"; meadowChickenId: string; flockChickenId?: string }
  | { type: "renameChicken"; chickenId: string; name: string }
  | { type: "chooseChallenge"; suggestion: 0 | 1 };

export type MoodCause =
  "sessionCompleted" | "visit" | "feed" | "newDay" | "missedDay" | "event" | "movedIn";

export type IgnoredReason =
  | "sessionLocked"
  | "notNextTask"
  | "dayDone"
  | "unknownChicken"
  | "chickenHiding"
  | "noOpenEvent"
  | "noOpenChoice"
  | "noFreeSlot"
  | "invalidName"
  | "noSuchSuggestion";

export type Happening =
  /** missedDays is for the picture and the simulation. It is never shown to the player as a number. */
  | { type: "dayStarted"; farmDay: FarmDay; weather: Weather; missedDays: number }
  | { type: "welcomeBack" }
  | { type: "moodChanged"; chickenId: string; from: Mood; to: Mood; cause: MoodCause }
  | { type: "eggsLaid"; chickenId: string; session: Session; count: number; eggColor: string }
  | { type: "foundEgg"; chickenId: string }
  | { type: "sessionOpened"; session: Session }
  | { type: "taskDone"; session: Session; task: Task }
  | { type: "chickenVisited"; chickenId: string }
  | { type: "eggsCollected"; count: number }
  | { type: "sessionCompleted"; session: Session }
  | { type: "eventAppeared"; session: Session; eventId: string; phase: "warning" | "decision" }
  | { type: "eventResolved"; eventId: string; answer: 0 | 1; byDefault: boolean }
  | { type: "eventLapsed"; eventId: string }
  | { type: "eggsAdded"; count: number }
  | { type: "eggsRemoved"; count: number }
  | { type: "chickenHid"; chickenId: string; slots: 1 | 2 | 3 }
  | { type: "chickenReturned"; chickenId: string }
  | { type: "moment"; momentKey: TextKey }
  | { type: "levelUp"; level: number; flockSlots: number }
  | { type: "choiceOpened"; offers: ChickenOffer[] }
  | { type: "chickenMovedIn"; chickenId: string; to: "flock" | "meadow" }
  | { type: "chickensSwapped"; toFlock: string; toMeadow: string | null }
  | { type: "chickenRenamed"; chickenId: string; name: string }
  | { type: "detailAppeared"; detailId: string; cause: "levelUp" | "challenge" }
  | { type: "breedUnlocked"; breedId: string }
  | { type: "challengeChosen"; challengeId: string }
  | { type: "challengeProgress"; challengeId: string; progress: number }
  | { type: "challengeCompleted"; challengeId: string }
  | { type: "challengeSuggested"; challengeIds: string[] }
  /** For tests and the simulation. Never shown to the player: a tap that does not fit does nothing and shows no error (design 2.1). */
  | { type: "actionIgnored"; reason: IgnoredReason };
