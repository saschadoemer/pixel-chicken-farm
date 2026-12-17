# Harness for agentic development

As of: 2026-12-14

This document defines how Claude Code sessions work in this repository: which rules apply, why they were chosen, what is automated and what is deliberately left for later. It is a living document. Every stage updates the lists in section 7.

The short, binding version that every session loads is [`CLAUDE.md`](../CLAUDE.md). When the two disagree, fix both in the same pull request.

Revised on 2026-12-14: a change now reaches `main` on one of two paths (section 3.5). The direct path is defined but still off (section 3.6).

"Harness" means the working basis for sessions. It is not part of the game.

## 1. Scope

**Decision:** The harness fixes the stable core now and defers everything that needs commands.

Fixed now: guardrails, language, workflow per stage, the two paths to `main`, Git conventions, permissions for Git and GitHub, the feel-good reviewer. Deferred: everything that depends on the project scaffold, such as scripts, hooks and skills that call them (section 7).

**Reason:** There is no scaffold yet. Skills, hooks or commands written now would point at tools that do not exist and would be rewritten in stage 1.

## 2. Language and terms

**Decision:** Everything in the repository is English with American spelling: documents, plans, code, identifiers, comments, test names, commits, pull request titles and descriptions, and the harness files.

- The only exception is the German language files and name lists of the game. The game ships in German and English.
- Sessions talk to the user in German.
- The binding terms are in [`GLOSSARY.md`](GLOSSARY.md), with the German term for the German language file. New domain terms are added there in the same change that introduces them.
- The roadmap stays player-facing. It describes what players get and names no technology. Technical detail belongs in the design document.

**Reason:** One language for everything that is written keeps identifiers, documents and reviews consistent. The glossary keeps code and both game languages aligned.

README, roadmap and design document were translated from German on 2026-12-07 without changing content.

## 3. Workflow per stage

The project is built in the seven stages of design section 9. Each stage runs through the same steps.

| Step | What happens | Approval |
|---|---|---|
| 1. Read in | Read the stage in design section 9 and the sections it names. Open design questions are settled with the user and recorded in the design document (section 11) before any code depends on them. | – |
| 2. Plan | Implementation plan under `docs/superpowers/plans/`, named `YYYY-MM-DD-stage-N-<name>.md`. It cuts the stage into slices, each with its tests and its own done criterion, and puts the slice that fixes the interfaces first. It keeps protected and free parts in slices of their own, says which slices may run in parallel and which files or directories each of them owns, and names the protected paths the stage adds (section 3.5). The feel-good reviewer reviews the plan before it goes to the user. The plan is the first pull request of the stage. | the user approves the plan |
| 3. Implement | Slice by slice, one branch each, small commits. The slice that fixes the interfaces lands first and alone, before all others. | – |
| 4. Review | Verification passed; code review by a fresh subagent; feel-good review whenever rules, content or player-facing text are touched. Findings are fixed or named as open. | – |
| 5. Land | On the approval path: a pull request against `main` with Summary, Verification and Open points. On the direct path: the landing script after a green check run (section 4.4). | approval path: the user merges; direct path: none |
| 6. Close the stage | Every "Done when" item of the stage is ticked off with evidence. The session hands over a landing report: every slice that landed directly, with its evidence and open points, and, once it exists, the unedited output of the landing audit (section 4.4). Judgments on look, sound and feel are the user's. Roadmap status and section 7 of this document are updated. | the user declares the stage done |

**Reason for the small slices:** A small slice is quick to verify, to review and, if needed, to take back. `main` stays green, and parallel sessions rarely collide.

### 3.1 Design questions

The design document is the specification. A session that meets a question the design does not answer, or a starting value that turns out wrong, does not decide alone. It asks the user: one question at a time, as a choice with a recommendation. The answer goes into the design document, with the reason in section 11.

The session asks at once and keeps working on slices that do not depend on the answer. Only the slice concerned waits.

### 3.2 Superpowers skills

The rules in this document are binding on their own. Where the Superpowers plugin is installed, its skills are the preferred tool for each step:

| Step | Skill |
|---|---|
| open design question | `superpowers:brainstorming` |
| plan | `superpowers:writing-plans` |
| implement | `superpowers:test-driven-development`, `superpowers:subagent-driven-development` or `superpowers:executing-plans` |
| bug | `superpowers:systematic-debugging` |
| review | `superpowers:requesting-code-review`, `superpowers:receiving-code-review` |
| before reporting done | `superpowers:verification-before-completion` |

