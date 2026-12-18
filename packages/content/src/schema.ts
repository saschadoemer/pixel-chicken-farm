/**
 * One zod schema per pack file. The schemas check form only; the feel-good limits are checked by
 * the rules module, references and text keys by the format check.
 */
import { z } from "zod";
import {
  type Breed,
  type Challenge,
  type Detail,
  type EventDef,
  type FarmNames,
  type Manifest,
  MOODS,
  type Names,
  type Quirk,
  SESSIONS,
  THEMES,
  WEATHERS,
} from "./model.ts";

/** A chicken or rooster name has 1 to 20 characters after trimming. */
export const NAME_MAX_LENGTH = 20;

const id = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "an id is kebab-case: lowercase letters, digits, hyphens");
const textKey = z.string().regex(/^\S+$/, "a text key is not empty and has no whitespace");
const positiveInt = z.number().int().positive();
const mood = z.enum(MOODS);
const session = z.enum(SESSIONS);
const weather = z.enum(WEATHERS);
const theme = z.enum(THEMES);

export const manifestSchema = z.strictObject({
  id,
  version: z.string().regex(/^\d+\.\d+\.\d+$/, "a version is major.minor.patch"),
  activatesOn: z.iso.date(),
}) satisfies z.ZodType<Manifest>;

const breedTrait = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("moodProtection"), theme }),
  z.strictObject({ type: z.literal("cosmetic") }),
]);

export const breedsSchema = z.array(
  z.strictObject({
    id,
    nameKey: textKey,
    traitKey: textKey,
    eggColor: id,
    unlockLevel: positiveInt,
    trait: breedTrait,
  }),
) satisfies z.ZodType<Breed[]>;

const quirkRule = z.discriminatedUnion("type", [
  z.strictObject({
    type: z.literal("eggChance"),
    secondEgg: z.partialRecord(session, z.enum(["never", "double"])),
  }),
  z.strictObject({ type: z.literal("hidingProtection") }),
  z.strictObject({ type: z.literal("moodBonus"), on: z.enum(["feed", "visit"]) }),
  z.strictObject({
    type: z.literal("moodProtection"),
    against: z.enum(["weatherThemes", "grumpy", "dayChange"]),
  }),
  z.strictObject({
    type: z.literal("foundEgg"),
    session,
    chance: z.number().gt(0).lte(1),
  }),
  z.strictObject({ type: z.literal("cosmetic") }),
]);

export const quirksSchema = z.array(
  z.strictObject({ id, nameKey: textKey, behaviorKey: textKey, rule: quirkRule }),
) satisfies z.ZodType<Quirk[]>;

const effect = z.discriminatedUnion("type", [
  z.strictObject({
    type: z.literal("mood"),
    target: z.enum(["one", "all"]),
    direction: z.enum(["up", "down"]),
  }),
  z.strictObject({
    type: z.literal("eggs"),
    direction: z.enum(["in", "out"]),
    count: positiveInt,
  }),
  z.strictObject({ type: z.literal("hiding"), sessions: positiveInt }),
  z.strictObject({ type: z.literal("moment"), momentKey: textKey }),
]);

const answer = z.strictObject({
  labelKey: textKey,
  outcomeKey: textKey,
  effects: z.array(effect),
});

const eventDef = z
  .strictObject({
    id,
    kind: z.enum(["pleasant", "hardship"]),
    theme: theme.optional(),
    weight: positiveInt,
    weather: z.array(weather).min(1).optional(),
    sessions: z.array(session).min(1).optional(),
    titleKey: textKey,
    textKey,
    warningKey: textKey.optional(),
    answers: z.tuple([answer, answer]),
    mildDefault: z.union([z.literal(0), z.literal(1)]),
  })
  .superRefine((event, context) => {
    if (event.kind !== "hardship") return;
    if (event.theme === undefined) {
      context.addIssue({ code: "custom", path: ["theme"], message: "a hardship has a theme" });
    }
    if (event.warningKey === undefined) {
      context.addIssue({
        code: "custom",
        path: ["warningKey"],
        message: "a hardship has an advance warning",
      });
    }
  });

export const eventsSchema = z.array(eventDef) satisfies z.ZodType<EventDef[]>;

export const detailsSchema = z.array(
  z.strictObject({ id, nameKey: textKey, source: z.enum(["supply", "challenge"]) }),
) satisfies z.ZodType<Detail[]>;

const goal = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("eggsCollected"), count: positiveInt }),
  z.strictObject({
    type: z.literal("eventsExperienced"),
    count: positiveInt,
    eventId: id.optional(),
    kind: z.literal("pleasant").optional(),
  }),
  z.strictObject({ type: z.literal("moodAtOnce"), count: positiveInt, atLeast: mood }),
  z.strictObject({
    type: z.literal("sessionsCompleted"),
    count: positiveInt,
    session: session.optional(),
  }),
  z.strictObject({ type: z.literal("chickensVisited"), count: positiveInt }),
  z.strictObject({ type: z.literal("breedsInFlock"), count: positiveInt }),
]);

export const challengesSchema = z.array(
  z.strictObject({
    id,
    titleKey: textKey,
    textKey,
    badgeKey: textKey,
    goal,
    rewardDetailId: id,
  }),
) satisfies z.ZodType<Challenge[]>;

export const farmNamesSchema = z.strictObject({
  first: z.array(textKey),
  second: z.array(textKey),
}) satisfies z.ZodType<FarmNames>;

/** One language file: text key -> ICU message. Whether the message parses is the format check's job. */
export const textsSchema = z.record(textKey, z.string()) satisfies z.ZodType<
  Record<string, string>
>;

/** A name in a name list is offered as it is, so it is already trimmed and has no control characters. */
const name = z
  .string()
  .refine((value) => {
    const length = Array.from(value.trim()).length;
    return length >= 1 && length <= NAME_MAX_LENGTH;
  }, `a name has 1 to ${NAME_MAX_LENGTH} characters after trimming`)
  .refine((value) => value === value.trim(), "a name has no leading or trailing whitespace")
  .refine((value) => !/\p{Cc}/u.test(value), "a name has no control characters");

export const namesSchema = z.strictObject({
  chickens: z.array(name),
  roosters: z.array(name),
}) satisfies z.ZodType<Names>;
