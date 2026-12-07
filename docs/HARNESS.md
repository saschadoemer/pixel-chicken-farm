# Harness for agentic development

As of: 2026-12-07

This document defines how Claude Code sessions work in this repository: which rules apply, why they were chosen, what is automated and what is deliberately left for later. It is a living document. Every stage updates the table in section 7.

The short, binding version that every session loads is [`CLAUDE.md`](../CLAUDE.md). When the two disagree, fix both in the same pull request.

"Harness" means the working basis for sessions. It is not part of the game.

## 1. Scope

**Decision:** The harness fixes the stable core now and defers everything that needs commands.

Fixed now: guardrails, language, workflow per stage, Git conventions, permissions for Git and GitHub, the feel-good reviewer. Deferred: everything that depends on the project scaffold, such as scripts, hooks and skills that call them (section 7).

**Reason:** There is no scaffold yet. Skills, hooks or commands written now would point at tools that do not exist and would be rewritten in stage 1.

## 2. Language and terms

**Decision:** Everything in the repository is English with American spelling: documents, plans, code, identifiers, comments, test names, commits, pull request titles and descriptions, and the harness files.

- The only exception is the German language files and name lists of the game. The game ships in German and English.
- Sessions talk to the user in German.
- The binding terms are in [`GLOSSARY.md`](GLOSSARY.md), with the German term for the German language file. New domain terms are added there in the same pull request that introduces them.
- The roadmap stays player-facing. It describes what players get and names no technology. Technical detail belongs in the design document.

**Reason:** One language for everything that is written keeps identifiers, documents and reviews consistent. The glossary keeps code and both game languages aligned.

README, roadmap and design document were translated from German on 2026-12-07 without changing content.

## 3. Workflow per stage

The project is built in the seven stages of design section 9. Each stage runs through the same steps.

| Step | What happens | Approval |
|---|---|---|
| 1. Read in | Read the stage in design section 9 and the sections it names. Open design questions are settled with the user and recorded in the design document (section 11) before any code depends on them. | – |
| 2. Plan | Implementation plan under `docs/superpowers/plans/`, named `YYYY-MM-DD-stage-N-<name>.md`. It cuts the stage into slices, each with its tests and its own done criterion, and says which slices may run in parallel. The plan is the first pull request of the stage. | the user approves the plan |
| 3. Implement | Slice by slice, one branch and one pull request each, small commits. Completed plan steps are ticked off in the same pull request. | – |
| 4. Review | Verification passed; code review by a fresh subagent; feel-good review whenever rules, content or player-facing text are touched. Findings are fixed or named as open. | – |
| 5. Pull request | Against `main`, with Summary, Verification and Open points. | the user merges |
| 6. Close the stage | Every "Done when" item of the stage is ticked off with evidence. Judgments on look, sound and feel are the user's. Roadmap status and section 7 of this document are updated. | the user declares the stage done |

**Reason for the small slices:** The user reviews manageable changes, `main` stays green, and parallel sessions rarely collide.

### 3.1 Design questions

The design document is the specification. A session that meets a question the design does not answer, or a starting value that turns out wrong, does not decide alone. It asks the user: one question at a time, as a choice with a recommendation. The answer goes into the design document, with the reason in section 11.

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
- If the implementation deviates from the design, for example adjusted starting values, the design document is updated in the same pull request. New domain terms are in the glossary.
- Whatever is not done or not verified is stated explicitly. No done report without evidence.

Until the verification command exists, a document change is verified by checking that links resolve and that nothing contradicts README, roadmap or design document.

## 4. Git

### 4.1 Branches and commits

- Never work on `main`. Every slice gets its own branch, cut from current `main`.
- Branch names as the app assigns them: `claude/<short-topic>-<id>`.
- Building on an unmerged branch only when unavoidable, and then it is stated in the pull request.
- Commits are English and imperative, with one sentence as the subject and no type prefix, for example `Add vision, design spec and roadmap`. One logical change per commit. The body explains the why when it is not obvious.
- Nothing is rewritten after a push. Fixes from a review are new commits.