If a skill and this document disagree, this document wins. The repository does not install or require the plugin; a session without it follows the rules directly.

**Reason:** The workflow must hold in sessions without the plugin, for example in the cloud, and must not change silently with a plugin version.

### 3.3 Test-driven work

Mandatory for everything with checkable behavior: rules module, validator, farm generator, server, and the logic of the web app. The failing test comes first.

- Exempt is what a human judges: look probe, sprites, animations, sound.
- Pure content data (breeds, events, texts) needs no test of its own; the validator covers it.
- Every bug fix starts with a test that shows the bug.

**Reason:** The promises depend on the rules module. A test written first proves that it can fail.

### 3.4 Definition of done for a slice

- The single verification command has run in this session and passed; its output is in the report. The command follows with stage 1 (section 7).
- New behavior has tests.
- The feel-good review reports no open violation.
- If the implementation deviates from the design, for example an adjusted starting value, the design document is changed by pull request, together with the deviating code or content or before it. The deviation never lands on the direct path before the user has merged the design change (section 3.5). New domain terms are in the glossary.
- Whatever is not done or not verified is stated explicitly. No done report without evidence.

Until the verification command exists, a document change is verified by checking that links resolve and that nothing contradicts README, roadmap or design document.

### 3.5 Two paths to `main`

**Decision:** A change reaches `main` on one of two paths. Which one depends on what the change touches, not on its size.

| | Approval path | Direct path |
|---|---|---|
| For what | the four protected classes; every removal or change of an existing test; the plan of a stage and every later change to it | everything else |
| How | pull request (section 4.2) | landing script after a green check run (section 4.4) |
| Who lets it onto `main` | the user | the session |

The protected classes:

| Class | What belongs to it |
|---|---|
| Guardrails | `README.md` as a whole, with the promises and the list "What the game deliberately is not"; design sections 1 and 5.3; the place in the rules module that defines the feel-good limits and the code that enforces them at runtime; the limit check of the validator; the hard conditions of the long-run simulation |
| Harness | `CLAUDE.md`, this document, everything under `.claude/`, the check runs on GitHub, the verification command and its configuration (test runner, lint, type check), the landing script, its list of protected paths, and the landing audit |
| Security and data | account, password, session, deletion, migration of saved game states, secrets, cloud and deployment, new dependencies (whether upgrading an existing dependency counts is open, section 8; until it is decided, it counts) |
| Decisions | the design document and the roadmap, which includes adjusted starting values |

Rules that go with the table:

- **Tests:** Removing or changing an existing test counts as protected. An existing test is one that is on `main`. Test files include fixtures, snapshots and shared test helpers. New tests and new test files are free. The landing script will recognize this only roughly, by removed or changed lines in existing test files, so a harmless restructuring of tests goes the approval path too.
- **Mixed slices:** The plan already keeps protected and free parts apart. If a mix shows only during implementation, the slice is split, the protected part goes first as a pull request, and that pull request records the split in the plan. A slice that cannot be split takes the approval path as a whole.
- **Plans:** The plan of a stage is approved as a pull request, and plan files are protected paths. The one exception, which the landing script checks, is a change that only ticks off the session's own slice. Every other change to an approved plan takes the approval path.
- **Protected paths:** The exact paths will be in one file that the landing script reads and that is itself protected. It follows with stage 1. Paths for code that does not exist yet are named by the plan of the stage that creates it.
- **The class decides, not the path:** The file with the paths is only the landing script's approximation of the table above. A change that belongs to a class by its content takes the approval path even if no listed path matches. In doubt it is the approval path, and the missing path is added to the file in that pull request.
- **The versions on `main` count:** The status of the direct path, the landing script and the file with the protected paths are always taken from `main`, never from the branch that is being landed.
- **Stop rule:** It applies on both paths without change. A conflict with a promise or a limit is never landed, on either path.

**Reason:** Waiting for the user's merge of every slice was the largest loss of throughput. The idea is to protect the guards and free the rest: as long as nobody can change the promises, the limits, their tests and the harness rules unseen, these guards catch mistakes in the remaining code.

What is given up:

- No human looks at an ordinary change before it reaches `main`. Tests and subagents review it, and their blind spots resemble those of the writing session.
- The lock is an agreement, not a technical barrier (section 5.1).

### 3.6 Switching on the direct path

**Status: off.** Until the user switches it on, every change takes the approval path. The status counts as it stands on `main`; a status changed on a work branch switches nothing on.

