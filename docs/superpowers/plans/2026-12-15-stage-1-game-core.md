# Stage 1: Game Core – Implementation Plan

> **For agentic workers:** Work slice by slice. Preferred tools: `superpowers:test-driven-development` inside a slice, `superpowers:subagent-driven-development` or `superpowers:executing-plans` across slices. Where a skill and [`docs/HARNESS.md`](../../HARNESS.md) disagree, the harness wins. Steps use checkbox syntax (`- [ ]`); tick off only your own slice.

**Goal:** The rules of Pixel Chicken Farm exist as a pure, fully tested TypeScript module with the base game as data, a validator, a long-run simulation that proves the promises over a farm year, and the tooling the direct path to `main` needs.

**Architecture:** One npm workspace with two building blocks. `packages/content` holds the pack format, the base game pack and the validator for format, text keys and references; it depends on no other building block. `packages/rules` holds the three pure functions `createFarm`, `advance` and `apply`, and the feel-good limits with their pack check and their runtime enforcement; it depends on content only. Root tooling (`tools/`) stands above both building blocks and may import them: it holds the validator command, the long-run simulation, the tests that need both building blocks or the file system, and the landing script.

**Tech stack:** Node 26, TypeScript run directly by Node (no build step in stage 1), npm workspaces, Vitest, Biome, zod for pack schemas, fast-check for property tests, GitHub Actions for the check run.

**Spec:** [`docs/superpowers/specs/2026-12-02-pixel-chicken-farm-design.md`](../specs/2026-12-02-pixel-chicken-farm-design.md), stage 1 in section 9 with sections 2, 3, 5.1 to 5.3, 5.5, 6.1, 6.2 and 8. Read it together with this plan.

## How to read this plan

The format follows the harness (section 3, step 2): the stage is cut into slices, each with its tests and its own done criterion.

- The interface slice (S2) gives the types as exact code, because every later slice builds on them.
- The other slices give files, interfaces, the test cases with concrete inputs and expected results, and the done criterion. The implementation is written test-first inside the slice (harness section 3.3) and is deliberately not spelled out here.
- Configuration that this plan could not run yet is marked as intended; the slice checks it against the installed version before it relies on it.

## Global constraints

- **Guardrails first.** The seven promises (`README.md`), the feel-good limits (design 5.3) and the stop rule (`CLAUDE.md`) outrank every slice. If a slice would break or soften one of them, stop and ask the user.
- **The direct path is off.** Every slice lands as a pull request that the user merges. Pushing and opening a pull request need the user's go-ahead each time. Should the user switch the direct path on during the stage (S20), slices marked *free* may use it from then on; slices marked *protected* never do.
- **Language.** Everything in the repository is English with American spelling. The only German files are `packages/content/packs/*/texts/de.json` and `packages/content/packs/*/names/de.json`. Terms come from `docs/GLOSSARY.md`.
- **Purity.** `packages/rules/src` never reads a clock, never uses `Math.random`, never touches network, file system or process. Time, language and content come in through `RuleContext`; the random state is part of `FarmState`.
- **Dependency direction.** `packages/content` imports no other building block. `packages/rules` imports `@pixel-chicken-farm/content` only.
- **Content is data.** A new breed, quirk, event, farm detail or challenge must not need code.
- **Test-driven.** Failing test first for everything with checkable behavior. Pure content data is covered by the validator.
- **Dependencies.** S1 installs every dependency of the stage. A slice that turns out to need another one stops and asks; new dependencies are a protected class.
- **Commands.** Use only commands that exist. `CLAUDE.md` lists them from S1 on.
- **Commits.** English, imperative, one sentence, no type prefix. Review fixes are new commits.

## Settled before planning

Settled with the user on 2026-12-15 and recorded in the design document (section 11) by the pull request that carries this plan.

| Question | Answer | Design |
|---|---|---|
| Package manager | npm workspaces | 6.1 |
| Linter and formatter | Biome | 6.1 |
| Where the limit check of packs lives | in the rules module, next to the limits; the content validator checks format, text keys and references; the validator command runs both | 5.3, 6.1 |
| Hiding "for at most three sessions" | sessions of the calendar | 5.2, 5.3 |
| The 50 % rule | holds for every weather and every session, per pack; a pleasant event has no lowering effect; the rules cap the hardship share at runtime | 2.7, 5.3 |
| Order of routine tasks | fixed, as in the table | 2.1 |
| Change of day after a missed day | at most one step down; "dreamy" protects only at an ordinary change of day | 2.3, 3.3 |
| Farm details in stage 1 | the ten named in design 4.2 plus one per challenge | 4.2, 9 |
| Days without a new hardship (asked after the feel-good review of this plan) | no hardship begins on the first farm day of a farm, on a farm day that follows a missed farm day, or on a farm day at whose start a hardship took effect through the mild default; after a missed farm day the rest lasts until two sessions are completed | 2.7, 2.8 |
| Small clarifications | the flock never shrinks; the first challenge is chosen from two; goals come from a fixed supply of goal types; a session opens when unlocked, the previous one is completed and the player is present; catching up runs in the order of time; eggs effects stop at the nest; the first event deck has a downpour | 2.1, 2.7, 2.8, 3.4, 5.2, 5.5 |

Readings that came up while planning. They follow the gentler or the literal reading, are written into the design document in the same pull request and are approved with it:

| Topic | Reading | Design |
|---|---|---|
| Name suggestions | `RuleContext` gets `language`; a name is fixed when a chicken moves in | 6.2 |
| First farm day | never counts as missed | 2.3 |
| Challenge goals | none depends on a hardship | 5.5 |
| Unanswered event on a missed farm day | a hardship lapses without effect; a pleasant event that was shown is still resolved with its mild default | 2.7 |
| Weather | starting weights sunny 35, cloudy 25, rain 15, wind 15, heat 10; rolled only for the farm day of the visit | 2.6, 2.8 |
| Story of a chicken | every event resolved while the chicken was in the flock and not hiding | 3.1 |
| `apply` | catches up first, as `advance` does; an action that does not fit returns the state unchanged | 6.2 |
| Build script | nothing is built in stage 1; the script follows with stage 3, and S1 moves the item in harness section 7 | – |

Decisions inside this plan that are not design decisions: pack files are JSON; the holiday meadow is part of `FarmState` (how the server stores it is a stage 3 question); a chicken name has 1 to 20 characters after trimming.

## File structure

```
package.json                     workspaces, scripts, dev dependencies            S1
package-lock.json                                                                 S1
.nvmrc                           26                                               S1
tsconfig.json                    one program over packages and tools, no emit     S1
biome.json                       lint, format, dependency direction               S1
vitest.config.ts                                                                  S1
.github/workflows/verify.yml     the check run                                    S3
.claude/settings.json            allow and ask rules, formatting hook             S1, S20
.claude/skills/balancing/SKILL.md                                                 S17
tools/base-pack.test.ts          the base game against both checks, and its counts S12
tools/validate-packs.ts          validator command: format check + limit check    S13
tools/purity.test.ts             the rules read no clock, no chance, no network   S5
tools/simulation/                players, runner, report, command                 S14
tools/simulation/conditions.ts   the hard conditions                              S15
tools/landing/                   landing config, landing script, landing audit    S18

packages/content/
  package.json                   @pixel-chicken-farm/content                      S1
  src/index.ts                   public interface                                 S2, S11
  src/model.ts                   types of the pack format                         S2
  src/schema.ts                  zod schemas of the pack files                    S2
  src/merge.ts                   packs -> Content                                 S11
  src/load.ts                    pack folder -> Pack (node:fs)                    S11
  src/format-check/              format, references, text keys, ICU, reachable goals  S11
  src/testing/minimal-pack.ts    the smallest valid pack, for content tests       S11
  packs/base/                    the base game                                    S12
  test-packs/too-harsh/          the deliberately too harsh test event            S13

packages/rules/
  package.json                   @pixel-chicken-farm/rules                        S1
  src/index.ts                   public interface, loss guard wiring              S2, S4
  src/types.ts                   FarmState, Action, Happening, RuleContext        S2
  src/create-farm.ts  src/advance.ts  src/apply.ts   what index.ts delegates to   S2 (stubs), S6, S7
  src/testing/                   fixture content and test builders                S2
  src/limits/                    limits, pack check, runtime enforcement          S4
  src/tuning.ts                  starting values of design section 2              S4
  src/time.ts  src/random.ts  src/run.ts                                          S5
  src/day/                       change of day, laying, weather, catching up      S6
  src/session/                   routine tasks, completion, opening               S7
  src/level/  src/flock/         levels, offers, swap, rename                     S8
  src/events/                    roll, warning, decision, effects, default        S9
  src/challenges/                                                                 S10
```

Tests sit next to the code as `*.test.ts`.

## Slices at a glance

Class: **P** = protected (approval path always), **F** = free (direct path once it is on). While the direct path is off, both land by pull request.

| Slice | Name | Class | Needs | Owns |
|---|---|---|---|---|
| S0 | This plan and the design clarifications | P | – | this file, design document, glossary |
| S1 | Scaffold and verification command | P | S0 | root configuration, both `package.json`, `.claude/settings.json`, `CLAUDE.md` "Commands", harness section 7 |
| S2 | Interfaces | F | S1 | `packages/content/src/{index,model,schema}.ts`, `packages/rules/src/{index,types}.ts`, stubs of `packages/rules/src/{create-farm,advance,apply}.ts`, `packages/rules/src/testing/` |
| S3 | Check run on GitHub | P | S1 | `.github/` |
| S4 | Feel-good limits and starting values | P | S2 | `packages/rules/src/limits/`, `packages/rules/src/tuning.ts`, loss guard wiring in `packages/rules/src/index.ts` |
| S5 | Time, random and rule runs | F | S2 | `packages/rules/src/{time,random,run}.ts`, `tools/purity.test.ts` |
| S6 | Farm creation and the farm day | F | S4, S5 | `packages/rules/src/{create-farm,advance}.ts`, `packages/rules/src/day/` |
| S7 | Sessions and routine tasks | F | S6 | `packages/rules/src/apply.ts`, `packages/rules/src/session/` |
| S8 | Levels, flock and holiday meadow | F | S7 | `packages/rules/src/level/`, `packages/rules/src/flock/` |
| S9 | Events | F | S8 | `packages/rules/src/events/` |
| S10 | Challenges | F | S9 | `packages/rules/src/challenges/` |
| S11 | Pack loader and format check | F | S2 | `packages/content/src/{merge,load}.ts`, `packages/content/src/format-check/`, `packages/content/src/testing/`, the export of `mergePacks` in `packages/content/src/index.ts`, the exports in `packages/content/package.json` |
| S12 | Base game content | F | S4, S11 | `packages/content/packs/base/`, `tools/base-pack.test.ts` |
| S13 | Validator command and the too harsh test event | P | S4, S11, S12 | `tools/validate-packs.ts`, `packages/content/test-packs/`, the `validate` script and its place in `verify` |
| S14 | Long-run simulation: runner and report | F | S10, S12 | `tools/simulation/` except the conditions, the `simulate` script |
| S15 | Long-run simulation: hard conditions | P | S14 | `tools/simulation/conditions.ts` and its test |
| S16 | Starting values confirmed or adjusted | P | S15 | design document (section 2 and 11), `packages/rules/src/tuning.ts` |
| S17 | Balancing skill | P | S14 | `.claude/skills/balancing/` |
| S18 | Protected paths, landing script, landing audit | P | S3 | `tools/landing/` |
| S19 | Trial: advancing `main` on GitHub | P | S18 | harness sections 3.6 and 7 (the record of the trial) |
| S20 | Switching on the direct path | P | S19, S0 review | `.claude/settings.json`, status lines in `CLAUDE.md` and harness 3.6, `tools/landing/landing.config.json` |
| S21 | Stage close | P | all | roadmap status, `README.md` status, `CLAUDE.md` status, harness section 7 |

