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
- Use the terms from `docs/GLOSSARY.md`. Add new domain terms there in the same pull request.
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

1. **Read in.** Read the stage in design section 9 and the sections it names. An open design question is settled with the user first and recorded in the design document (section 11), never decided silently in code.
2. **Plan.** Write the implementation plan to `docs/superpowers/plans/`. It cuts the stage into slices, each with its tests and its own done criterion. The plan is the first pull request of the stage; the user approves it.
3. **Implement** slice by slice: one branch and one pull request per slice, small commits.
4. **Review** before every pull request: verification passed, code review by a fresh subagent, and the `feel-good-reviewer` subagent whenever rules, content or player-facing text are touched.
5. **Pull request.** The user merges, never a session.
6. **Close the stage.** Tick off every "Done when" item of the stage with evidence. Judgments on look, sound and feel are the user's. Then update the roadmap status and `docs/HARNESS.md`.

**Test-driven work is mandatory** for everything with checkable behavior: rules module, validator, farm generator, server, and the logic of the web app. Write the failing test first. Exempt is what a human judges: look probe, sprites, animations, sound. Pure content data is covered by the validator. Every bug fix starts with a test that shows the bug.

**Done means proven.** Before reporting a slice as done: the verification has run in this session and its output is in the report; new behavior has tests; the feel-good review has no open violation; if the implementation deviates from the design, the design document is updated in the same pull request; whatever is not done or not verified is stated explicitly.

## Git

- Never work on `main`. One branch per slice, cut from current `main`.
- Commits: English, imperative, one sentence as the subject, no type prefix (`Add vision, design spec and roadmap`). One logical change per commit.
- Nothing is rewritten after a push. Review fixes are new commits.
- Pull requests go against `main` and have three parts: Summary, Verification (with command output), Open points. Link the plan slice.
- Pushing and opening a pull request need the user's go-ahead. Merging is the user's.
- Parallel sessions: one writing session per building block, each in its own worktree. Shared files (`CLAUDE.md`, `docs/HARNESS.md`, `docs/GLOSSARY.md`, the design document, root configuration, the lockfile) are changed by one session at a time; report a needed change instead of making it. No `git stash`; use a WIP commit.

## Commands

None yet. Package manager, scripts for test, lint, format, type check and build, and the single verification command follow with stage 1. Until then, verification of a document change means: links resolve, and nothing contradicts README, roadmap or design document. Do not invent commands; list them here once they exist.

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