The direct path opens when all of the following exist and the user switches it on explicitly:

- the single verification command,
- a check run on GitHub that runs it on every pushed branch,
- the landing script with the path check and the test rule,
- the landing audit,
- one real trial showing that GitHub accepts advancing `main` to a commit whose check run passed on a work branch,
- one feel-good review that ran on the approval path and whose report the user has seen.

These pieces are harness themselves. They arrive in stage 1 as pull requests (section 7).

If the trial with GitHub fails, the fallback is pull requests that merge themselves once the check run is green, with the protected classes still waiting for the user. That fallback is decided with the user at that point; merging a pull request stays forbidden for sessions until then.

## 4. Git

### 4.1 Branches and commits

- Never work on `main`. Every slice gets its own branch, cut from current `main`.
- Branch names as the app assigns them: `claude/<short-topic>-<id>`.
- Building on a branch that has not landed only when unavoidable, and then it is stated in the pull request or in the closing commit of the slice.
- Commits are English and imperative, with one sentence as the subject and no type prefix, for example `Add vision, design spec and roadmap`. One logical change per commit. The body explains the why when it is not obvious.
- Nothing is rewritten after a push. Fixes from a review are new commits.
- A mistake on `main` is taken back with a new commit, never by rewriting.

### 4.2 Pull requests (approval path)

- Always against `main`, small, one slice of the plan. The pull request ticks the slice off in the plan.
- The description has three fixed parts and a link to the plan slice:
  - **Summary:** what changed and why.
  - **Verification:** which command ran, with its output.
  - **Open points:** what is not done, not verified or left to the user.
- The user merges, never a session.

### 4.3 Parallel sessions

- Every writing session has its own worktree and branch. Read-only sessions may share a checkout.
- Which stages may run in parallel is fixed by design section 9: only the look probe next to stage 1 or 3. Within its stage the plan decides. It puts the slice that fixes the interfaces first; that slice lands alone and before all others. After that the plan marks the slices that may run at the same time and the files or directories each of them owns.
- Several sessions may write in the same building block (`packages/rules`, `apps/server` and so on) as long as their files do not overlap. A session stays inside the files of its slice.
- Shared files are changed by one session at a time: `CLAUDE.md`, this document, the glossary, the design document, root configuration, the lockfile. A parallel session that needs a change there reports it instead of making it. The one exception is the plan: every session ticks off its own slice there and changes nothing else.
- Landing happens one after the other. A session that wants to land first brings the current `main` into its branch and verifies again.
- Hand-overs go through the plan and the pull request description or closing commit, not through a session's memory.
- No session touches another session's branch. All worktrees share the stash, so a session uses a WIP commit instead of `git stash`.

**Reason:** The user approves the plan anyway, so parallel work is steered at the one place the user already looks at.

### 4.4 Landing on the direct path

This applies once the direct path is switched on (section 3.6). The landing script and the landing audit follow with stage 1.

1. The session brings the current `main` into its branch: by rebasing before the first push, by merging afterwards.
2. Verification, code review by a fresh subagent and, where it applies, the feel-good review run locally.
3. The last commit of the slice ticks the slice off in the plan. Its message carries the same three parts as a pull request description: Summary, Verification, Open points. If `main` has to be brought in again afterwards, the merge commit repeats the Verification part.
4. The session pushes the branch. The verification command runs on GitHub, independent of the session.
5. When the check run is green, the landing script advances `main` to exactly that commit.

The landing script is the only way a session moves `main`. It is always the version on `main`, as is the file with the protected paths. It refuses when

- the check run for this commit is not green,
- the change touches a protected path, which includes a plan change beyond ticking off the own slice,
- the change removes or changes lines in existing test files,
- `main` cannot simply be advanced to the commit, because it has moved in the meantime.

A raw push to `main` stays forbidden. Because `main` only ever advances to a commit that was verified on GitHub as it is, `main` always points at a verified commit.

**Landing audit:** The audit is a script that follows with stage 1. At the close of every stage it lists all commits on `main` since the last close that touch a protected path or change an existing test. The session runs it and puts its unedited output into the landing report; the user can run it too. Each listed commit must come from a pull request the user merged. One that does not is a violation: the session reports it at once and opens a pull request that takes it back, and only the user decides whether it stays. This is the handling of a violation, not a third path to `main`.

**Reason:** The audit does not prevent a violation, but it makes sure one is noticed. Before the public launch a violation reaches at most the repository and a test environment.

## 5. Permissions

`.claude/settings.json` is checked in and applies to every session in this repository.