### 4.2 Pull requests

- Always against `main`, small, one slice of the plan.
- The description has three fixed parts and a link to the plan slice:
  - **Summary:** what changed and why.
  - **Verification:** which command ran, with its output.
  - **Open points:** what is not done, not verified or left to the user.
- The user merges, never a session.

### 4.3 Parallel sessions

- Every writing session has its own worktree and branch. Read-only sessions may share a checkout.
- Only one session at a time writes to a building block (`packages/rules`, `apps/server` and so on). The plan says which slices may run in parallel. By design this is at first only the look probe next to stage 1 or 3.
- Shared files are changed by one session at a time: `CLAUDE.md`, this document, the glossary, the design document, root configuration, the lockfile. A parallel session that needs a change there reports it instead of making it.
- Hand-overs go through the plan and the pull request description, not through a session's memory.
- No session touches another session's branch. All worktrees share the stash, so a session uses a WIP commit instead of `git stash`.

## 5. Permissions

`.claude/settings.json` is checked in and applies to every session in this repository.

| Level | What |
|---|---|
| Without asking | Git read commands (status, diff, log, show), creating and switching branches, `git add`, `git commit`, `git fetch`; GitHub read commands (viewing pull requests, checks and runs). |
| With asking | `git push`; creating, editing, commenting on, reviewing, closing or reopening a pull request; everything with `gcloud` and `firebase`. |
| Never | Force push, push to `main`, merging a pull request, reading secret files (`.env`, `.env.*`, key and certificate files, a `secrets/` folder). |

Rules are evaluated in the order deny, ask, allow. A personal allow rule therefore cannot lift an ask or deny rule of this file.

Personal settings belong in `.claude/settings.local.json`, which is excluded through `.gitignore`. `.claude/worktrees/` is excluded as well.

### 5.1 Known limits

The deny rules match command text. According to the Claude Code documentation they are not a security boundary:

- A force push in an unusual spelling is not caught, for example `git push origin +main` or `git -C . push -f`. The rule shapes for force pushes are derived from the documented matching rules; the documentation gives no example for them.
- A read rule covers Claude's file tools and commands it recognizes, such as `cat`, but not every script that opens the file itself.
- Allow rules cannot tell which branch a commit lands on. "Never commit on `main`" is a rule in `CLAUDE.md`, not a technical lock.

The reliable protection for `main` is branch protection on GitHub (section 8).

### 5.2 Hooks

None for now. With stage 1 exactly one hook is added: formatting after every file change, once the formatter is chosen.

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

- [ ] package manager and project scaffold
- [ ] scripts for test, lint, format, type check and build
- [ ] the single verification command (type check, lint, format check, unit tests, validator over all packs)
- [ ] allow rules for these scripts in `.claude/settings.json`
- [ ] ask rule for adding dependencies
- [ ] formatting hook
- [ ] section "Commands" in `CLAUDE.md`
- [ ] balancing skill
- [ ] decision in the stage 1 plan: does the verification command already run on every pull request on GitHub?

**Stage 3**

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

- **Branch protection for `main` on GitHub:** require a pull request, forbid force pushes. Not set up by the harness.
- **Merge method:** squash merge is recommended so that `main` has one commit per slice. Pull request 1 was merged with a merge commit.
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
| Autonomy | local actions free, outward actions ask, a short list never | few interruptions, nothing leaves the machine unseen |
| Hooks | formatting only, from stage 1 | fast turns; verification stays one mandatory command |
| Helpers | feel-good reviewer now, balancing skill with stage 1, theme pack skill with stage 7 | each exists once its recurring work exists |
| Pull requests | several small ones per stage, against `main`; the plan is the first | reviewable changes, `main` stays green |
| Location | this living document plus a lean `CLAUDE.md` | reasons stay available without loading them into every session |