### Order and parallel work

1. **S1 lands alone.** Nothing can be verified before it.
2. **S2, the interface slice, lands next and alone** among all slices that write game code. S3 may run next to it, because it owns only `.github/`.
3. After S2 three tracks run in parallel. Inside a track the slices land one after the other.
   - **Track R (rules):** S4 and S5 side by side, then S6 → S7 → S8 → S9 → S10.
   - **Track C (content):** S11 → S12.
   - **Track H (harness):** S3 → S18.
4. Then the joins, one after the other: S13, S14, S15, S16, S17, S19, S20, S21. S17 may run next to S15 and S16.

Shared files have one writer at a time (harness 4.3). In this stage: the root `package.json` and `CLAUDE.md` "Commands" are written by S1, then S13, S14 and S18 in that order; `docs/HARNESS.md` section 7 by the slice that ticks an item; the design document by S0 and S16; the glossary by the slice that introduces a term. A parallel session that needs a change in a shared file reports it instead of making it.

## Protected paths that stage 1 adds

S18 writes these into the landing configuration. Until then the classes of harness section 3.5 apply by content.

| Class | Paths |
|---|---|
| Guardrails | `README.md`; `docs/superpowers/specs/**`; `packages/rules/src/limits/**`; `packages/rules/src/index.ts` (it wires the loss guard); `tools/simulation/conditions.ts`; `tools/validate-packs.ts` |
| Harness | `CLAUDE.md`; `docs/HARNESS.md`; `.claude/**`; `.github/**`; `package.json`; `packages/*/package.json`; `package-lock.json`; `.nvmrc`; `tsconfig.json`; `biome.json`; `vitest.config.ts`; `tools/landing/**` |
| Security and data | `package.json`, `packages/*/package.json` and `package-lock.json` (dependencies; an upgrade counts until the user decides otherwise) |
| Decisions | `docs/superpowers/specs/**`; `docs/ROADMAP.md`; `packages/rules/src/tuning.ts` |
| Plans | `docs/superpowers/plans/**`, except a change that only ticks checkboxes |
| Existing tests | `**/*.test.ts`; `packages/content/src/testing/**`; `packages/rules/src/testing/**`; `packages/content/test-packs/**`; `**/__snapshots__/**` – protected against removed or changed lines once the file is on `main` |

Free by path, but reviewed by the feel-good reviewer before every landing: `packages/content/packs/**` and all rule code outside `limits/`.

## Checklist of harness section 7, stage 1

| Item | Slice |
|---|---|
| package manager and project scaffold | S1 |
| scripts for test, lint, format, type check and build | S1; the build script moves to stage 3, S1 edits the item |
| the single verification command | S1 (type check, lint, format check, unit tests), completed by S13 (validator over all packs); ticked in S13 |
| allow rules for these scripts | S1, extended by S13 and S14 |
| ask rule for adding dependencies | S1 |
| formatting hook | S1 |
| section "Commands" in `CLAUDE.md` | S1, extended by S13, S14, S18 |
| balancing skill | S17 |
| check run on GitHub | S3 |
| file with the protected paths | S18 |
| landing script with path check and test rule | S18 |
| landing audit | S18 |
| one real trial of advancing `main` | S19 |
| first feel-good review on the approval path, report shown to the user | S0: the review of this plan, its report is in the pull request |
| permission changes for the direct path | S20 |
| the user switches the direct path on | S20 |

## "Done when" of stage 1 (design section 9)

| Item | Evidence | Slice |
|---|---|---|
| all rules are covered by unit tests | the rule map below, every row with a passing test file; output of `npm run test:coverage` for `packages/rules/src` | S4 to S10, collected in S21 |
| the long-run simulation meets all conditions from section 8 | output of the conditions test in `npm run verify` and the report of `npm run simulate` | S15 |
| the validator accepts the base game and rejects a deliberately too harsh test event | output of `npm run validate` and of the test over `test-packs/too-harsh` | S13 |
| the starting values from section 2 are confirmed or adjusted with reasons | the simulation report and the design change | S16 |

### Rule map

| Design | Rule | Slice |
|---|---|---|
| 2.1 | farm day, session windows, order of sessions, order of tasks, once per day | S5, S7 |
| 2.2 | routine tasks, always completable | S7 |
| 2.3 | mood: completed session, visit, new farm day, missed farm day, events | S6, S7, S9 |
| 2.4 | laying by mood, nest size, collecting | S6, S7 |
| 2.5 | requirement, flock slots, level-up, open choice | S8 |
| 2.6 | weather | S6 |
| 2.7 | frequency, kinds, form, theme, advance warning, unanswered | S9 |
| 2.8 | absence, catching up, welcome card | S6 |
| 3.1 | chicken attributes, story | S6, S8, S9 |
| 3.2 | breeds: unlock level, special trait | S8, S9 |
| 3.3 | the six rule types of quirks | S6, S7, S9 |
| 3.4 | flock, holiday meadow, swap | S8 |
| 3.5 | rooster | S6 |
| 4.1 | initial state from the random number | S6 |
| 4.2 | a detail per level-up, empty supply | S8 |
| 5.1 | pack format | S2, S11 |
| 5.2 | the four effects | S9 |
| 5.3 | feel-good limits: definition, pack check, runtime | S4, S9, S13 |
| 5.5 | challenges | S10 |
| 6.2 | pure functions, determinism | S5, every rule slice |
| 8 | long-run simulation and its hard conditions | S14, S15 |

---

## S0: This plan and the design clarifications

**Class:** protected (plan, decisions). **Branch:** `claude/stage-1-plan-83f518`.

- [x] Settle the open questions with the user.
- [x] Record the answers in the design document (sections 2, 3, 4.2, 5, 6, 9 and 11) and add "goal type" to the glossary.
- [x] Write this plan.
- [x] Review by the feel-good reviewer, three rounds; the reports go into the pull request unedited.
- [ ] Pull request against `main`; the user merges.

**Done when** the user has merged the pull request.

---

## S1: Scaffold and verification command

**Class:** protected (harness, new dependencies). **Needs:** S0. **Lands alone.**

**Files:**
- Create: `package.json`, `package-lock.json`, `.nvmrc`, `tsconfig.json`, `biome.json`, `vitest.config.ts`
- Create: `packages/content/package.json`, `packages/content/src/index.ts`, `packages/rules/package.json`, `packages/rules/src/index.ts`
- Create: `tools/smoke.test.ts`
- Modify: `.gitignore`, `.claude/settings.json`, `CLAUDE.md` (section "Commands"), `docs/HARNESS.md` (section 7)

**Dependencies installed here, all of the stage.** Exact versions are the current stable releases on the day of the slice; the pull request lists them.

| Package | Where | For |
|---|---|---|
| `typescript`, `@types/node` | root, dev | type check |
| `vitest`, `@vitest/coverage-v8` | root, dev | tests and the coverage report |
| `@biomejs/biome` | root, dev | lint and format |
| `fast-check` | root, dev | property tests for limits and determinism |
| `zod` | `packages/content` | schemas of the pack files |
| `@formatjs/icu-messageformat-parser` | `packages/content` | the validator checks ICU messages |

**Root `package.json`:**

```json
{
  "name": "pixel-chicken-farm",
  "private": true,
  "type": "module",
  "engines": { "node": ">=26" },
  "workspaces": ["packages/*"],
  "scripts": {
    "typecheck": "tsc --noEmit",
    "lint": "biome lint .",
    "format": "biome format --write .",
    "format:check": "biome format .",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "verify": "npm run typecheck && biome ci . && npm run test"
  }
}
```

**`packages/content/package.json`** (rules is the same with its own name and `"dependencies": { "@pixel-chicken-farm/content": "*" }`):

```json
{
  "name": "@pixel-chicken-farm/content",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "exports": { ".": "./src/index.ts" }
}
```

Node 26 runs the TypeScript sources of a workspace package directly through the workspace link; this was tried before planning. No build step and no extra runner are needed.

**`tsconfig.json`:**

```json
{
  "compilerOptions": {
    "target": "ES2024",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "lib": ["ES2024"],
    "types": ["node"],
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "verbatimModuleSyntax": true,
    "erasableSyntaxOnly": true,
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": ["packages/*/src", "packages/*/simulation", "tools", "vitest.config.ts"]
}
```

**`vitest.config.ts`:**

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["packages/**/*.test.ts", "tools/**/*.test.ts"],
    coverage: { provider: "v8", include: ["packages/*/src/**"], exclude: ["**/*.test.ts", "**/testing/**"] },
  },
});
```

**`biome.json`, intended.** Check the key names against the schema of the installed version before relying on them.

- formatter on for TypeScript and JSON, line width 100, spaces;
- linter with the recommended rules;
- `files` excludes `node_modules`, `coverage` and `.claude/worktrees`;
- an override for `packages/content/**` that forbids imports of `@pixel-chicken-farm/rules` (rule `noRestrictedImports`);
- an override for `packages/rules/**` that forbids imports of everything but `@pixel-chicken-farm/content`, relative paths and, in tests, `vitest` and `fast-check`.

If `noRestrictedImports` cannot express the direction, replace it with a test `tools/architecture.test.ts` that reads the import lines of both packages and fails on a forbidden one. Either way the done criterion below must hold.

**`.claude/settings.json`:**

- allow: `Bash(npm run verify)`, `Bash(npm run typecheck)`, `Bash(npm run lint)`, `Bash(npm run lint *)`, `Bash(npm run format)`, `Bash(npm run format:check)`, `Bash(npm run test)`, `Bash(npm run test *)`, `Bash(npm run test:coverage)`, `Bash(npx vitest *)`, `Bash(npx biome *)`, `Bash(npm ci)`
- ask: `Bash(npm install *)`, `Bash(npm i *)`, `Bash(npm add *)`, `Bash(npm update *)`, `Bash(npm uninstall *)`
- hook, intended: `PostToolUse` with matcher `Edit|Write`, running Biome's formatter on the changed file and ignoring file types Biome does not know. Check the hook format against the Claude Code documentation in the slice.

**Tests:**

- `tools/smoke.test.ts`: imports `@pixel-chicken-farm/content` and `@pixel-chicken-farm/rules` and expects each to export its package name as `PACKAGE`. This proves workspace resolution in Vitest. S2 replaces the constant; the test is removed in S2 by this plan's decision, which is why S2 names it.

**Steps:**

- [x] Write `tools/smoke.test.ts`; it fails because nothing exists.
- [x] Create the files above; run `npm install` (asks the user: new dependencies).
- [x] `npm run verify` passes.
- [x] Show that the guards bite, without committing: an import of `@pixel-chicken-farm/rules` in `packages/content/src/index.ts` fails `npm run lint`; a badly formatted file fails `biome ci .`; a type error fails `npm run typecheck`.
- [x] Add the allow and ask rules and the formatting hook; show that the hook formats a file after an edit.
- [x] Write the section "Commands" in `CLAUDE.md` with exactly the scripts above.
- [x] Harness section 7: tick scaffold, scripts (with "build" moved to the stage 3 list), allow rules, ask rule, formatting hook, "Commands". Update harness 5.3 ("None for now") to name the hook.
- [ ] Commit, code review by a fresh subagent, pull request.

**Done when** `npm run verify` passes on a fresh clone after `npm ci`, each of the three guards has been shown to fail on a violation, the hook formats, and `CLAUDE.md` lists the commands.

---

## S2: Interfaces

**Class:** free. **Needs:** S1. **Lands alone, before every other slice that writes game code.**

**Files:**
- Create: `packages/content/src/model.ts`, `packages/content/src/schema.ts`, `packages/content/src/schema.test.ts`
- Create: `packages/rules/src/types.ts`, `packages/rules/src/create-farm.ts`, `packages/rules/src/advance.ts`, `packages/rules/src/apply.ts`, `packages/rules/src/testing/fixture-content.ts`, `packages/rules/src/testing/builders.ts`, `packages/rules/src/testing/fixture-content.test.ts`
- Modify: `packages/content/src/index.ts`, `packages/rules/src/index.ts`
- Delete: `tools/smoke.test.ts` (its job is done by the tests of this slice)

### Pack format

A pack is a folder:

```
<pack>/manifest.json
<pack>/breeds.json  quirks.json  events.json  details.json  challenges.json  farm-names.json
<pack>/texts/<language>.json      text key -> ICU message
<pack>/names/<language>.json      { "chickens": [...], "roosters": [...] }
```

Graphics and sound folders join with stages 5 and 6.

**`packages/content/src/model.ts`:**

```ts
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
```

**`packages/content/src/schema.ts`** holds one zod schema per pack file (`manifestSchema`, `breedsSchema`, `quirksSchema`, `eventsSchema`, `detailsSchema`, `challengesSchema`, `farmNamesSchema`, `textsSchema`, `namesSchema`). Each is declared with `satisfies z.ZodType<...>` against the model type, so schema and type cannot drift. The schemas check form only: ids are kebab-case, weights and counts are positive integers, `chance` lies in (0, 1], an event has exactly two answers. Limits are not checked here.

### Rules interface

**`packages/rules/src/types.ts`:**

```ts
import type { Content, Mood, Session, TextKey, Weather } from "@pixel-chicken-farm/content";

/** The local date on which the farm day began, "YYYY-MM-DD". */
export type FarmDay = string;