| Level | What |
|---|---|
| Without asking | Git read commands (status, diff, log, show), creating and switching branches, `git add`, `git commit`, `git fetch`; GitHub read commands (viewing pull requests, checks and runs); the project scripts for verification, type check, lint, format and tests, `npx --no vitest`, `npx --no biome` (`--no` never fetches a package that is not installed), `npm ci`. |
| With asking | `git push`; creating, editing, commenting on, reviewing, closing or reopening a pull request; everything with `gcloud` and `firebase`; adding, updating or removing dependencies (`npm install`, `npm i`, `npm add`, `npm update`, `npm uninstall` and their aliases). |
| Never | Force push, push to `main`, merging a pull request, reading secret files (`.env`, `.env.*`, key and certificate files, a `secrets/` folder). |

Rules are evaluated in the order deny, ask, allow. A personal allow rule therefore cannot lift an ask or deny rule of this file.

Personal settings belong in `.claude/settings.local.json`, which is excluded through `.gitignore`. `.claude/worktrees/` is excluded as well.

### 5.1 Known limits

The deny rules match command text. According to the Claude Code documentation they are not a security boundary:

- A force push in an unusual spelling is not caught, for example `git push origin +main` or `git -C . push -f`. The rule shapes for force pushes are derived from the documented matching rules; the documentation gives no example for them.
- A read rule covers Claude's file tools and commands it recognizes, such as `cat`, but not every script that opens the file itself.
- Of the ways to push to `main`, only `git push origin main` and the form with `HEAD:main` are denied today. Other forms, such as `<branch>:main` or `-u origin main`, fall under "with asking".
- `gh api` can merge a pull request or move a branch and is covered by no rule; it falls under the default prompt.
- Allow rules cannot tell which branch a commit lands on. "Never commit on `main`" is a rule in `CLAUDE.md`, not a technical lock.

Branch protection on GitHub (section 8) helps only in part. In a personal repository it cannot restrict pushes by file path, and by default it does not apply to the repository's admin. Sessions push with the user's credentials, so GitHub cannot tell a session from the user.

The lock around the protected classes (section 3.5) is therefore an agreement, backed by the landing script and the landing audit (section 4.4). The user decided on 2026-12-14 against a separate GitHub identity for sessions and against moving the repository into an organization for now. A harder lock is to be looked at before the public launch (section 8).

### 5.2 Changes with the direct path

Nothing changes in `.claude/settings.json` today. When the direct path is switched on (section 3.6), the same pull request changes the permissions:

- pushing a work branch (`claude/...`) moves from "with asking" to "without asking"; the rule must not match a push that names another target branch,
- running the landing script is allowed without asking,
- every other way of pushing to `main` is put under "never" as far as command text allows, including the forms named in section 5.1,
- merging a pull request stays under "never".

The principle shifts with it. Today nothing leaves the machine unseen. With the direct path, nothing reaches a protected class or real players unseen.

### 5.3 Hooks

Exactly one: after every `Edit`, `MultiEdit` or `Write`, `.claude/hooks/format.mjs` runs Biome's formatter on the changed file. Files Biome does not format (Markdown, files outside the project) are left alone, and the hook never blocks a change. Hooks are read when a session starts, so a session that changes the hook sees the change only in its next session.

**Reason:** Formatting is cheap and deterministic. Tests, type check and validation run as one verification command that is mandatory before every done report, which keeps every turn fast.

## 6. Helpers under `.claude/`

| Helper | When | Purpose |
|---|---|---|
| `feel-good-reviewer` (subagent) | now | Reviews plans, rule changes, content and player-facing text against the seven promises, the feel-good limits and the list "What the game deliberately is not". Reports each violation with location, the rule it breaks, the reason and a suggestion, plus soft risks. Has read tools only and changes nothing. |
| Balancing skill | stage 1 | How to run the long-run simulation and read its report against design section 8; which starting values may move and which limits are fixed. |
| Theme pack skill | stage 7 | "How a theme pack is made", together with the guide that stage 7 requires. |

The feel-good reviewer cannot run commands. Whoever calls it names the files or sections to review, or includes the diff in the request.

Deliberately not planned:

- A skill for pack validation or translation completeness. The validator checks both and runs in the verification command.
- Custom slash commands. So far none would carry recurring work.

## 7. What follows with later stages

Tick an item off in the pull request that delivers it.

**Stage 1**

