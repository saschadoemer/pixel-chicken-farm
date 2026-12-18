/** Builders for rule tests. Every call returns fresh objects, so a test may change what it gets. */
import type { Chicken, FarmState, RuleContext } from "../types.ts";
import { fixtureContent } from "./fixture-content.ts";

const DEFAULT_TIME_ZONE = "Europe/Berlin";
const LOCAL_ISO = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/;

/** How far the wall clock of the zone is ahead of UTC at this instant, in milliseconds. */
function zoneOffset(instant: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(instant));
  const field = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  const wall = Date.UTC(
    field("year"),
    field("month") - 1,
    field("day"),
    field("hour"),
    field("minute"),
    field("second"),
  );
  return wall - Math.floor(instant / 1000) * 1000;
}

/** The instant at which the wall clock of the zone shows localIso. */
function instantOf(localIso: string, timeZone: string): Date {
  const match = LOCAL_ISO.exec(localIso);
  if (match === null) throw new Error(`not a local time like 2027-03-10T07:00: ${localIso}`);
  const [year, month, day, hour, minute, second] = match
    .slice(1)
    .map((part) => Number(part ?? 0)) as [number, number, number, number, number, number];
  const wall = Date.UTC(year, month - 1, day, hour, minute, second);
  const firstGuess = wall - zoneOffset(wall, timeZone);
  return new Date(wall - zoneOffset(firstGuess, timeZone));
}

/** A context at a local wall-clock time, for example at("2027-03-10T07:00"). Default zone "Europe/Berlin", language "en". */
export function at(localIso: string, overrides?: Partial<RuleContext>): RuleContext {
  const timeZone = overrides?.timeZone ?? DEFAULT_TIME_ZONE;
  return {
    now: instantOf(localIso, timeZone),
    timeZone,
    language: "en",
    content: fixtureContent,
    ...overrides,
  };
}

/** A chicken with defaults, overridable field by field. */
export function aChicken(overrides?: Partial<Chicken>): Chicken {
  return {
    id: "chicken-1",
    name: "Henrietta",
    breedId: "sussex",
    quirkId: "curious",
    mood: "content",
    movedInOn: "2027-03-10",
    eggsLaid: 0,
    story: [],
    ...overrides,
  };
}

/** A valid FarmState on farm day "2027-03-10" with three content chickens, overridable field by field. */
export function aFarm(overrides?: Partial<FarmState>): FarmState {
  return {
    format: 1,
    seed: 1,
    rng: 1,
    farmName: { first: "farm.first.sunny", second: "farm.second.meadow" },
    rooster: { name: "Gus", look: 0 },
    level: 1,
    eggsTowardNextLevel: 0,
    eggsCollected: 0,
    nest: [],
    flock: [
      aChicken({ id: "chicken-1", name: "Henrietta", breedId: "sussex", quirkId: "curious" }),
      aChicken({ id: "chicken-2", name: "Clementine", breedId: "leghorn", quirkId: "brave" }),
      aChicken({ id: "chicken-3", name: "Dottie", breedId: "orpington", quirkId: "greedy" }),
    ],
    meadow: [],
    nextChickenNumber: 4,
    details: [],
    unlockedBreeds: ["sussex", "leghorn", "orpington"],
    farmDay: "2027-03-10",
    weather: "sunny",
    dayPlayed: false,
    slotsLaid: 0,
    sessions: {
      morning: { opened: false, tasksDone: 0, event: null, completed: false },
      midday: { opened: false, tasksDone: 0, event: null, completed: false },
      evening: { opened: false, tasksDone: 0, event: null, completed: false },
    },
    hardshipRest: false,
    returnSessionsLeft: 0,
    pendingHardship: null,
    hiding: null,
    pendingLevelUps: 0,
    offers: null,
    challenge: { active: null, suggestions: [], badges: [] },
    ...overrides,
  };
}