export type RuleContext = { now: Date; timeZone: string; language: string; content: Content };
export type RuleResult = { state: FarmState; happenings: Happening[] };

export const TASKS = [
  "openCoop", "feed", "collectEggs", "refillWater", "visitChicken", "callIn", "closeCoop",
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

export type Placement =
  | { to: "flock" }
  | { to: "flock"; swapOut: string }
  | { to: "meadow" };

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
  | "sessionCompleted" | "visit" | "feed" | "newDay" | "missedDay" | "event" | "movedIn";

export type IgnoredReason =
  | "sessionLocked" | "notNextTask" | "dayDone" | "unknownChicken" | "chickenHiding"
  | "noOpenEvent" | "noOpenChoice" | "noFreeSlot" | "invalidName" | "noSuchSuggestion";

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
  | { type: "actionIgnored"; reason: IgnoredReason };
```

**`packages/rules/src/index.ts`** exports the types and the three functions of design 6.2. It only delegates: `createFarm` to `create-farm.ts`, `advance` to `advance.ts`, `apply` to `apply.ts`. In this slice the three files hold the final signatures and throw `new Error("not implemented")`; S6 and S7 replace the bodies. After S4 has wired the loss guard, no later slice touches `index.ts`.

```ts
export function createFarm(seed: number, context: RuleContext): FarmState;
export function advance(state: FarmState, context: RuleContext): RuleResult;
export function apply(state: FarmState, action: Action, context: RuleContext): RuleResult;
```

**`packages/rules/src/testing/fixture-content.ts`** exports `fixtureContent: Content`, a small hand-written content that rule tests use instead of the base game: three starting breeds (one with `moodProtection` for `rain`) and one breed with `unlockLevel` 3, one quirk per rule type variant, three pleasant events and two hardships (themes `rain` and `predator`), four supply details, three challenges with one reward detail each, two languages (`en`, `de`) with five chicken names and two rooster names each. `fixture-content.test.ts` checks it against the schemas.

**`packages/rules/src/testing/builders.ts`** exports:

```ts
/** A context at a local wall-clock time, for example at("2027-03-10T07:00"). Default zone "Europe/Berlin", language "en". */
export function at(localIso: string, overrides?: Partial<RuleContext>): RuleContext;
/** A chicken with defaults, overridable field by field. */
export function aChicken(overrides?: Partial<Chicken>): Chicken;
/** A valid FarmState on farm day "2027-03-10" with three content chickens, overridable field by field. */
export function aFarm(overrides?: Partial<FarmState>): FarmState;
```

**Tests:**

- `schema.test.ts`: a minimal valid file passes for each schema; each of these is rejected with the path of the fault: an event with one answer, an event with three answers, a weight of 0, an unknown mood in a goal, an id with spaces, a `chance` of 0, a `mildDefault` of 2.
- `fixture-content.test.ts`: every part of `fixtureContent` passes its schema.
- Type check: `aFarm()` and `fixtureContent` compile against the types.

**Steps:**

- [x] Write `schema.test.ts`; it fails.
- [x] Write `model.ts` and `schema.ts`; the test passes.
- [x] Write `fixture-content.test.ts`; it fails.
- [x] Write `types.ts`, `index.ts`, the fixture and the builders; the test passes.
- [x] Remove `tools/smoke.test.ts`.
- [x] `npm run verify` passes.
- [x] Commit, code review by a fresh subagent, feel-good review of `types.ts` and `model.ts` (can the format or the state express a loss that the promises forbid?), pull request.

**Done when** `npm run verify` passes and both reviews have no open finding. After this slice a change to `model.ts`, `types.ts` or the signatures in `index.ts` is an interface change: the slice that needs it stops and reports it, and the change lands alone.

---

## S3: Check run on GitHub

**Class:** protected (harness). **Needs:** S1. **May run next to S2.**

**Files:** Create `.github/workflows/verify.yml`. Modify `docs/HARNESS.md` (section 7).

```yaml
name: verify
on:
  push:
  pull_request:
permissions:
  contents: read
concurrency:
  group: verify-${{ github.event_name }}-${{ github.ref }}
  cancel-in-progress: true
jobs:
  verify:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@<commit of the current release>
      - uses: actions/setup-node@<commit of the current release>
        with:
          node-version-file: .nvmrc
          cache: npm
      - run: npm ci
      - run: npm run verify
```

Both actions are pinned to a full commit id, looked up in the slice with `gh api`, with the release tag as a trailing comment. The job name `verify` is what the landing script and a later branch protection rule refer to; do not rename it without changing both.

**Steps:**

- [ ] Write the workflow and push the branch (go-ahead needed).
- [ ] The check run `verify` is green for the pushed commit: `gh run list --branch <branch>` and `gh pr checks`.
- [ ] Show that it can fail: push a second branch with a commit that breaks a test, see the red check run, delete nothing on `main`. The pull request quotes both runs. The throwaway branch is deleted by the user or with the user's go-ahead.
- [ ] Tick the item in harness section 7.
- [ ] Code review by a fresh subagent, pull request.

**Done when** a green and a red check run are documented in the pull request and the check appears on the pull request itself.

---

## S4: Feel-good limits and starting values

**Class:** protected (guardrails, decisions). **Needs:** S2. **May run next to S5.**

**Files:**
- Create: `packages/rules/src/limits/limits.ts`, `check-pack.ts`, `enforce.ts`, `loss-guard.ts`, `index.ts`, each with its `*.test.ts`
- Create: `packages/rules/src/tuning.ts`, `packages/rules/src/tuning.test.ts`
- Modify: `packages/rules/src/index.ts` (export `checkPackAgainstLimits` and `TUNING`, from which the validator command of S13 takes `flockSlotsMax`; wrap `advance` and `apply` in the loss guard). This is the last change to that file in the stage.

**Produces:**

```ts
// limits.ts – the one place where the limits are defined. Not exported as a mutable object, no parameter anywhere.
export const LIMITS = Object.freeze({
  maxMoodDropPerEvent: 1,
  maxHidingChickens: 1,
  maxHidingSessions: 3,
  maxEggsOutPerEvent: 3,
  minPleasantShare: 0.5,
} as const);

// check-pack.ts
export type LimitViolation = { where: string; limit: keyof typeof LIMITS | "pleasantHasNoLoweringEffect"; message: string };
export function checkPackAgainstLimits(pack: Pack): LimitViolation[];

// enforce.ts – event code can apply only what went through these functions.
declare const withinLimits: unique symbol;
export type WithinLimits<T> = T & { readonly [withinLimits]: true };
export function clampEffects(kind: EventDef["kind"], effects: Effect[]): WithinLimits<Effect[]>;
export function capHardshipShare(deck: { event: EventDef; weight: number }[]): WithinLimits<{ event: EventDef | null; weight: number }[]>;

// loss-guard.ts
export function assertNothingLost(before: FarmState, after: FarmState): void;

// tuning.ts – the starting values of design section 2, nothing else.
export const TUNING = {
  dayStartsAtHour: 5,
  sessionUnlockHours: { morning: 5, midday: 11, evening: 17 },
  eggChance: { grumpy: 0.5, cheerfulSecond: 0.2, blissfulSecond: 0.4 },
  nestEggsPerChicken: 6,
  levelBase: 12, levelStep: 10, levelCap: 200,
  flockSlotsBase: 3, flockSlotsMax: 12,
  eventChancePerSession: 1 / 3,
  weatherWeights: { sunny: 35, cloudy: 25, rain: 15, wind: 15, heat: 10 },
  welcomeCardAfterMissedDays: 3,
  storyLength: 30,
  startingDetails: { min: 3, max: 5 },
} as const;
```

What the functions do:

- `checkPackAgainstLimits` reports: an answer whose effects could lower one chicken by more than one step (two mood-down effects in one answer count); an answer with more than one hiding effect; a hiding effect with more than 3 sessions; an answer that takes more than 3 eggs in total; a pleasant event with any answer that lowers a mood, takes eggs or hides a chicken; and, for every weather and every session, a pack whose eligible hardships weigh more than its eligible pleasant events. The message names the event and, for the share, the weather and session.
- `clampEffects` drops or shortens whatever exceeds a limit: at most one mood-down effect (if "all" and "one" are both present, the gentler "one" stays), at most one hiding effect with at most 3 sessions, eggs out summed to at most 3; for a pleasant event every lowering effect is dropped.
- `capHardshipShare` scales the hardship weights down until they do not exceed the pleasant weights; with no pleasant event in the draw, half of the weight becomes "no event" (`event: null`).
- `assertNothingLost` throws when a chicken id of flock or meadow is gone, the level or `eggsCollected` is lower, a detail, a badge or an unlocked breed is gone, the progress of the active challenge is lower while the challenge is the same, or the active challenge is gone or replaced without its id being in `badges`. `advance` and `apply` run it before they return. An error means nothing is stored (design section 7).

**Tests:**

- `limits.test.ts`: the five values equal the numbers of design 5.3; `LIMITS` is frozen, and an assignment to one of its values throws.
- `check-pack.test.ts`, each on a copy of the fixture content with a manifest added, so that it is a `Pack`: unchanged fixture → no violation; eggs out 4 → `maxEggsOutPerEvent`; eggs out 2 and eggs out 2 in one answer → violation; hiding 4 sessions → `maxHidingSessions`; two hiding effects → `maxHidingChickens`; mood down "all" plus mood down "one" → `maxMoodDropPerEvent`; a pleasant event with eggs out 1 → `pleasantHasNoLoweringEffect`; a hardship for rain with weight above the pleasant weight on rain mornings → `minPleasantShare`, message names "rain" and "morning"; exactly equal weights → no violation; a pack with hardships only → violation.
- `enforce.test.ts`: `clampEffects("hardship", [eggs out 9])` → eggs out 3; hiding 10 → hiding 3; two hidings → one; mood down twice → once; mood down "all" plus mood down "one" → "one" only; `clampEffects("pleasant", [mood down, eggs in 2])` → eggs in 2 only; raising effects pass unchanged. Property with fast-check: for arbitrary effect lists, an event built from the clamped answers passes `checkPackAgainstLimits`. `capHardshipShare`: hardship weight 9 against pleasant 3 → hardships sum to 3; hardships only, weight 4 → hardship 2 and "no event" 2; pleasant only → unchanged.
- `loss-guard.test.ts`: throws for a removed flock chicken, a removed meadow chicken, a lower level, lower `eggsCollected`, a removed detail, a removed badge, a removed unlocked breed, lower progress of the same active challenge, an active challenge that disappears without its badge; passes when a completed challenge, now in `badges`, gives way to a new one with progress 0, when a chicken moves between flock and meadow and when everything grows.
- `tuning.test.ts`: every value equals the number in design section 2.

**Steps:** for each of the five files: failing test, implementation, passing test, commit. Then wire the guard, `npm run verify`, code review by a fresh subagent, feel-good review of `limits/` and `tuning.ts`, pull request.

**Done when** `npm run verify` passes, the feel-good review has no open finding, and the review confirms that no limit can be passed in, overridden or switched off.

---

## S5: Time, random and rule runs

**Class:** free. **Needs:** S2. **May run next to S4.**

**Files:** Create `packages/rules/src/time.ts`, `random.ts`, `run.ts`, each with its `*.test.ts`, and `tools/purity.test.ts`. The purity test lives in `tools/` because it reads files, and nothing in the rules package, tests included, may import `node:fs`.

**Produces:**

```ts
// time.ts – wall-clock time comes from Intl.DateTimeFormat with the time zone of the context.
export function farmDayOf(now: Date, timeZone: string): FarmDay;
/** How many sessions of the farm day containing now are unlocked: 1, 2 or 3. */
export function unlockedSlots(now: Date, timeZone: string): 1 | 2 | 3;
export function nextFarmDay(day: FarmDay): FarmDay;
export function daysBetween(from: FarmDay, to: FarmDay): number;
export function weekdayOf(day: FarmDay): 0 | 1 | 2 | 3 | 4 | 5 | 6;

// random.ts – mulberry32; the whole state is one unsigned 32-bit number.
export type Dice = {
  float(): number;                       // [0, 1)
  int(exclusiveMax: number): number;
  chance(probability: number): boolean;
  pick<T>(items: readonly T[]): T;
  weighted<T>(items: readonly { value: T; weight: number }[]): T;
  state(): number;
};
export function createDice(state: number): Dice;

// run.ts – one rule execution on a copy of the state.
export type Run = { state: FarmState; ctx: RuleContext; dice: Dice; happenings: Happening[] };
export function runRule(state: FarmState, ctx: RuleContext, body: (run: Run) => void): RuleResult;
```

`runRule` copies the state with `structuredClone`, creates the dice from `state.rng`, runs the body, writes the dice state back and returns state and happenings.

**Tests:**

- `time.test.ts`, zone `Europe/Berlin` unless stated: 04:59 on March 10 → farm day `2027-03-09`; 05:00 → `2027-03-10`; `unlockedSlots` at 05:00 → 1, 10:59 → 1, 11:00 → 2, 16:59 → 2, 17:00 → 3, 02:00 the next calendar day → 3; the two days of the clock change in 2027 (March 28, October 31) each give one farm day with three slots; the same instant gives different farm days for `Europe/Berlin` and `America/Los_Angeles`; `nextFarmDay("2027-12-31")` → `2028-01-01`, `nextFarmDay("2028-02-28")` → `2028-02-29`; `daysBetween("2027-02-27", "2027-03-02")` → 3; `weekdayOf("2027-03-13")` → 6.
- `random.test.ts`: the same state gives the same sequence; the state survives `JSON.stringify`; `float` stays in [0, 1) over 10,000 draws; `int(6)` hits every value and only those; `weighted` never returns an item of weight 0 and returns a 3:1 pair in that ratio within 3 percentage points over 20,000 draws; `chance(0)` is never true, `chance(1)` always.
- `run.test.ts`: a deeply frozen input state is not touched; the returned `rng` differs after a draw and is equal after none; happenings keep their order.
- `tools/purity.test.ts`: reads every non-test file under `packages/rules/src` and fails on `Math.random`, `Date.now`, `new Date()` without an argument, `performance.`, `process.`, `fetch(`, `setTimeout`, and on an import from `node:`.

**Steps:** failing test, implementation, passing test and commit per file; `npm run verify`; code review by a fresh subagent; pull request.

**Done when** `npm run verify` passes.

---

## S6: Farm creation and the farm day

**Class:** free. **Needs:** S4, S5.

**Files:** Create `packages/rules/src/day/catch-up.ts`, `day/change-of-day.ts`, `day/laying.ts`, `day/weather.ts`, with tests. Replace the stub bodies in `packages/rules/src/create-farm.ts` and `packages/rules/src/advance.ts`.

**Behavior:**

- `createFarm` draws farm name keys, a rooster, three chickens of breeds with `unlockLevel` 1 in mood "content" with distinct names from `content.names[language]`, three to five distinct supply details and two challenge suggestions. It then catches up for the current farm day, so the nest already holds the eggs of the unlocked sessions.
- `advance` walks from `state.farmDay` to the farm day of `now`, day by day: change of day, then for each unlocked slot the hiding countdown and the laying. Weather is rolled only for the last day. If the farm day of `now` is not after `state.farmDay`, only new slots of the same day are processed; a clock that went back changes nothing.
- Change of day after a played day: "blissful" → "cheerful" unless the quirk protects against `dayChange`; "grumpy" → "okay". After a missed day: one step down, never below "okay"; "grumpy" → "okay". A hiding chicken keeps its mood in both cases. Sessions, `dayPlayed` and `slotsLaid` are reset. `hardshipRest` is set for the new farm day: true after a missed farm day and when a hardship took effect through the mild default at this change of day, false otherwise. `createFarm` sets it to true for the first farm day. After a missed farm day `returnSessionsLeft` is set to 2; a change of day after a played day leaves it as it is. `createFarm` sets it to 0 and sets `dayPlayed` to true, because the farm day of the creation never counts as missed.
- Laying per slot and chicken that is not hiding: by mood as in design 2.4, changed by an `eggChance` quirk for that session; a `foundEgg` quirk adds one egg in its session with its chance; nothing is laid beyond 6 eggs per flock chicken.
- Hiding countdown at each slot: the hiding chicken lays nothing, `slotsLeft` drops by one, at 0 it is back.
- Three or more missed days produce `welcomeBack`.
- At the end of a farm day, open events are resolved or lapse. This slice calls `closeEventsOfDay(run)`; until S9 it is an empty function in `day/`, and S9 replaces the call target.

**Tests** (fixture content; `at(...)` for time):

- `create-farm.test.ts`: three chickens, all "content", breeds only with `unlockLevel` 1, three distinct names from the English list and, with `language: "de"`, from the German one; a rooster with a name from the rooster list; 3 to 5 distinct details, none with source "challenge"; level 1, `eggsCollected` 0; `hardshipRest` true and `returnSessionsLeft` 0; `dayPlayed` true, and a farm created at 23:00 without a task keeps every chicken "content" on the next farm day; two distinct challenge suggestions, none active; created at 20:00 → `slotsLaid` 3 and at least 3 eggs in the nest; created at 06:00 → `slotsLaid` 1; the same seed and context give deeply equal states; 50 seeds give at least 10 different farm names.
- `laying.test.ts`: mood "okay" and "content" lay exactly one egg per slot; "grumpy" lays 0 or 1, and over 2,000 slots between 45 % and 55 %; "cheerful" a second egg in 17 % to 23 %; "blissful" in 37 % to 43 %; an `eggChance` quirk with "never" in the morning lays no second egg there over 500 slots and with "double" in the evening lies between 37 % and 43 % at "cheerful"; a `foundEgg` quirk at midday adds an egg in 8 % to 12 % of 5,000 slots and never in the morning; the egg color is the breed's; `eggsLaid` of the chicken counts up; with 3 chickens the nest never exceeds 18; a full nest lays nothing and produces no error.
- `change-of-day.test.ts`: after a played day [grumpy, okay, content, cheerful, blissful] become [okay, okay, content, cheerful, cheerful]; a "dreamy" chicken stays "blissful"; after a missed day they become [okay, okay, okay, content, cheerful]; a "dreamy" chicken drops to "cheerful"; a hiding "cheerful" chicken stays "cheerful" in both cases; every change produces `moodChanged` with cause "newDay" or "missedDay"; `hardshipRest` is true after a missed day and false after a played day without an open hardship; `returnSessionsLeft` is 2 after a missed day, also when it was 1 before, and unchanged after a played day.
- `catch-up.test.ts`: 07:00 then 12:00 on the same day lays one more slot; 12:00 twice lays nothing the second time and returns an equal state; seven missed days leave every chicken "okay", fill the nest to its limit, produce one `welcomeBack` and one `dayStarted` with `missedDays` 7; two missed days produce no `welcomeBack`; a chicken hiding with `slotsLeft` 2 is back after two slots with its old mood and laid nothing meanwhile; weather is one of the five and, over 3,000 seeds, sunny lies between 32 % and 38 %; a second `advance` on the same day keeps the weather; a context one day earlier than `state.farmDay` returns the state unchanged.
- Property (fast-check), in `catch-up.test.ts`: for any farm from `createFarm` and any increasing list of up to 20 instants within 60 days, `advance` never lowers a mood below "okay", never changes `eggsCollected`, level, details or the set of chicken ids, and two runs from the same input are deeply equal.

**Steps:** per test file: failing test, implementation, passing test, commit. Then `npm run verify`, code review by a fresh subagent, feel-good review of the slice's rule files, pull request.

**Done when** `npm run verify` passes and the feel-good review has no open finding.

---

## S7: Sessions and routine tasks

**Class:** free. **Needs:** S6.

**Files:** Create `packages/rules/src/session/current.ts`, `session/tasks.ts`, `session/complete.ts`, `session/open.ts`, with tests. Replace the stub body in `packages/rules/src/apply.ts` with the dispatch over `Action["type"]`; an action type whose slice has not landed yet returns the state unchanged.

**Behavior:**

- The current session is the first not completed one of the farm day. It is playable when its slot is unlocked. It is opened when it is playable and the player is present, that is in every `advance` and `apply`; opening produces `sessionOpened` and calls `rollSessionEvent(run, session)`, an empty function in `session/` until S9.
- A routine task is accepted only if it is the next one of the current, playable session. Everything else returns the state unchanged with `actionIgnored`.
- The first task of a day sets `dayPlayed`.
- "feed" raises a chicken with a `moodBonus` quirk on "feed" by one step, at most to "cheerful".
- "visitChicken" raises the chicken by one step up to "blissful", by two with a `moodBonus` quirk on "visit". A hiding or unknown chicken is ignored and the task stays open.
- "collectEggs" moves the whole nest to `eggsCollected` and `eggsTowardNextLevel`, also when the nest is empty, and calls `afterEggsCollected(run)`, empty until S8.
- A session is completed when its three tasks are done and its event, if it is a decision, is answered. Completion raises every flock chicken that is not hiding by one step, at most to "cheerful", lowers `returnSessionsLeft` by one if it is above 0, and opens the next session if it is unlocked.

**Tests:**

- `tasks.test.ts`: at 07:00 the three morning tasks in order are accepted and produce `taskDone` each; "feed" before "openCoop" → `actionIgnored` "notNextTask", state deeply equal; "refillWater" at 07:00 after a completed morning → "sessionLocked"; at 20:00 morning, midday and evening can be played one after the other; after the evening session any task → "dayDone"; a completed session cannot be played again on the same farm day; the first task sets `dayPlayed`; "collectEggs" with 5 eggs in the nest → nest empty, `eggsCollected` +5, `eggsCollected` happening with count 5; with an empty nest the task is done with count 0.
- `visit-and-feed.test.ts`: a visit raises "content" to "cheerful" and "cheerful" to "blissful"; "blissful" stays; a chicken with the visit bonus goes from "okay" to "cheerful" and from "cheerful" to "blissful"; a visit to a hiding chicken → "chickenHiding" and the task stays open; an unknown id → "unknownChicken"; with one chicken hiding another one can always be visited; "feed" raises a chicken with the feed bonus from "content" to "cheerful" and leaves "cheerful" and all other chickens alone.
- `complete.test.ts`: completing a session turns [grumpy, okay, content, cheerful, blissful] into [okay, content, cheerful, cheerful, blissful]; a hiding chicken keeps its mood; a session with an unanswered decision is not completed after three tasks and is completed by the answer (event injected into the state); a session with a warning is completed after three tasks; a completed session lowers `returnSessionsLeft` from 2 to 1 and from 1 to 0 and leaves 0 alone; after the morning session at 12:00 the midday session is opened in the same `apply`; at 07:00 it is opened by the first `advance` after 11:00.
- Two completed sessions bring a flock of "okay" chickens to "cheerful" (design 2.8).

**Steps:** per test file: failing test, implementation, passing test, commit. Then `npm run verify`, code review, feel-good review, pull request.

**Done when** `npm run verify` passes and the feel-good review has no open finding.

---

## S8: Levels, flock and holiday meadow

**Class:** free. **Needs:** S7.

**Files:** Create `packages/rules/src/level/requirement.ts`, `level/level-up.ts`, `level/offers.ts`, `packages/rules/src/flock/choose.ts`, `flock/swap.ts`, `flock/rename.ts`, with tests. Fill `afterEggsCollected`.

**Behavior:**

- `eggsForNextLevel(level)` = `min(12 + 10 · (level − 1), 200)`; `flockSlots(level)` = `min(3 + ⌊level / 2⌋, 12)`.
- When the level bar is full the level rises, `levelUp` is reported and `pendingLevelUps` grows. Several level-ups at once are queued.
- If `pendingLevelUps` is above 0 and no choice is open, three offers are rolled: breeds from `unlockedBreeds`, different from each other when at least three are unlocked; three different quirks; three name suggestions from the name list of the language, different from each other and from the names in the flock.
- "chooseChicken" takes an offer. With a free slot the chicken joins the flock in mood "content". Without one, the placement must be `meadow` or name a flock chicken to swap out; a hiding chicken cannot be swapped out. Then, in the order of design 2.5: one unused supply detail appears if any is left, and every breed whose `unlockLevel` is at most the level just reached and that is not unlocked yet joins `unlockedBreeds`. So a breed that a later pack brings reaches a farm that has long passed its level. Level-ups are worked through oldest first; a queue entry remembers its level. An open choice never expires and blocks nothing.
- "swapChickens" exchanges a flock chicken for a meadow chicken or moves a meadow chicken to a free slot. The incoming chicken is "okay"; the outgoing one keeps name, story and egg count. A hiding chicken cannot be swapped. There is no action that moves a chicken out without a replacement.
- "renameChicken" works for flock and meadow at any time. A name is trimmed and has 1 to 20 characters.

`pendingLevelUps: number` cannot remember levels. The queue therefore derives the level of the oldest open level-up as `level − pendingLevelUps + 1`; no interface change is needed.

**Tests:**

- `requirement.test.ts`: `eggsForNextLevel` for 1, 2, 3, 19, 20, 50 → 12, 22, 32, 192, 200, 200; `flockSlots` for 1, 2, 3, 4, 17, 18, 40 → 3, 4, 4, 5, 11, 12, 12.
- `level-up.test.ts`: 12 collected eggs at level 1 → level 2, `eggsTowardNextLevel` 0, `levelUp` with `flockSlots` 4, a choice with three offers; 11 eggs → nothing; 40 eggs at level 1 → level 3 with 6 eggs toward the next, `pendingLevelUps` 2, one open choice; after the first choice the second one opens.
- `offers.test.ts`: three offers with three different quirks; with three unlocked breeds three different breeds; with eight unlocked breeds three different ones; names differ from each other and from the flock; a breed that is not unlocked is never offered over 500 seeds.
- `choose.test.ts`: with a free slot the chicken joins the flock "content" with the offered name, or with a given name; a given name of 21 characters or of spaces only → "invalidName" and the choice stays open; with a full flock `{ to: "flock" }` → "noFreeSlot"; `{ to: "meadow" }` puts the new chicken on the meadow without a mood; `swapOut` moves the named chicken to the meadow and the new one into the flock; `swapOut` of a hiding chicken → "chickenHiding"; after the choice a supply detail appears that the farm did not have; with an exhausted supply no detail appears and the chicken still moves in; the choice for level 3 unlocks the fixture breed with `unlockLevel` 3, and it is offered afterwards; a farm at level 20 whose content gains a breed with `unlockLevel` 5 unlocks it with the choice of its next level-up, reports `breedUnlocked` once and is offered it afterwards; without an open choice → "noOpenChoice"; routine tasks work while a choice is open; an open choice survives a change of day.
- `swap.test.ts`: exchange → the incoming chicken is "okay", the outgoing one has no mood and keeps story and `eggsLaid`; a meadow chicken moves to a free slot; no free slot and no `flockChickenId` → "noFreeSlot"; a hiding flock chicken → "chickenHiding"; unknown ids → "unknownChicken".
- `rename.test.ts`: flock and meadow chickens can be renamed; the name is trimmed; empty and 21 characters → "invalidName".
- Property in `swap.test.ts`: over arbitrary sequences of valid and invalid actions the flock size never decreases and the set of chicken ids never loses a member.

**Steps:** per test file: failing test, implementation, passing test, commit. Then `npm run verify`, code review, feel-good review, pull request.

**Done when** `npm run verify` passes and the feel-good review has no open finding.

---

## S9: Events

**Class:** free. **Needs:** S8. The limits it relies on are protected and come from S4; this slice calls them and never re-implements them.

**Files:** Create `packages/rules/src/events/deck.ts`, `events/roll.ts`, `events/answer.ts`, `events/effects.ts`, `events/close-day.ts`, `events/story.ts`, with tests. Fill `rollSessionEvent` and `closeEventsOfDay`.

**Behavior:**

- At the opening of a session: if `pendingHardship` is set, its decision is this session's event and nothing is rolled. Otherwise an event occurs with a chance of one third.
- The draw: events of the content whose weather and session conditions fit; hardships only in the morning and at midday and only if `hardshipRest` is false and `returnSessionsLeft` is 0; the deck goes through `capHardshipShare`. A drawn pleasant event appears as a decision. A drawn hardship appears as a warning and sets `pendingHardship` and `hardshipRest`.
- "answerEvent" needs an unanswered decision in the current session. The effects of an answer always go through `clampEffects` before they are applied, whether the player chose the answer or the mild default took effect:
  - mood "one": one random flock chicken that is not hiding; "all": every one. Down by one step, not for a chicken whose breed protects against the theme of the event, not for a quirk protecting against `weatherThemes` when the theme is rain, heat or wind, and "okay" stays "okay" for a quirk protecting against `grumpy`. Up by one step, at most "blissful".
  - eggs in: as many as the nest has room for, colored like the eggs of random flock chickens; eggs out: as many as the nest holds, never from `eggsCollected`.
  - hiding: one random flock chicken without `hidingProtection`, only if no chicken is hiding; `slotsLeft` is the number of sessions.
  - moment: a happening only.
- Every flock chicken that is not hiding gets a story entry; the story keeps the last 30.
- At the change of day (`closeEventsOfDay`), before the mood rule: on a played day an unanswered decision and a pending hardship whose decision session was never opened are resolved with the mild default. On a missed day a hardship lapses with `eventLapsed`, and a pleasant event that was shown is still resolved with its mild default. The order is fixed: events first, then the mood rule of the change of day. A hardship resolved by default here makes the new farm day a day of rest (`hardshipRest` true).

**Tests:**

- `roll.test.ts`: over 3,000 seeds an event appears at an opening in 30 % to 37 %; never two in one session; every drawn event fits weather and session; an `advance` that arrives after five missed days produces no `eventAppeared` and no `sessionOpened` for any of the earlier farm days, and at most one `eventAppeared`, for the session it opens on the day of the visit; a session of an earlier farm day that was never opened is never opened afterwards, so no advance warning can exist that the player has not seen; a hardship drawn in the morning is a warning there and a decision at midday, and no further event is rolled at midday; a hardship drawn at midday is decided in the evening; over 3,000 seeds no warning appears in the evening and no farm day has two hardships; on a day with a hardship later draws are pleasant only; over 3,000 seeds no hardship warning appears on the first farm day of a farm, none on a farm day after a missed one, and none on a farm day at whose start a hardship was resolved by default, while pleasant events still appear on all three; after a missed farm day on which the player then does a single task and leaves, no hardship warning appears on the following farm days until two sessions have been completed, and one can appear afterwards.
- `effects.test.ts`: mood up "all" raises every flock chicken by one, "blissful" stays; mood down "one" lowers exactly one chicken by one step and can make "okay" "grumpy"; a rain hardship does not lower the breed protected against rain; a quirk protecting against `weatherThemes` is not lowered by rain, heat and wind and is lowered by a predator event; a quirk protecting against `grumpy` stays "okay"; eggs in 2 with one free place adds one; eggs out 3 with two eggs in the nest removes two and `eggsCollected` is unchanged; hiding picks a chicken without `hidingProtection`; with only protected chickens nobody hides; while one chicken hides a second hiding effect does nothing; a moment produces a `moment` happening and changes no state.
- `answer.test.ts`: answer 0 and answer 1 apply their own effects; without an open decision → "noOpenEvent"; answering twice → "noOpenEvent"; a warning cannot be answered; the answer completes a session whose tasks are done.
- `close-day.test.ts`: played day, unanswered decision → `eventResolved` with `byDefault` true and the effects of the mild default; played day, warned hardship, midday never opened → resolved by default; missed day with a shown warning → `eventLapsed`, no effect, and no chicken loses more than one step in that change of day; missed day with a shown, unanswered pleasant event → resolved by default; played day, a "blissful" chicken and a default that lowers it → it ends the change of day at "cheerful", one step down and not two; played day, an "okay" chicken lowered by a default → "okay" after the change of day.
- `story.test.ts`: after an event every flock chicken that is not hiding has the entry and the hiding one has not; the 31st entry drops the oldest.
- `limits-at-runtime.test.ts`, with a hostile content that never saw the validator: an answer with eggs out 9 removes 3, both when chosen and when it takes effect as the mild default at the change of day; hiding for 10 sessions hides for 3; mood down three times lowers one step; a pleasant event with eggs out removes nothing; a deck of hardships only produces a hardship in at most 19 % of 3,000 openings. Property: for arbitrary generated events and arbitrary action sequences over 30 days, no single `eventResolved` is followed by more than one step of lowering per chicken, more than 3 removed eggs or a second hiding chicken, and `assertNothingLost` never throws.

**Steps:** per test file: failing test, implementation, passing test, commit. Then `npm run verify`, code review, feel-good review of the slice with the question "is there an answer a player can get wrong?", pull request.

**Done when** `npm run verify` passes and the feel-good review has no open finding.

---

## S10: Challenges

**Class:** free. **Needs:** S9.

**Files:** Create `packages/rules/src/challenges/choose.ts`, `challenges/progress.ts`, `challenges/complete.ts`, with tests. `run.ts` gets one line: after the body, `updateChallenge(run)` reads the happenings of this run.

**Behavior:**

- "chooseChallenge" activates one of the suggestions with progress 0. Without an active challenge nothing counts.
- Progress comes from the happenings of a run: `eggsCollected` (count), `eventResolved` (all, by event id, or pleasant only; default answers included), `sessionCompleted` (optionally of one session), `chickenVisited`; `moodAtOnce` and `breedsInFlock` take the highest number seen at the end of a run. Progress never decreases.
- At the goal: the badge joins `badges`, the reward detail joins `details`, and up to two new suggestions are drawn from the challenges that are neither completed nor active. With none left the list stays empty until new content arrives.

**Tests:**

- `choose.test.ts`: suggestion 0 and 1 activate the right challenge; suggestion 1 with a single suggestion → "noSuchSuggestion"; choosing while one is active → "noSuchSuggestion"; sessions can be played with no active challenge.
- `progress.test.ts`, one case per goal type: collecting 5 and then 7 eggs gives progress 12; eggs collected before the choice do not count; an event resolved by default counts; without `eventId` and `kind` every resolved event counts, hardships included; `eventId` counts only that event and `kind: "pleasant"` only pleasant ones; `sessionCompleted` with `session: "morning"` ignores the midday session; three visits count 3; `moodAtOnce` with `atLeast: "cheerful"` is 4 while four chickens are at least "cheerful" and stays 4 after a mood drops; `breedsInFlock` counts distinct breeds in the flock and stays at its highest value after a swap.
- `complete.test.ts`: reaching the count produces `challengeCompleted`, the badge, `detailAppeared` with cause "challenge" and `challengeSuggested`; a completed challenge is never suggested again; with one challenge left one suggestion; with none left an empty list and no error; progress beyond the count does not complete twice.
- Property: over arbitrary action sequences `progress` and `badges` never decrease.

**Steps:** per test file: failing test, implementation, passing test, commit. Then `npm run verify`, code review, feel-good review (no deadline, no streak, no loss of progress), pull request.

**Done when** `npm run verify` passes and the feel-good review has no open finding.

---

## S11: Pack loader and format check

**Class:** free. **Needs:** S2. **Track C, parallel to track R.**

**Files:** Create `packages/content/src/merge.ts`, `load.ts`, `format-check/index.ts`, `format-check/finding.ts`, `format-check/format.ts`, `format-check/references.ts`, `format-check/texts.ts`, `format-check/rules-of-form.ts`, `format-check/reachable-goals.ts`, with tests, and `packages/content/src/testing/minimal-pack.ts`. The invalid packs of the tests are written inline as overrides of the minimal pack. Modify `packages/content/package.json`: add the exports `./node` (loader) and `./format-check`. Modify `packages/content/src/index.ts`: export `mergePacks`, which the simulation of S14 and later the server need; it touches no file system. The word "validator" is kept for the combination of this check and the limit check (S13).

**Produces:**

```ts
// merge.ts
/** Packs whose activatesOn is not after today, merged in the order given. */
export function mergePacks(packs: Pack[], today: string): Content;

// format-check/finding.ts
export type Finding = { pack: string; file: string; where: string; message: string };

// load.ts (entry "@pixel-chicken-farm/content/node")
export type LoadResult = { pack: Pack | null; findings: Finding[] };
export function loadPack(directory: string): LoadResult;

// format-check/index.ts (entry "@pixel-chicken-farm/content/format-check")
/**
 * Format, references and texts of every pack on its own and of all of them together. It does not check the feel-good limits; only the validator command of S13 does both.
 * flockSlotsMax is a starting value of the rules module, which content must not import. It has no default, so no caller can forget it.
 */
export function checkPackFormat(packs: Pack[], flockSlotsMax: number): Finding[];
```

**`packages/content/src/testing/minimal-pack.ts`** exports the pack that the tests of this slice start from. The fixture content of S2 cannot serve here: it lives in the rules package, which content must not import, it is a merged `Content` without a manifest of its own, and it has fewer names than the format check asks for.

```ts
/** The smallest pack without a finding from checkPackFormat, overridable part by part. Every call returns fresh objects. */
export function minimalPack(overrides?: Partial<Pack>): Pack;
```

It has a manifest (id `minimal`, version `1.0.0`, `activatesOn` `2027-01-01`), three breeds with `unlockLevel` 1, one quirk, one pleasant event, one hardship with the sessions "morning" and "midday", one supply detail, one challenge with its reward detail, one first and one second farm name word, and the languages `en` and `de` with 20 chicken names and 3 rooster names each. Texts and names are placeholders, the German ones marked "[de]", as in the fixture of S2. A test with two packs gives the second one its own ids, or empty lists for the parts it does not need, because ids are unique across packs.

**What the format check covers:**

- Format: every file against its schema; a missing or unreadable file is a finding, not an exception.
- Ids: unique per kind within a pack and across packs.
- References: `rewardDetailId` names a detail with source "challenge", and every such detail belongs to exactly one challenge; `eventId` in a goal names a pleasant event, so that no challenge waits for a hardship, which a player who never plays two days in a row does not meet; a hardship has a theme and a `warningKey` and names only "morning" and "midday" as sessions; a pleasant event has neither theme nor `warningKey`.
- Reachable goals: exactly one challenge is active at a time and it cannot be put aside, so a goal that can never be met would block the challenges for good. Each goal is measured against the packs that are active when its own pack becomes active, that is every pack whose `activatesOn` is not later:
  - `moodAtOnce`: `count` is at most `flockSlotsMax`.
  - `breedsInFlock`: `count` is at most `flockSlotsMax` and at most the number of breeds in these packs.
  - `eventsExperienced` with an `eventId`: the event is in one of these packs.

  The other goals add up over time and need no bound.
- Texts: every text key used in the content exists in every language of the pack; all languages have the same keys; every message parses as ICU; the placeholders of a key are the same in all languages; every language has a name list with at least 20 chicken names and 3 rooster names.
- Form of rules (design 3.3, "neutral or positive"): an `eggChance` quirk has at least as many "double" as "never" sessions.
- Across all packs: at least three breeds with `unlockLevel` 1.

Design 5.3 also asks for referenced graphics and sounds. The format has neither yet; the checks arrive with stages 5 and 6.

**Tests:** one case per check above, each with the smallest pack that violates it and the expected `where`; for the reachable goals with `flockSlotsMax` 12 also the edges: `moodAtOnce` with 12 → no finding, with 13 → a finding; `breedsInFlock` with as many as there are breeds → no finding, with one more → a finding; `breedsInFlock` with 13 and 13 breeds → a finding; a goal that needs a breed or an event of a pack with a later `activatesOn` → a finding, of a pack with the same date → no finding; `minimalPack()` has no finding from `checkPackFormat`; written to a temporary folder it loads, equals the original and has no finding; `mergePacks` leaves out a pack with a later `activatesOn`, includes it on the day itself, and keeps the order.

**Steps:** per file: failing test, implementation, passing test, commit. Then `npm run verify`, code review, pull request.

**Done when** `npm run verify` passes.

---

## S12: Base game content

**Class:** free; pure content data, covered by the validator. **Needs:** S4 and S11, so that the limit check runs on the pack before it lands.

**Files:** Create everything under `packages/content/packs/base/`, and `tools/base-pack.test.ts` (loads the folder, expects no finding from `checkPackFormat` with `TUNING.flockSlotsMax` and from `checkPackAgainstLimits`, and the counts below). The test lives in `tools/` because it needs both building blocks, and content must not import the rules.

**Content:**

- **Manifest:** id `base`, version `1.0.0`, `activatesOn` `2026-01-01`.
- **Breeds:** the 8 of design 3.2 with their unlock levels and egg colors. Sussex, Leghorn, Orpington and Brahma protect against rain, heat, wind and predator; the other four are cosmetic.
- **Quirks:** the 10 of design 3.3.

  | Quirk | Rule |
  |---|---|
  | sleepy | `eggChance`: morning "never", evening "double" |
  | early-bird | `eggChance`: morning "double", evening "never" |
  | brave | `hidingProtection` |
  | greedy | `moodBonus` on "feed" |
  | cuddly | `moodBonus` on "visit" |
  | laid-back | `moodProtection` against `weatherThemes` |
  | happy-go-lucky | `moodProtection` against `grumpy` |
  | curious | `cosmetic` |
  | dreamy | `moodProtection` against `dayChange` |
  | adventurous | `foundEgg` at midday, chance 0.1 |

- **Event deck:** 9 pleasant events and 5 hardships. The first answer is the mild default everywhere. Weights are starting values.

  | Event | Kind | Weather | Sessions | Weight | Answer 1 (mild default) | Answer 2 |
  |---|---|---|---|---|---|---|
  | rainbow | pleasant | rain | any | 6 | mood up, all | mood up, one; eggs in 1 |
  | butterflies | pleasant | sunny, cloudy | morning, midday | 6 | moment; mood up, one | moment; eggs in 1 |
  | traveling-circus | pleasant | any | midday, evening | 5 | mood up, all | mood up, one; eggs in 2 |
  | hot-air-balloon | pleasant | sunny, cloudy, wind | any | 4 | moment; mood up, one | moment; eggs in 1 |
  | wildflowers | pleasant | any | morning, midday | 6 | eggs in 2 | mood up, one; eggs in 1 |
  | wandering-musician | pleasant | any | midday, evening | 5 | mood up, all | eggs in 2 |
  | cool-breeze | pleasant | heat | any | 6 | mood up, all | mood up, one; eggs in 1 |
  | kite | pleasant | wind | any | 5 | moment; mood up, one | moment; eggs in 1 |
  | shooting-star | pleasant | sunny, cloudy, heat, wind | evening | 5 | moment; mood up, one | moment; eggs in 1 |
  | fox (predator) | hardship | any | morning, midday | 3 | eggs out 2 | hiding, 2 sessions |
  | coyote (predator) | hardship | any | morning, midday | 2 | mood down, one | hiding, 1 session |
  | heat-wave (heat) | hardship | heat | morning, midday | 4 | mood down, one | eggs out 2 |
  | tornado (wind) | hardship | wind | morning, midday | 3 | mood down, one; moment | hiding, 2 sessions |
  | downpour (rain) | hardship | rain | morning, midday | 4 | mood down, one | eggs out 1; moment |

  Pleasant against hardship weight in the morning: sunny 16 : 5, cloudy 16 : 5, rain 12 : 9, heat 12 : 9, wind 15 : 8. At midday the pleasant side grows by 10. No answer lowers the mood of all chickens.

- **Challenges:** 15, each with a badge and a reward detail.

  | Challenge | Goal |
  |---|---|
  | first-basket | 30 eggs collected |
  | full-baskets | 150 eggs collected |
  | egg-mountain | 500 eggs collected |
  | rainbow-watcher | rainbow experienced 3 times |
  | circus-friend | traveling circus experienced 2 times |
  | sunny-side | 10 pleasant events experienced |
  | storyteller | 15 events experienced, of any kind |
  | happy-five | 5 chickens "blissful" at the same time |
  | cheerful-flock | 6 chickens at least "cheerful" at the same time |
  | early-riser | 10 morning sessions completed |
  | lunch-break | 10 midday sessions completed |
  | evening-round | 10 evening sessions completed |
  | good-company | 20 visits to chickens |
  | colorful-flock | 4 breeds in the flock |
  | breed-collector | 6 breeds in the flock |

- **Details:** 25. Supply: bunting, wind-chime, dreamcatcher, painted-stones, paper-lanterns, hammock, birdhouse, flower-beds, peace-sign, rainbow-flag. One reward detail per challenge, named in the slice to fit its challenge.
- **Farm names:** 12 first and 12 second words as text keys, with a pattern text per language so that "Sunflower Yard" and "Sonnenblumenhof" both come out right.
- **Names:** at least 40 chicken names and 6 rooster names per language.
- **Texts** in `en` and `de`: moods, weather, sessions, routine tasks, breeds with their special trait, quirks with their behavior, every event (title, text, warning for hardships, two answer labels, two outcomes, moments), details, challenges (title, text, badge), the rooster's greeting, welcome card and level-up line. Player-facing text says "visit", not "session". German uses the terms of the glossary.

**Writing rules for the texts.** No guilt, no urgency, no blame for an absence or a hardship. The welcome card is glad, not reproachful, and does not say how long the player was away. A hardship text tells what happens and never what the player failed to do; an advance warning is calm and does not frighten. The outcome of an answer reads the same whether the player chose it or it took effect as the mild default; it never says "because you were not there". Outcome texts name no number of eggs, because the nest may have had less room or fewer eggs. Both answers of an event read as good choices. The texts of "early-riser", "lunch-break" and "evening-round" speak of the morning, midday and evening visit and never of a time of day by which to come. Nothing explains game systems beyond "good mood, more eggs".

**Steps:**

- [ ] Write `tools/base-pack.test.ts` with the counts (8 breeds, 10 quirks, 14 events, 15 challenges, 25 details, 2 languages); it fails.
- [ ] Write the data files, then the English texts, then the German texts and the name lists; commit after each.
- [ ] The test passes; `npm run verify` passes.
- [ ] Feel-good review of the whole pack in both languages. Findings are fixed in new commits.
- [ ] Code review of the data by a fresh subagent (keys, consistency with design 3.2 and 3.3), pull request.

**Done when** `checkPackFormat` and `checkPackAgainstLimits` have no finding for the base pack, the counts hold, and the feel-good review has no open finding in either language.

---

## S13: Validator command and the too harsh test event

**Class:** protected (guardrails: it runs the limit check; harness: it changes the verification command). **Needs:** S4, S11, S12.

**Files:**
- Create: `tools/validate-packs.ts`, `tools/validate-packs.test.ts`
- Create: `packages/content/test-packs/too-harsh/` – a complete, otherwise valid pack with one event `too-harsh-storm` whose first answer takes 5 eggs and hides a chicken for 4 sessions
- Modify: `package.json` (`"validate": "node tools/validate-packs.ts"`, and `verify` ends with `&& npm run validate`), `.claude/settings.json` (allow `Bash(npm run validate)`), `CLAUDE.md` "Commands", `docs/HARNESS.md` section 7

**Behavior:** `tools/validate-packs.ts` exports `validatePacks(packs: Pack[]): Finding[]`, which runs `checkPackFormat` over all packs, with `TUNING.flockSlotsMax` from the rules module, and `checkPackAgainstLimits` over each and returns both kinds of finding in one list. This function is "the validator" of the design; nothing else may call a pack valid. The command loads every folder under `packages/content/packs/`, calls it, prints every finding with pack, file and place, and exits with 1 if there is any. A folder can be given as an argument instead; that is how the test runs it against the test pack. The limits are not an argument.

**Tests:**

- `validatePacks` over `packs/base` → no finding (design section 8: "the validator runs over all packs in the tests").
- A copy of the base pack in which one `moodAtOnce` goal asks for `TUNING.flockSlotsMax + 1` chickens → one finding that names the challenge; this shows that the value reaches the format check.
- The too harsh pack → findings name `too-harsh-storm` twice, once with `maxEggsOutPerEvent` and once with `maxHidingSessions`; `checkPackFormat` alone has no finding for it, which shows that the rejection comes from the limits.
- The command, started as a child process: exit code 0 and "0 findings" for `packs/`; exit code 1 for the too harsh pack; exit code 1 and a readable message for a folder without a manifest.

**Steps:** failing tests, the test pack, the command, passing tests, the script and its place in `verify`, `npm run verify`, the documents, code review, feel-good review of the test pack and the command, pull request.

**Done when** `npm run verify` includes the validator and passes, and the pull request quotes the acceptance of the base game and the rejection of the too harsh event. This ticks "the single verification command" in harness section 7 and one "Done when" item of the stage.

---

## S14: Long-run simulation: runner and report

**Class:** free. **Needs:** S10, S12.

**Files:** Create `tools/simulation/players.ts`, `runner.ts`, `report.ts`, `cli.ts`, with tests. Modify `package.json` (`"simulate": "node tools/simulation/cli.ts"`), `.claude/settings.json` (allow `Bash(npm run simulate)`, `Bash(npm run simulate *)`), `CLAUDE.md` "Commands".

The simulation lives in `tools/` because it loads the base game with `loadPack` from `@pixel-chicken-farm/content/node`, which the rules package may not import, and turns it into a `Content` with `mergePacks`. It plays a farm only through the public interface of the rules: `createFarm`, `advance` and `apply`. Helpers that this interface does not offer, such as `weekdayOf` in `time.ts` and `flockSlots` in `level/requirement.ts`, it imports by relative path from `packages/rules/src/`, because `index.ts` does not change after S4.

**Produces:**

```ts
// players.ts – when a player type visits and what it does.
export type PlayerType = "daily" | "eveningsOnly" | "weekendsOnly" | "twoWeekBreak" | "casual";
export type Visit = { at: Date; sessionsToPlay: 1 | 2 | 3 };
export function visitsOf(player: PlayerType, startDay: FarmDay, days: number, timeZone: string): Visit[];

// runner.ts
export type SimulationStep = { at: Date; farmDay: FarmDay; before: FarmState; after: FarmState; happenings: Happening[] };
export type SimulationRun = { player: PlayerType; seed: number; timeZone: string; steps: SimulationStep[]; final: FarmState };
export function simulate(player: PlayerType, seed: number, options: { days: number; timeZone: string; content: Content }): SimulationRun;

// report.ts
export type Report = {
  player: PlayerType; seeds: number;
  finalLevel: { min: number; mean: number; max: number };
  daysPerLevelFromLevel20: number | null;
  daysPerLevelFirstTen: number;
  eggsPerPlayedDay: number;
  moodShare: Record<Mood, number>;
  eventsPerPlayedDay: number;
  pleasantShare: number;
  hidingSlotsMax: number;
};
export function report(runs: SimulationRun[]): Report;
export function formatReport(reports: Report[]): string;
```

Player types: "daily" visits at 07:00, 12:30 and 19:00 and plays the session of the hour; "eveningsOnly" visits once at 20:00 and plays all three; "weekendsOnly" plays like "daily" on Saturday and Sunday only; "twoWeekBreak" plays like "daily" and is away for 14 days four times a year; "casual" comes once a day at an hour drawn from the seed, plays one, two or three of the unlocked sessions, skips a day now and then, leaves every third event unanswered, sometimes only opens the farm without doing a task, and after a break sometimes does a single task and leaves. The casual player is there so that the mild default at the change of day, the lapse on a missed day and half-played days pass under the hard conditions. Every other player answers events with answer 0 and answer 1 in turn, takes the first offer, places it in the flock while a slot is free and afterwards in turn swaps out the oldest chicken or sends the new one to the meadow, visits the flock in rotation, and takes the first suggested challenge. The choices come from the seed, not from a clock.

The command: `npm run simulate -- --seeds 20 --days 365 --player all`; it prints `formatReport` and writes nothing.

**Tests:** `visitsOf("weekendsOnly", ...)` has visits only on days 6 and 0; "twoWeekBreak" has four gaps of 14 days and none longer; "eveningsOnly" has one visit per day at 20:00 local time across both clock changes; a casual run of 365 days contains at least one `eventLapsed`, at least one `eventResolved` with `byDefault` true and at least one day with a single completed session; the same seed gives a deeply equal run; a run of 30 days with the base game ends without an error and with a level above 1; `report` on two hand-made runs gives the expected mean level and days per level; `formatReport` contains every player type.

**Steps:** per file: failing test, implementation, passing test, commit. Then `npm run verify`, run the command once and put its output into the pull request, code review, pull request.

**Done when** `npm run verify` passes and the report for 20 seeds and 365 days is in the pull request. The report is information; the judgment against design section 8 is S15 and S16.

---

## S15: Long-run simulation: hard conditions

**Class:** protected (guardrails). **Needs:** S14.

**Files:** Create `tools/simulation/conditions.ts`, `conditions.test.ts`.

**Produces:**

```ts
export type ConditionViolation = { condition: string; player: PlayerType; seed: number; farmDay: FarmDay; detail: string };
export function nothingIsLost(run: SimulationRun): ConditionViolation[];
export function absenceNeverBelowOkay(run: SimulationRun): ConditionViolation[];
export function twoSessionsAfterABreak(run: SimulationRun): ConditionViolation[];
export function levelPaceOfTheDailyPlayer(runs: SimulationRun[]): ConditionViolation[];
export function eventFrequency(run: SimulationRun): ConditionViolation[];
export function eventsStayWithinLimits(run: SimulationRun): ConditionViolation[];
```

The conditions, from design section 8 and 5.3:

- **Nothing is lost:** across every step the set of chicken ids only grows, and `eggsCollected`, level, details, badges and unlocked breeds never decrease; the progress of a challenge never decreases while it is active, and an active challenge leaves its place only when its badge has been awarded.
- **Absence:** no `moodChanged` with cause "missedDay" ends below "okay", and after a catch-up over missed days no chicken is "grumpy".
- **After a break:** after a missed farm day, at the completion of the second session that follows without another missed farm day in between, every chicken that has been in the flock since the return is at least "cheerful". The two sessions may fall on different farm days. There is no exception: no hardship begins before the second session is completed, and a chicken that was hiding is back before the return. The condition also fails if an advance warning appears or a chicken is hiding between the return and that second session.
- **Level pace:** for the daily player the mean number of days per level from level 20 on, over all seeds, lies between 4.0 and 5.0.
- **Frequency:** at most one hardship per farm day, at most one event per session, and no hardship begins on a day of rest: no advance warning appears on the first farm day, on a day after a missed day, on a day that began with a hardship resolved by default, or while fewer than two sessions are completed since the last missed farm day. The resolution by default at the start of a day is not a beginning.
- **Limits:** after every `eventResolved`, no chicken was lowered by more than one step by that event, at most 3 eggs left the nest, at most one chicken hides and for at most 3 slots.

**Tests:**

- For each condition a hand-made run that violates it, and the expectation that the function reports it. This proves that every condition can fail.
- The real thing: 5 player types × 10 seeds × 365 days, zones `Europe/Berlin` and `America/Los_Angeles` for half of the seeds each, base game content → no violation of any condition.

**If a condition fails with the starting values:** do not loosen the condition and do not tune in this slice. Show the user the report and a proposal; the changed values land with S16 first, then this slice.

**Steps:** per condition: failing test with the violating run, implementation, passing test, commit. Then the test over the real runs, `npm run verify` with its run time noted (if the simulation takes longer than 60 seconds in the check run, reduce the seeds in the test, never the conditions, and say so in the pull request), code review, feel-good review of `conditions.ts` against design section 8 and the promises, pull request.

**Done when** `npm run verify` passes with the conditions over the real runs, and the feel-good review confirms that every condition of design section 8 is present and none is weaker than written. This is one "Done when" item of the stage.

---

## S16: Starting values confirmed or adjusted

**Class:** protected (decisions). **Needs:** S15, or precedes it if a condition fails.

**Files:** Modify the design document (the sentence on starting values at the top, section 2 where a value changes, section 11) and, only if a value changes, `packages/rules/src/tuning.ts`, `tuning.test.ts` and `packs/base/events.json` weights.

**Steps:**

- [ ] Run `npm run simulate -- --seeds 50 --days 365 --player all` and read it against design section 8 and the pace of design 2.5 (a level every one to two days at first, every four to five in the endless game).
- [ ] Put each starting value of section 2 into one of two lists: confirmed, or proposed change with the reason from the report. The feel-good limits are not on the table.
- [ ] Bring the lists to the user; a changed value is the user's decision.
- [ ] Write the result into the design document: the sentence at the top becomes "checked with the long-run simulation on <date>", section 11 gets a row, changed values are changed in section 2. Change `tuning.ts` and its test in the same pull request.
- [ ] `npm run verify`, feel-good review of the change, pull request with the report.

**Done when** the user has merged the design change. This is the last "Done when" item of the stage.

---

## S17: Balancing skill

**Class:** protected (harness). **Needs:** S14. **May run next to S15 and S16.**

**Files:** Create `.claude/skills/balancing/SKILL.md`. Modify `docs/HARNESS.md` (section 6 and section 7).

**Content of the skill:** when to use it (a starting value or an event weight is to be checked or changed); how to run `npm run simulate` and with which seeds and days; how to read each line of the report against design section 8 and 2.5; which values may move (the starting values of design section 2 in `tuning.ts`, weights in a pack) and how (a value of section 2 only by a design pull request, harness 3.5); what is fixed (the feel-good limits, the hard conditions, the promises); that a failing condition is never answered by changing the condition. Written with `superpowers:writing-skills` where the plugin is installed.

**Steps:** write the skill, try it in a fresh subagent on the question "is the level pace of the daily player inside the target?", fix what the subagent could not follow, tick the item, pull request.

**Done when** a fresh subagent that has only the skill answers the question correctly with the command output.

---

## S18: Protected paths, landing script, landing audit

**Class:** protected (harness). **Needs:** S3. **Track H, parallel to tracks R and C.**

**Files:** Create `tools/landing/landing.config.json`, `tools/landing/lib/paths.ts`, `lib/plan-ticks.ts`, `lib/test-rule.ts`, `lib/decide.ts`, `lib/git.ts`, `lib/github.ts`, `land.ts`, `audit.ts`, with tests for everything under `lib/` except the two thin wrappers `git.ts` and `github.ts`. Modify `package.json` (`"land": "node tools/landing/land.ts"`, `"landing-audit": "node tools/landing/audit.ts"`), `CLAUDE.md` "Commands", `docs/HARNESS.md` sections 4.4 and 7.

**`landing.config.json`:**

```json
{
  "directPath": "off",
  "checkName": "verify",
  "protectedPaths": ["README.md", "CLAUDE.md", "docs/HARNESS.md", "docs/ROADMAP.md", "docs/superpowers/specs/**", ".claude/**", ".github/**", "package.json", "packages/*/package.json", "package-lock.json", ".nvmrc", "tsconfig.json", "biome.json", "vitest.config.ts", "tools/landing/**", "tools/validate-packs.ts", "packages/rules/src/limits/**", "packages/rules/src/index.ts", "packages/rules/src/tuning.ts", "tools/simulation/conditions.ts"],
  "planPaths": ["docs/superpowers/plans/**"],
  "testPaths": ["**/*.test.ts", "packages/content/src/testing/**", "packages/rules/src/testing/**", "packages/content/test-packs/**", "**/__snapshots__/**"]
}
```

**Produces:**

```ts
// lib/decide.ts – pure; everything the script needs to know comes in as data.
export type ChangedFile = { path: string; status: "added" | "modified" | "deleted" | "renamed"; deletedLines: number; patch: string };
export type LandingInput = {
  config: LandingConfig;              // read from origin/main, never from the branch
  changed: ChangedFile[];             // origin/main..HEAD
  headContainsMain: boolean;
  worktreeClean: boolean;
  check: "success" | "failure" | "pending" | "missing";
};
export type Refusal = { reason: "directPathOff" | "notOnTopOfMain" | "dirtyWorktree" | "checkNotGreen" | "protectedPath" | "planChange" | "existingTestChanged"; paths: string[] };
export function decide(input: LandingInput): Refusal[];   // empty means: may land
```

**The landing script** (`npm run land`, optional `--dry-run`): fetches `origin`; reads the configuration with `git show origin/main:tools/landing/landing.config.json`; collects the input; prints every refusal and stops if there is one; otherwise runs `git push origin <commit>:refs/heads/main` without force and prints commit, check run and changed files as the landing record. With `--dry-run` it prints the decision and pushes nothing. It has no option that skips a check. Because a branch that changes `tools/landing/**` is refused, the script that runs is the version on `main`.

- A plan file may change only by ticking: every changed line pair differs in nothing but `- [ ]` → `- [x]`.
- A file that matches `testPaths` and exists on `origin/main` must have no deleted or changed line and must not be deleted or renamed. New test files are free.
- The check: the check run named in the configuration for exactly the commit to land, read with `gh api`.

**The landing audit** (`npm run landing-audit -- --since <commit>`): walks the first-parent commits of `origin/main` after the given commit, and for each one that touches a protected path, a plan beyond ticks or an existing test, prints commit, subject, the paths concerned and the merged pull request GitHub knows for it, or `NO PULL REQUEST`. It ends with the count of commits without a pull request and exits with 1 if that count is not 0. The classification reuses `lib/`.

**Tests:**

- `paths.test.ts`: `.claude/agents/x.md`, `packages/rules/src/limits/limits.ts`, `packages/content/package.json` and `docs/superpowers/specs/a.md` are protected; `packages/rules/src/day/laying.ts`, `packages/content/packs/base/events.json` and `docs/GLOSSARY.md` are not.
- `plan-ticks.test.ts`: one and three ticked boxes → allowed; an unticked box (`[x]` → `[ ]`) → refused; a tick plus one changed word → refused; an added line → refused.
- `test-rule.test.ts`: a new test file → allowed; an existing one with added lines only → allowed; with one deleted line → refused; deleted → refused; renamed → refused; a changed file under `packages/rules/src/testing/` → refused.
- `decide.test.ts`: a free change with a green check on top of `main` and the direct path on → no refusal; each single fault gives exactly its refusal: path off, not on top of `main`, dirty worktree, check pending, check failed, check missing, protected path, plan change, changed test; several faults are all reported; the configuration of the branch is never read (the input has only the one from `main`).
- `audit` classification: a list of hand-made commits gives the expected rows and exit code.

**Steps:** per `lib/` file: failing test, implementation, passing test, commit. Then the two wrappers and the two commands; a dry run on the slice's own branch, which must refuse with "directPathOff" and "protectedPath" (output into the pull request); an audit run since `ac92487`, the commit that merged the harness (output into the pull request); the documents; `npm run verify`; code review by a fresh subagent with the question "how could a session get a protected change past this?"; pull request.

**Done when** `npm run verify` passes, the dry run refuses for the right reasons, the audit lists the protected commits since the harness merge each with its pull request, and harness section 4.4 names the two commands.

---

## S19: Trial: advancing `main` on GitHub

**Class:** protected (harness). **Needs:** S18. The trial is carried out by the user; the session prepares it and records it.

The question (harness 3.6): does GitHub accept advancing `main` to a commit whose check run passed on a work branch?

**Steps:**

- [ ] The session prepares a branch with one free commit, for example a new glossary line that is due anyway, and pushes it (go-ahead needed). The check run is green.
- [ ] `npm run land -- --dry-run` on that branch: the only refusal is "directPathOff".
- [ ] The user sets the branch protection for `main` as intended for the direct path (harness section 8): the check `verify` required, force pushes forbidden, no pull request required.
- [ ] The user runs the one command the landing script would run: `git push origin <commit>:refs/heads/main`.
- [ ] Counter-trial: the user tries the same with a commit whose check run has not finished or has failed. Record whether GitHub refuses; for an administrator it may not, and then the record says so.
- [ ] The session records command, output and the protection settings in harness section 3.6 and ticks the item in section 7, by pull request.

**If GitHub refuses the first push:** stop. The fallback of harness 3.6 (pull requests that merge themselves once the check is green) is decided with the user; nothing is switched on.

**Done when** the result of the trial is in the harness document on `main`.

---

## S20: Switching on the direct path

**Class:** protected (harness). **Needs:** S19 passed, and the report of a feel-good review on the approval path seen by the user (S0). **The merge of this pull request is the user's switch.**

**Files:** Modify `tools/landing/landing.config.json` (`"directPath": "on"`), `.claude/settings.json`, `CLAUDE.md` (the status line of "Two paths to `main`", "Git"), `docs/HARNESS.md` (sections 3.6, 5, 5.2, 7).

**Permission changes (harness 5.2):**

- allow: `Bash(npm run land)`, `Bash(npm run land -- --dry-run)`, `Bash(npm run landing-audit *)`, and pushing a work branch in the forms `Bash(git push -u origin claude/*)` and `Bash(git push origin claude/*)`; check in the slice that these rules do not match a push that names another target, such as `claude/x:main`;
- deny, added: `Bash(git push * *:main*)`, `Bash(git push * *:refs/heads/main*)`, `Bash(git push -u origin main*)`, `Bash(git push * +*)`, `Bash(git -C * push *)`;
- `gh pr merge` stays denied.

**Steps:** make the changes; show for each new allow and deny rule one command that it matches and one that it must not match; `npm run verify`; code review by a fresh subagent; pull request. The session does not ask for this merge more than once; when and whether to switch on is the user's call, and the stage can close with the direct path still off.

**Done when** the pull request is open with the evidence. If the user merges it, the status lines on `main` say "on" and the last two items of harness section 7 are ticked.

---

## S21: Stage close

**Class:** protected (decisions, harness). **Needs:** every slice except, possibly, S20.

**Steps:**

- [ ] `npm run verify` on current `main`, output into the report.
- [ ] `npm run test:coverage`, the figures for `packages/rules/src` into the report; go through the rule map and name the test file for every row.
- [ ] `npm run simulate -- --seeds 50 --days 365 --player all`, output into the report.
- [ ] `npm run validate`, and the test over the too harsh pack, output into the report.
- [ ] `npm run landing-audit -- --since ac92487`, the unedited output into the report.
- [ ] Tick every "Done when" item of stage 1 with its evidence; list what is not done or not verified.
- [ ] Update by pull request: roadmap status of milestone 1, the status lines in `README.md` and `CLAUDE.md`, harness section 7, and the "As of" line of the harness.
- [ ] Hand the landing report to the user. The user declares the stage done.

**Done when** the user has declared the stage done.

---

## Risks and open points

- **Biome rules for the dependency direction** are intended, not tried. S1 has the fallback (a test).
- **The formatting hook** format is checked against the Claude Code documentation in S1.
- **Run time of the simulation in the check run** is unknown until S15; the rule there is: fewer seeds, never weaker conditions.
- **The level pace** is expected at about 4.6 days per level in the endless game (12 chickens, three sessions, 1.2 eggs each at "cheerful", 200 eggs per level). If the simulation disagrees, S16 goes first.
- **The landing script is an agreement, not a lock** (harness 5.1). A session that edits the script on its branch is refused by the path check only if it runs the script; the landing audit is what notices a violation afterwards.
- **Rules that carry a promise but are not limits** – the "okay" floor of absence, one step per change of day, the advance warning, one hardship per farm day, the days of rest, no goal that depends on a hardship, no goal that can never be reached – live outside `limits/` in free code. Their guards are their tests, which are protected once they are on `main`, and the hard conditions of S15.
- **Soft risks from the feel-good review of this plan that the plan does not resolve.** (1) A "right" answer can emerge: lowering a "cheerful" chicken is undone by completing the session, and "eggs out" costs nothing after the eggs are collected. (2) Neither check compares the two answers of an event, so a pack could mark the harsher one as the mild default. (3) One answer may combine a mood step, a hiding chicken and eggs, each within its limit; the base deck never does. (4) A challenge cannot be put aside, and some goals take months; since the days of rest, hardships are rare for players who come irregularly, which is why no goal may depend on them. A player who never plays past the morning session cannot reach "lunch-break", "evening-round", "good-company" and "circus-friend"; with one of them active the challenge display rests for that player. Letting a challenge be put aside with its progress kept, or always suggesting one goal that needs no later session, would answer this. (5) The story keeps the last 30 events, so a long-lived chicken forgets its oldest ones. (6) A chicken that hides late in the evening is away for the three sessions of the next day. Each is a possible tightening of the design and the user's decision; the feel-good reviews of S9 and S12 look at them again with real code and real texts.
- **For the stage 4 plan:** a hardship that took effect by default at the start of an absence is reported in the catch-up of the return visit (`eventResolved`, `eggsRemoved`, `chickenHid`). How the web app shows this decides whether a return feels free of hardship; the welcome card comes first, and the result of the old event must not read as news of the return. An open event card must be impossible to overlook, because a session with an unanswered card does not complete and gives no mood step.
- **Upgrading a dependency** counts as protected until the user decides (harness section 8). The landing configuration treats every change of a `package.json` or the lockfile as protected.
- **How the server stores the holiday meadow** when it is part of `FarmState` is a question for the stage 3 plan.
- **Graphics and sound references** in packs, and their validator checks, follow with stages 5 and 6.