- [x] package manager and project scaffold
- [x] scripts for test, lint, format and type check (the build script moved to stage 3)
- [ ] the single verification command (type check, lint, format check, unit tests, validator over all packs)
- [x] allow rules for these scripts in `.claude/settings.json`
- [x] ask rule for adding dependencies
- [x] formatting hook
- [x] section "Commands" in `CLAUDE.md`
- [ ] balancing skill
- [ ] check run on GitHub: the verification command on every pushed branch and every pull request
- [ ] file with the protected paths, including the paths stage 1 adds
- [ ] landing script with path check and test rule
- [ ] landing audit
- [ ] one real trial: GitHub accepts advancing `main` to a commit whose check run passed on a work branch
- [ ] first feel-good review on the approval path, report shown to the user
- [ ] permission changes for the direct path (section 5.2)
- [ ] the user switches the direct path on; status in section 3.6 and in `CLAUDE.md` updated

**Stage 3**

- [ ] build script: nothing is built before stage 3 (moved here from stage 1)
- [ ] deployment to the environment real players use gets its own trigger that only the user pulls; `main` deploys automatically to a test environment at most. This changes design section 6.8 and stage 3 in design section 9 (scope and "Done when"). Both are changed in the pull request of the stage 3 plan, with the user's approval. Until then no deployment is set up.
- [ ] exact ask and deny rules for Google Cloud and Firebase, including deployment and data deletion
- [ ] emulator commands
- [ ] handling of secrets, including how example environment files are named so that the read rule for `.env.*` does not block them
- [ ] verification command extended by server tests against the Firestore emulator

**Stage 4**

- [ ] verification command extended by browser runs

**Stage 7**

- [ ] theme pack skill

## 8. Deliberately open

These are the user's decisions or settings. The harness does not make them.

- **Branch protection for `main` on GitHub:** Until the direct path is switched on: require a pull request and forbid force pushes. At switch-on: replace the pull request requirement by required green check runs, because requiring a pull request would block the direct path. Not set up by the harness.
- **Merge method on the approval path:** squash merge is recommended. Pull request 1 was merged with a merge commit. On the direct path `main` receives the small commits of a slice as they are.
- **Harder lock for the protected classes:** to be looked at before the public launch, for example by moving the repository into a GitHub organization. Whether path restrictions are available there in the user's plan is not verified.
- **Dependencies:** whether upgrading an existing dependency or a change of the lockfile alone counts as protected. Until the user decides, it counts (section 3.5).
- **Superpowers plugin:** not installed or required by the repository (section 3.2).
- **Legal review before the public launch:** part of the roadmap, not of the harness.

## 9. Decisions

| Topic | Decision | Reason |
|---|---|---|
| Scope | stable core now, the rest with the stage that provides the tools | nothing points at tools that do not exist |
| Language | English for everything in the repository; chat with the user in German | one written language; the glossary aligns code and game languages |
| Existing documents | translated in one separate commit, content unchanged | the documents follow their own rule from the start |
| Workflow | own rules, Superpowers skills as preferred tools | holds without the plugin and across plugin versions |
| Tests | test-driven for logic; human judgment for look and sound; validator for content data | protects the rules module without empty tests for graphics |
| Autonomy | local actions free, outward actions ask, a short list never; work branch pushes become free with the direct path | few interruptions; nothing reaches a protected class or real players unseen |
| Hooks | formatting only, from stage 1 | fast turns; verification stays one mandatory command |
| Helpers | feel-good reviewer now, balancing skill with stage 1, theme pack skill with stage 7 | each exists once its recurring work exists |
| Paths to `main` | approval path by pull request for the protected classes, direct path by landing script for everything else (2026-12-14) | the user's merge of every slice was the largest loss of throughput |
| Protected classes | guardrails, harness, security and data, decisions; plus every removal or change of an existing test | on the direct path the tests are the only guards of ordinary code |
| Lock | agreement, landing script and landing audit at the close of every stage; no separate GitHub identity for sessions and no move to an organization for now | GitHub cannot restrict a personal repository by path; before the launch a violation reaches at most the repository and a test environment |
| Deployment | from stage 3, deployment to real players has its own trigger that only the user pulls | a mistake on `main` must not reach a saved game state unseen |
| Parallel work | parallel according to the plan: interfaces first, then slices with their own files | steered at the place the user approves anyway |
| Pull requests | small, against `main`, one slice or its protected part; the plan is the first of a stage | reviewable changes, `main` stays green |
| Location | this living document plus a lean `CLAUDE.md` | reasons stay available without loading them into every session |
