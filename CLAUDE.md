# Pixel Chicken Farm

A turn-based feel-good browser game about a small, colorful chicken farm: three short visits a day, playable forever.

**Status:** Vision, roadmap and design are in place. No game code exists yet; stage 1 (game core) is next. Update this line when a stage is completed.

## Guardrails

These are not negotiable. They outrank every plan, task and convenience.

### The seven promises (source: `README.md`)

1. **Three visits a day are enough.** Morning, midday, evening. There is nothing more to do, and the game doesn't want more from you.
2. **Nothing is ever lost for good.** No chicken dies or disappears. No level, no detail, no badge is ever taken away from you.
3. **Breaks are allowed.** After a week's vacation your chickens are a little sleepy, nothing more. A visit or two, and everything is as it was.
4. **No scarcity, no time pressure.** No shop, no currency, no expiring offers, no streaks that can break.
5. **Two numbers are enough.** The mood of your chickens and the eggs you collect.
6. **Your farm is your world.** No leaderboards, no neighbors, no comparison.
7. **A feast for the eyes.** Every new level makes the farm blossom a little more.

### The feel-good limits (source: design document, section 5.3)

- An event lowers the mood of a chicken by at most one step.
- At most one chicken hides, and for at most three sessions. It returns with its old mood.
- An event takes at most 3 eggs out of the nest. Eggs already collected are untouchable.
- No event removes chickens, levels, details or badges.
- The weight of the pleasant events in the event deck is at least 50 %.

### The stop rule

If a task, a plan or a piece of content would break or soften a promise or a limit, do not implement it, not even as an option or behind a setting. Stop, describe the conflict and ask the user. The same holds for the list "What the game deliberately is not" in the README.

If this file and its sources ever disagree, the sources win; fix this file.

## Language

- Everything in the repository is English, American spelling: documents, plans, code, identifiers, comments, test names, commits, pull requests.
- The only exception is the German language files and name lists of the game. The game itself ships in German and English.
- Talk to the user in German.
- Use the terms from `docs/GLOSSARY.md`. Add new domain terms there in the same change.
- The roadmap stays player-facing: what players get, no technology. Technical detail belongs in the design document.

## Architecture guardrails (design document, section 6)

- One repository, TypeScript throughout: `packages/rules`, `packages/content`, `packages/farmgen`, `apps/server`, `apps/web`.
- The rules module is pure. It knows neither network nor database nor clock; time and content come in through `RuleContext`, and the random state is part of `FarmState`. Identical inputs give identical outputs.
- Dependencies run one way only: content depends on nothing; rules and farmgen depend on content; the server on rules and content; the web app on rules, farmgen and content.
- Content is data, not code. A new breed, quirk, event, farm detail or challenge must not need code. Only a new effect or rule type extends the rules module.
- Visible text lives only in language files. Content refers to text keys, and every key exists in every language.
- The feel-good limits are defined in one place in the rules module. The validator rejects packs that violate them, and the rules enforce them at runtime.
- The server is authoritative: its clock decides the farm day, and it rolls the dice.

## How we work

Reasons and details are in `docs/HARNESS.md`. In short, every stage runs like this:

1. **Read in.** Read the stage in design section 9 and the sections it names. An open design question is settled with the user first and recorded in the design document (section 11), never decided silently in code. Ask at once and keep working on slices that do not depend on the answer. The slice concerned waits; do not continue it on an assumption.
2. **Plan.** Write the implementation plan to `docs/superpowers/plans/`. It cuts the stage into slices, each with its tests and its own done criterion, puts the slice that fixes the interfaces first, keeps protected and free parts in slices of their own, and says which slices may run in parallel and which files each one owns. The `feel-good-reviewer` reviews the plan. The plan is the first pull request of the stage; the user approves it.
3. **Implement** slice by slice: one branch per slice, small commits. Stay inside the files of your slice. The slice that fixes the interfaces lands first and alone.
4. **Review** before every landing: verification passed, code review by a fresh subagent, and the `feel-good-reviewer` subagent whenever rules, content or player-facing text are touched.
5. **Land** on one of the two paths below.
6. **Close the stage.** Tick off every "Done when" item of the stage with evidence, and hand over the landing report with, once it exists, the unedited output of the landing audit. Judgments on look, sound and feel are the user's. Then update the roadmap status and `docs/HARNESS.md`.

### Two paths to `main`

**The direct path is off.** Until the user switches it on (`docs/HARNESS.md`, section 3.6), every change is a pull request that the user merges. The direct path is on only if this line says so on `main`; a status changed on a work branch does not count. The check run on GitHub, the landing script, the file with the protected paths and the landing audit follow with stage 1; none of them exists yet.

- **Approval path:** a pull request; the user merges, never a session. It is mandatory for the four protected classes:
  - **Guardrails:** `README.md` as a whole, design sections 1 and 5.3, the place in the rules module that defines the feel-good limits and the code that enforces them at runtime, the limit check of the validator, the hard conditions of the long-run simulation.
  - **Harness:** this file, `docs/HARNESS.md`, everything under `.claude/`, the check runs on GitHub, the verification command and its configuration, the landing script, its list of protected paths, and the landing audit.
  - **Security and data:** account, password, session, deletion, migration of saved game states, secrets, cloud and deployment, new dependencies.
  - **Decisions:** the design document and the roadmap, including adjusted starting values.
- **Also on the approval path:** every removal or change of an existing test, including fixtures, snapshots and shared test helpers; the plan of a stage and every later change to it, except ticking off your own slice.
- **The class decides, not the path.** The list of protected paths only approximates the classes. A change that belongs to a class by its content takes the approval path. In doubt: approval path.
- **Direct path:** everything else, once switched on. After a green check run on GitHub the landing script advances `main` to exactly that commit. The last commit of the slice ticks the slice off in the plan and carries Summary, Verification and Open points in its message.
- A slice that turns out to touch protected and free files is split; the protected part goes first as a pull request, which also records the split in the plan.
- Never move `main` in any other way. The landing script and the path list are the versions on `main`, never those of your branch. Never weaken a test, a check or the path list to get a change onto the direct path.

**Test-driven work is mandatory** for everything with checkable behavior: rules module, validator, farm generator, server, and the logic of the web app. Write the failing test first. Exempt is what a human judges: look probe, sprites, animations, sound. Pure content data is covered by the validator. Every bug fix starts with a test that shows the bug.

**Done means proven.** Before reporting a slice as done: the verification has run in this session and its output is in the report; new behavior has tests; the feel-good review has no open violation; if the implementation deviates from the design, the design document is changed by pull request, with the deviating code or before it, never after it; whatever is not done or not verified is stated explicitly.

## Git

- Never work on `main`. One branch per slice, cut from current `main`.
- Commits: English, imperative, one sentence as the subject, no type prefix (`Add vision, design spec and roadmap`). One logical change per commit.
- Nothing is rewritten after a push. Review fixes are new commits. A mistake on `main` is taken back with a new commit.
- Pull requests go against `main` and have three parts: Summary, Verification (with command output), Open points. Link the plan slice.
- Pushing and opening a pull request need the user's go-ahead; pushing work branches becomes free when the direct path is switched on. Merging is the user's. Never push to `main` yourself; once the direct path is on, the landing script is the only thing that moves it.
- Parallel sessions: the plan says which slices run at the same time and which files each one owns. Every writing session has its own worktree, and sessions may share a building block as long as their files do not overlap. Shared files (`CLAUDE.md`, `docs/HARNESS.md`, `docs/GLOSSARY.md`, the design document, root configuration, the lockfile) are changed by one session at a time; report a needed change instead of making it. In the plan, tick off only your own slice. Landing is one after the other: bring current `main` into your branch and verify again before you land. No `git stash`; use a WIP commit.

## Commands

Package manager: npm workspaces, Node 26 (`.nvmrc`). Node runs the TypeScript sources directly; there is no build step until stage 3.

| Command | What it does |
|---|---|
| `npm ci` | install exactly what the lockfile says |
| `npm run verify` | **the verification command:** type check, Biome check (lint and format), unit tests |
| `npm run typecheck` | `tsc --noEmit` over packages and tools |
| `npm run lint` | Biome lint, including the dependency direction between building blocks |
| `npm run format` | Biome formats TypeScript and JSON in place |
| `npm run format:check` | Biome reports formatting differences without writing |
| `npm run test` | Vitest, once |
| `npm run test:watch` | Vitest in watch mode |
| `npm run test:coverage` | Vitest with the v8 coverage report |

Biome covers TypeScript and JSON only; Markdown is not formatted by a tool. A hook formats every file Claude edits or writes (`docs/HARNESS.md`, section 5.3). Adding, updating or removing a dependency asks first and is a protected class.

Verification of a pure document change still means: links resolve, and nothing contradicts README, roadmap or design document. Do not invent commands; list them here once they exist.

## Where things are

| What | Where |
|---|---|
| Vision and promises | `README.md` |
| Player-facing milestones | `docs/ROADMAP.md` |
| Rules, content, architecture, tests, stages, decisions | `docs/superpowers/specs/2026-12-02-pixel-chicken-farm-design.md` |
| Implementation plans, one per stage | `docs/superpowers/plans/` |
| Harness definition, permissions, what follows later | `docs/HARNESS.md` |
| Binding terms, English and German | `docs/GLOSSARY.md` |
| Feel-good review | `.claude/agents/feel-good-reviewer.md` |
