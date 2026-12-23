# Pixel Chicken Farm – Design

As of: 2026-12-02 · Status: draft for review

This document describes what is being built and why. The vision in short form is in the [README](../../../README.md), the player-facing outlook in the [roadmap](../../ROADMAP.md). How the roadmap's milestones are implemented technically is described in section 9.

Revised on 2026-12-15: clarifications from the read-in for stage 1 in sections 2, 3, 4.2, 5, 6 and 9; the reasons are in section 11.

Revised on 2026-12-23: reachable challenge goals (section 5.5) and breeds of later packs (section 3.2); the reasons are in section 11.

All numeric values in section 2 are starting values. They are checked with the long-run simulation in stage 1 and adjusted if necessary; the feel-good limits from section 5.3, by contrast, are fixed.

## 1. Goal and guardrails

Pixel Chicken Farm is a turn-based feel-good game for the browser. The player looks after a small, colorful chicken farm with hippie character. The game is playable forever and grows through free theme packs.

Guardrails against which every later decision is measured:

1. **At most three sessions per day.** Morning, midday, evening, each one to three minutes long.
2. **Nothing is ever lost for good.** No chicken, no level, no farm detail, no badge.
3. **Absence is allowed.** Whoever takes a break finds a slightly sleepy but intact farm and is back to the old state after one or two sessions.
4. **No scarcity, no time pressure.** No shop, no currency, no expiring content, no streak bonuses.
5. **Simple numbers.** The player sees exactly two quantities: the mood of the chickens and the eggs collected.
6. **A closed world.** There is only the player's own farm. It is generated at random and changes only through the choice of chickens and through blossoming with the level.
7. **Joy in the details.** The picture of the farm is the star: many small, loving details to discover.

## 2. Game loop

### 2.1 Farm day and sessions

A farm day begins at 5:00 a.m. in the player's local time and ends at 4:59 a.m. of the following day.

| Session | Unlocks from | Playable until |
|---|---|---|
| Morning | 5:00 a.m. | end of the farm day |
| Midday | 11:00 a.m. | end of the farm day |
| Evening | 5:00 p.m. | end of the farm day |

Unlocked sessions are played in their order. Whoever only arrives at 8 p.m. plays morning, midday and evening one after the other. A session counts as completed when its three routine tasks are done and any event shown has been answered. Each session can be played only once per farm day.

The three routine tasks of a session are done in the order of the table in section 2.2. A tap on a later task does nothing and shows no error.

A session is opened as soon as it is unlocked, the previous session of the farm day is completed and the player is present. Its event is rolled at that moment (section 2.7).

### 2.2 Routine tasks

Every task is a tap on the matching spot in the picture and is acknowledged with a small animation. All tasks can always be completed; there is no supply that could run out.

| Session | Tasks |
|---|---|
| Morning | open the coop · feed · collect eggs |
| Midday | refill the water · visit a chicken · collect eggs |
| Evening | collect eggs · call the chickens in · close the coop |

### 2.3 Mood

Every chicken has one of five moods. The mood is shown as a symbol with a text label, never as a number.

| Step | Mood |
|---|---|
| 1 | grumpy |
| 2 | okay |
| 3 | content |
| 4 | cheerful |
| 5 | blissful |

Rules:

- **Completed session:** Every active chicken rises by one step, at most to "cheerful".
- **Visit at midday:** The visited chicken rises by one step, up to "blissful".
- **New farm day:** "blissful" falls back to "cheerful", "grumpy" rises to "okay". Both extremes therefore last one day at most.
- **Missed farm day** (not a single task completed): Every chicken drops by one step, but never below "okay".
- **One step at most:** The two rules above do not add up. After a missed farm day only the drop applies: "blissful" becomes "cheerful", "grumpy" becomes "okay". No chicken loses more than one step at a change of day.
- **First farm day:** The farm day on which a farm is created never counts as missed.
- **Events:** can raise or lower the mood by one step. Only an event can make a chicken "grumpy".

A new chicken moves in "content", one fetched back from the holiday meadow "okay".

### 2.4 Eggs and nest

When each session unlocks, every active chicken that is not hiding lays eggs into the nest:

| Mood | Eggs per session |
|---|---|
| grumpy | 1 egg with 50 % probability |
| okay, content | 1 egg |
| cheerful | 1 egg, with 20 % a second one |
| blissful | 1 egg, with 40 % a second one |

The nest holds 6 eggs per active chicken (two days' supply). When it is full, nothing more is laid; so nothing "spoils". The task "collect eggs" transfers all nest eggs into the level bar.

### 2.5 Levels

Every collected egg counts one point toward the level bar. Collected eggs are never lost again.

- **Requirement:** Advancing from level L takes `min(12 + 10 · (L − 1), 200)` eggs. From level 20 on the requirement stays at 200.
- **Pace:** Whoever plays all sessions levels up every one to two days at first, and every four to five days in the endless game.
- **Flock slots:** `min(3 + ⌊L / 2⌋, 12)`. The flock starts with 3 slots and reaches the maximum of 12 at level 18.

How a level-up proceeds:

1. The player chooses one of three chickens on offer. Breed and quirk are rolled, the name is a suggestion.
2. If no slot is free, either a chicken of the flock moves to the holiday meadow or the new chicken goes there directly.
3. A new farm detail appears (section 4.2).
4. If the player reaches an unlock level, a new breed joins the pool (section 3.2).

An open choice never expires. Several level-ups at once are worked through one after the other.

### 2.6 Weather

Every farm day has a weather: sunny, cloudy, rain, heat or wind. The server rolls it at the start of the day. The weather tints the scene and is a condition for events; it has no game effect of its own. Starting weights: sunny 35, cloudy 25, rain 15, wind 15, heat 10.

### 2.7 Events

- **Frequency:** When a session is opened (section 2.1), an event occurs with a probability of one third, at most one per session. Nothing is rolled for sessions on missed days.
- **Kinds:** "pleasant" (rainbow, swarm of butterflies, traveling circus) and "hardship" (fox, coyote, heat wave, tornado, downpour). A pleasant event has no answer that lowers a mood, takes eggs or hides a chicken. At least half of the weight in the event deck is "pleasant"; this holds for every situation a draw is made from, that is for every weather and every session.
- **Form:** Every event is a card with two answers. Both are fine and differ only slightly. One of the two is marked as the mild default.
- **Theme:** Every hardship carries a theme – rain, heat, wind or predator. The special traits of breeds and quirks refer to it (sections 3.2 and 3.3).
- **Hardships come with advance warning:** The rooster announces them in one session, the decision follows in the next session of the same farm day and counts as that session's event. Hardships therefore begin only in the morning or at midday. There is at most one per farm day. The advance warning is the event of the session in which the hardship is rolled; nothing else is rolled for that session. In the evening, and after a hardship on the same farm day, only pleasant events are drawn. There are days of rest on which no hardship begins and only pleasant events are drawn: the first farm day of a farm, a farm day that follows a missed farm day, and a farm day at whose start a hardship took effect through the mild default. After a missed farm day the rest lasts until two sessions have been completed, on whichever farm days.
- **Unanswered:** If an event is not answered by the end of the farm day, or the session with the decision is no longer opened, the mild default applies. On a missed farm day (section 2.3) a hardship that was shown but not answered lapses without effect; a pleasant event that was shown is still resolved with its mild default.
- **Worst outcome:** see the feel-good limits in section 5.3.

### 2.8 Absence

While the player is away, the server calculates nothing. At the next visit it catches up in the order of time, farm day by farm day: first the change of day with the mood rule, then the eggs of every unlocked session with the mood of that moment. Weather is rolled only for the farm day of the visit.

- For every completely missed farm day the mood drops by one step, never below "okay".
- Eggs are laid retroactively until the nest is full.
- After three or more missed days the rooster greets the player with a warm welcome card.

Starting from "okay", two completed sessions bring the flock back to "cheerful". No hardship begins before these two sessions are completed (section 2.7), so this holds without exception, as long as no further farm day is missed in between.

## 3. Chickens

### 3.1 Attributes

| Attribute | Description |
|---|---|
| Name | suggestion from the name list of the game language, changeable at any time |
| Breed | look, egg color and a small special trait |
| Quirk | character trait with visible behavior and a small rule |
| Mood | five steps (section 2.3) |
| Story | move-in day, number of eggs laid, the last 30 events experienced (every event resolved while the chicken was in the flock and not hiding) |

### 3.2 Breeds in the base game

| Breed | Available from | Egg color | Special trait |
|---|---|---|---|
| Sussex | start | cream | rain events do not lower its mood |
| Leghorn | start | white | heat events do not lower its mood |
| Orpington | start | light brown | wind events do not lower its mood |
| Marans | level 3 | dark brown | "chocolate eggs" visible in the nest |
| Silkie | level 6 | cream | fluffy plumage, its own petting animation |
| Araucana | level 9 | green-blue | colored eggs visible in the nest |
| Brahma | level 12 | brown | predator events do not lower its mood |
| Padovana | level 15 | white | feather crest, its own animations |

The choice of three at a level-up is drawn from all unlocked breeds. Breeds from packs bring their own unlock level. A farm that has already passed it unlocks the breed at its next level-up.

### 3.3 Quirks in the base game

All quirks have a neutral or positive effect.

| Quirk | Behavior in the picture | Rule |
|---|---|---|
| sleepy | dozes, is the last to come out in the morning | Second egg: never in the morning, double chance in the evening |
| early bird | is already standing at the gate | Second egg: double chance in the morning, never in the evening |
| brave | stands in front of the others | never hides |
| greedy | is first at the trough | Feeding raises the mood by one step immediately (up to "cheerful") |
| cuddly | runs toward the player | A visit raises the mood by two steps |
| laid-back | simply stays put in any weather | Weather events do not lower the mood |
| happy-go-lucky | hops now and then | never becomes "grumpy" |
| curious | inspects every new detail | triggers discoveries in the picture more often (no game effect) |
| dreamy | watches the clouds | stays "blissful" across the change of day, but not after a missed farm day |
| adventurous | roams along the fence | brings back a found egg at midday with 10 % |

The rule types (egg chance, hiding protection, mood bonus, mood protection, found egg, purely cosmetic) are built into the rules module. Which quirk uses which rule type is defined in the content.

### 3.4 Flock, holiday meadow and album

- **Flock:** the active chickens on the farm, at most as many as there are flock slots.
- **Holiday meadow:** holds any number of chickens. They lay no eggs there and have no mood. Swapping is possible at any time and free of charge. A swap exchanges a chicken of the flock for one from the holiday meadow or moves a chicken from the holiday meadow to a free slot. The flock never shrinks, and a hiding chicken cannot be swapped. So there is always a chicken to visit.
- **Album:** shows all chickens with their story, all discovered breeds and all badges.

### 3.5 The rooster

Every farm has its own, randomly generated rooster. He does not count toward the flock, lays nothing and has no mood. He greets the player, delivers advance warnings and pack postcards and is the face of the loading screen.

## 4. Farm

### 4.1 Generation

When the account is created, the server draws a random number. From it and the version number of the generator the whole farm arises; only these two values are stored. As a result the farm looks the same on every device, and later generator versions do not change existing farms.

What varies:

- **Layout** of the fixed building blocks: coop, run, vegetable patch, pond or stream, tree, colorful bus or wagon, fence.
- **Colors:** color palette of the farm, paint of the coop, pattern on the bus.
- **Starting details:** three to five from the detail supply.
- **Farm name:** composed from two word lists (for example "Sunflower Yard", in German "Sonnenblumenhof"). The two word keys are stored so that the name fits in every language.
- **Rooster and starting chickens:** one rooster and three chickens from the starting breeds.

The work is divided: the rules module creates the initial state from the random number (starting chickens, rooster, starting details, farm name). The farm generator turns random number and state into the picture.

At the start the player may look at a different farm up to three times. With the confirmation the farm is fixed.

### 4.2 Blossoming

Every level-up places a detail from the supply at a suitable spot chosen by the generator. The base game ships about 40 details: bunting, wind chime, dreamcatcher, painted stones, paper lanterns, hammock, birdhouse, flower beds, peace sign on the coop door, rainbow flag and more. Packs and challenges refill the supply. Once it is empty, a level-up brings only the new chicken until the next pack delivers details.

Stage 1 delivers the first part of the supply as data: the ten details named here and one special detail per challenge. The rest follows in stage 5 together with the pictures.

### 4.3 Life in the picture

- **Chickens:** peck, scratch, take dust baths, sit on the perch in the evening and show their quirk.
- **Tapping:** A tapped chicken clucks and shows its name and mood.
- **Discoveries:** rare moments without game effect, such as a hedgehog in the evening or a ladybug on the fence.
- **Atmosphere:** Time of day and weather tint the scene.

### 4.4 Rendering

- **Diorama:** The whole farm fits on one screen, seen slightly at an angle from above.
- **Pixel grid:** The scene has a fixed logical size (starting value 256 × 192 pixels, to be confirmed in the look probe) and is scaled up by whole numbers.
- **Layout:** On a phone the controls sit below the picture, on wide screens beside it.
- **Sprites:** live in the project as pixel data with color numbers. Color palettes and attachments (comb, crest, feathered feet) turn them into breeds and variants. Every sprite can later be replaced individually by a drawn version.
- **Accessibility:** Every task is additionally reachable as a normal button and operable by keyboard. Mood is never shown through color alone. Players who have set reduced motion in their system get calmer animations.

### 4.5 Sound and music

Sound belongs to the first rounded version of the game. It makes the farm more alive but is never needed in order to play.

- **Music:** calm, cheerful pieces in an endless loop, one each for morning, midday and evening. When the session changes, the music crossfades.
- **Chickens and rooster:** clucking when tapped and in between, the rooster crows in greeting.
- **Tasks:** a sound of its own for every routine task, such as coop door, feed, water and the egg in the basket.
- **Ambience:** birdsong in the morning, crickets in the evening, rain and wind to match the weather.
- **Signals:** short melodies for event cards, level-up, completed challenge and pack postcard.

Rules:

- **Start:** Sound begins only after the player's first tap, because browsers do not allow it earlier. Music and sounds are then switched on.
- **Controls:** Music and sounds can be adjusted in volume and switched off separately. The setting is stored per device in the browser, not in the account.
- **Background:** When the tab is not visible, the sound pauses.
- **No information through sound alone:** Everything a sound communicates can also be seen in the picture or as text.
- **Origin:** Music and sounds are created in the project and generated in the browser: music as note sequences in chiptune style, sounds as short sound descriptions. As with the sprites, every piece can later be replaced individually by a recorded file.

## 5. Content

### 5.1 Pack format

Breeds, quirks, events, farm details, challenges and name lists are data, not code. The base game is itself the first pack.

A pack is a folder with:

- **Manifest:** identifier, version, activation date.
- **Content:** data files for breeds, quirks, events, details and challenges.
- **Graphics:** pixel data and color palettes.
- **Sound:** note sequences and sound descriptions; optional, a pack without its own sound uses that of the base game.
- **Texts:** one file per language. Content refers only to text keys and contains no visible text itself.

### 5.2 Effects

Event answers are composed from a fixed supply of effects:

| Effect | Meaning |
|---|---|
| Mood | one chicken or all chickens one step up or down |
| Eggs | up to 3 eggs into the nest, as far as it has room, or up to 3 eggs out of the nest, as far as there are any |
| Hiding | one chicken hides for at most three sessions; the sessions of the calendar count, played or not |
| Moment | a small scene in the picture without game effect |

A new event needs no code. Only a new kind of effect would need an extension of the rules module.

### 5.3 Feel-good limits

These limits live in one place in the rules module. The validator rejects every pack that violates them, and the rules module additionally enforces them at runtime.

- An event lowers the mood of a chicken by at most one step.
- At most one chicken hides, and for at most three sessions. A hiding chicken lays no eggs and cannot be visited. Its mood does not change during this time; it returns with its old mood.
- An event takes at most 3 eggs out of the nest. Eggs already collected are untouchable.
- No event removes chickens, levels, details or badges.
- The weight of the pleasant events in the deck is at least 50 %.

How the limits are read:

- **Hiding:** The three sessions are sessions of the calendar. They pass whether the player plays or not, so a chicken is back after one farm day at the latest.
- **Pleasant share:** The 50 % hold for every situation a draw is made from, that is for every weather and every session, and they are checked for every pack on its own. What counts as pleasant is fixed in section 2.7. At runtime the rules module caps the share of hardships in a draw at one half.
- **Where the check lives:** The check of a pack against the limits is part of the rules module and sits next to the limits. The validator of the content building block checks format, text keys and references. The validator command runs both, and a pack passes only if both accept it. The limits cannot be set anywhere.

The validator also checks that every text key is present in all languages and that every referenced graphic and every referenced sound exists.

### 5.4 Delivery of packs

A pack is provided with a release of the game and becomes active for all players from its activation date. It stays forever; packs never remove content. At the first visit after activation the rooster delivers a postcard. The content flows into the existing pools: breeds into the level choice, details into the blossoming supply, events into the event deck, challenges into the challenge supply.

### 5.5 Challenges

Challenges are small voluntary goals spanning several days, for example "Collect 30 eggs", "Experience three rainbows" or "Have five chickens blissful at the same time".

- **One at a time:** Exactly one challenge is active at any time. When it is completed, the player chooses the next one from two suggestions. The first challenge is chosen from two suggestions in the same way. An open choice blocks nothing.
- **Goal types:** Goals are composed from a fixed supply of goal types in the rules module: eggs collected, events experienced, moods at the same time, sessions completed, chickens visited, breeds in the flock. No goal type counts days in a row, and no goal depends on a hardship: a player who comes irregularly rarely meets one (section 2.7). The validator rejects a goal that asks for more chickens than the flock can hold, for more breeds than exist, or for an event that does not exist yet. A new challenge needs no code; only a new goal type would need an extension of the rules module.
- **No deadline:** Challenges never expire, progress is never lost.
- **Reward:** a badge in the album and a special farm detail.
- **One-time:** Every challenge is completed once. When all are done, the display rests until the next pack.
- **Amount:** The base game ships about 15, every pack one to three.

### 5.6 Languages

- **Launch:** German and English.
- **Selection:** is detected from the browser, can be switched and is stored in the account. If a text is missing, English is used.
- **Formats:** Texts use the ICU message format for plural forms; numbers and dates are formatted by the browser to suit the language.
- **Layout:** copes with texts that are a third longer than the English version.
- **Extension:** A new language means new text files and new name lists, no code.

## 6. Architecture

### 6.1 Building blocks

One repository, TypeScript throughout.

| Building block | Location | Responsibility | Depends on |
|---|---|---|---|
| Rules | `packages/rules` | Computes the new state from state, action and point in time. Knows neither network nor database nor clock. Defines the feel-good limits and checks packs against them. | Content |
| Content | `packages/content` | Packs, language files, validator for format, text keys and references | – |
| Farm generator | `packages/farmgen` | Turns random number and generator version into layout, colors and details | Content |
| Server | `apps/server` | Account, game state, runs the rules, stores, serves the website | Rules, Content |
| Web app | `apps/web` | Draws the diorama on canvas, shows texts and controls as HTML, plays sound and music, talks to the server | Rules, Farm generator, Content |

Tools: npm workspaces as package manager, Biome for lint and format, Vite for the web app, Hono on Node for the server, Vitest for tests, Playwright for browser runs. Sound is produced through the browser's Web Audio API, without an additional library.

### 6.2 Interface of the rules

The rules module offers three pure functions:

```ts
// Creates the initial state of a new farm.
createFarm(seed: number, context: RuleContext): FarmState

// Catches up on what has happened since the last visit.
advance(state: FarmState, context: RuleContext): RuleResult

// Performs an action of the player.
apply(state: FarmState, action: Action, context: RuleContext): RuleResult

type RuleContext = { now: Date; timeZone: string; language: string; content: Content }
type RuleResult = { state: FarmState; happenings: Happening[] }
```

The state of the random number generator is part of `FarmState`. Identical inputs therefore always produce identical outputs. `happenings` describes what happened (egg laid, mood risen, event appeared) so that the web app can animate it.

`language` is the game language of the account. The rules module needs it for one thing only: to take name suggestions from the name list of that language. A name is fixed when a chicken moves in. `apply` catches up first, exactly as `advance` does. An action that does not fit the state returns the state unchanged.

Actions: open the coop, feed, collect eggs, refill the water, visit a chicken, call in, close the coop, answer an event, choose a chicken, swap chickens, rename a chicken, choose a challenge.

### 6.3 Flow of an action

1. The player taps a task. The web app plays the animation immediately.
2. The web app sends the action with a unique identifier to the server.
3. The server loads the farm, calls `advance` and then `apply` with its own clock time, and stores.
4. The server responds with the new state and `happenings`. The web app reconciles; the server state wins.

Every task is a request of its own. A closed tab never costs progress.

### 6.4 Time

- **Server clock:** It alone determines farm day and session windows.
- **Time zone:** The browser reports it as an IANA name, it is stored in the account.
- **Change of time zone:** is noted and takes effect from the next farm day.
- **Forward only:** A new farm day begins only when its date lies after that of the current one. That way no session can be played twice.
- **Randomness:** The server rolls; reloading rolls nothing anew.

### 6.5 Interface of the server

| Call | Purpose |
|---|---|
| `POST /api/accounts` | create an account; returns the password once |
| `POST /api/session` | sign in |
| `DELETE /api/session` | sign out |
| `GET /api/farm` | load the farm (catches up first) |
| `POST /api/farm/reroll` | look at a different farm at the start |
| `POST /api/farm/confirm` | confirm the farm |
| `POST /api/farm/actions` | perform an action |
| `PATCH /api/account` | change language or time zone |
| `POST /api/account/password` | generate a new password (signed in only) |
| `DELETE /api/account` | delete account and farm |
| `GET /api/health` | health check |

All other paths serve the web app.

### 6.6 Data in Firestore

| Collection | Content |
|---|---|
| `usernames/{username}` | reference to the account; ensures the uniqueness of the username |
| `accounts/{accountId}` | username, password hash, language, time zone, pending time zone, session version, creation date |
| `farms/{accountId}` | format number, version counter, random number, generator version, level, eggs, nest, flock, details, unlocked breeds, weather, farm day, state of the sessions, open events and choices, challenge, badges, random state, the last 20 action identifiers |
| `farms/{accountId}/meadow/{chickenId}` | chickens on the holiday meadow |

Every save of the farm runs in a transaction and checks the version counter. The holiday meadow is a collection of its own because it grows without end.

### 6.7 Account

- **Username:** 3 to 20 characters from letters, digits, hyphen and underscore; unique regardless of upper and lower case. At sign-up there is a note not to use a real name.
- **Password:** The server generates 16 characters from an alphabet without easily confused characters, displayed in four blocks. It is shown exactly once and stored only as an Argon2id hash.
- **Session:** a signed cookie (HttpOnly, Secure, SameSite=Lax), valid for 180 days and extended on use. It contains account and session version.
- **Protection:** Failed sign-ins are counted per username and slowed down with a growing waiting time.
- **Safeguard against password loss:** The sign-in form works with password managers. After sign-up the player can download a "farm letter" with their access details; it is created in the browser. Whoever is signed in can generate a new password; that raises the session version and signs out all other devices.
- **No reset:** Without a password and without a signed-in device, the farm cannot be recovered in the first version. This is a deliberate decision and is stated clearly at sign-up.
- **Deletion:** "Delete farm and account" removes all data of the account.

### 6.8 Operations

- **Google Cloud:** a dedicated project with one Cloud Run service and Firestore, both in the region `europe-west3` (Frankfurt).
- **One service:** The server serves API and web app from the same origin.
- **Secrets:** The signing key for cookies lives in Secret Manager.
- **Deployment:** automatic from the main branch via Cloud Build, after all tests have passed.
- **Cost without players:** The service scales down to zero. The first request after a pause can take one to two seconds; the web app shows the loading screen with the rooster for that long.
- **Local:** Development and tests run against the Firestore emulator.

### 6.9 Data protection

- **Stored:** username, password hash, language, time zone, game state and timestamps. In addition there are technical logs of the platform, which may contain IP addresses.
- **Not included:** email addresses, analytics tools, advertising, scripts or fonts from third parties.
- **Legal review:** Usernames and logs are also personal data within the meaning of the GDPR. Before the public launch, privacy policy, legal notice, the classification of the cookie, log retention and the handling of underage players must be reviewed by a qualified person. This document does not replace that review.

## 7. Error cases

Principle: data is stored only on success.

| Case | Behavior |
|---|---|
| Network gone | Friendly note ("The rooster can't reach the farm right now"), automatic retry. The action identifier prevents a repeated action from counting twice. |
| Two devices at once | The version counter does not match; the second device silently loads the current state and shows it. |
| Tab open across the day boundary | The server reports the new farm day; the web app switches over with a short morning animation. |
| Action does not fit the state | The server rejects it and sends the current state; the web app shows it without an error message. |
| Username taken | Note with two free suggestions. |
| Sign-in wrong or slowed down | Clear, friendly message with the waiting time. |
| Server error | General note, nothing is lost, retry possible. |
| Older game state | The format number triggers a step-by-step conversion on loading. |

## 8. Tests

- **Rules:** fast unit tests for every rule; the largest share of the tests.
- **Long-run simulation:** one year of play for several player types (all sessions daily, evenings only, weekends only, two-week break). Hard conditions:
  - No chicken is lost, collected eggs and level never decrease.
  - Absence never pushes the mood below "okay".
  - After a break, two completed sessions are enough to reach "cheerful".
  - The level pace of the daily player is four to five days in the endless game.
  - At most one hardship per farm day, at most one event per session.
- **Content:** The validator runs over all packs in the tests.
- **Farm generator:** The same random number and version produce the same farm; a thousand random farms without overlaps and without building blocks outside the picture.
- **Server:** flows against the Firestore emulator: sign-up, sign-in, slow-down, action, action sent twice, version conflict, day boundary, time zone change, new password, deletion.
- **Web app:** a few runs in a real browser in both languages, for example sign-up through to the first completed morning session.
- **Sound:** Every sound referenced in the content can be generated. A browser run with sound switched off passes unchanged, and the control setting survives a reload. Whether music and sounds sound good is decided by a human listening.

## 9. Stages

The project is implemented in seven stages. Each corresponds to a milestone of the [roadmap](../../ROADMAP.md), gets its own implementation plan under `docs/superpowers/plans/` and ends with a presentable result. The stages build on one another; only the look probe is independent and can run in parallel to stage 1 or 3.

### Stage 1: Game core

Roadmap milestone "The rules of the game are set".

**Scope:**
- project scaffold with `packages/rules` and `packages/content` (6.1)
- farm day, sessions, routine tasks, mood, eggs, nest, levels, weather (2.1–2.6)
- events with advance warning, effects and feel-good limits (2.7, 5.2, 5.3)
- absence and catching up (2.8)
- chickens, quirks, flock, holiday meadow, challenges (3, 5.5)
- pack format and validator (5.1, 5.3)
- base game content as data: 8 breeds, 10 quirks, a first event deck, about 15 challenges, the first farm details (4.2), texts in German and English
- long-run simulation (8)

**Done when:**
- all rules are covered by unit tests,
- the long-run simulation meets all conditions from section 8,
- the validator accepts the base game and rejects a deliberately too harsh test event,
- the starting values from section 2 are confirmed or adjusted with reasons.

### Stage 2: Look probe

Roadmap milestone "A first look at the farm". It clarifies the biggest risk of the vision early: whether the pixel art generated in the project has enough charm.

**Scope:**
- format for sprites as pixel data with color palettes (4.4)
- a fixed diorama: coop, fence, tree, colorful bus, rooster, two chickens of different breeds, five farm details
- simple animations: pecking, walking, blinking
- two atmospheres: morning and evening

**Done when:**
- the diorama is displayed crisply and scaled by whole numbers on phone and desktop,
- the size of the pixel grid is fixed,
- a decision on the style has been made: carry on, sharpen, or plan for drawn graphics.

The code of the look probe is an experiment. What of it lives on in stage 5 is decided there.

### Stage 3: Server and account

Roadmap milestone "Your farm is yours". Prerequisite: stage 1.

**Scope:**
- `apps/server` with all calls from 6.5
- account: username, generated password, session, sign-in slow-down, new password, deletion (6.7)
- game state in Firestore with version counter and action identifiers (6.6)
- time: server clock, time zone, day boundary (6.4)
- farm random number and re-rolling at the start (4.1)
- error cases on the server side (7)
- Google Cloud project: Cloud Run, Firestore, Secret Manager, automatic deployment (6.8)

**Done when:**
- the server tests pass against the Firestore emulator,
- the service runs in Google Cloud and is deployed automatically from the main branch,
- an account can be created and a complete farm day can be played through the API.

### Stage 4: Playable web app

Roadmap milestone "The first playable farm". Prerequisite: stage 3.

**Scope:**
- `apps/web` with placeholder graphics
- sign-up with farm choice, password display and farm letter; sign-in; settings
- all flows: three sessions, event cards, level-up, holiday meadow, album, challenges
- both languages, switchable (5.6)
- error cases on the web app side, loading screen (7)
- accessibility: buttons, keyboard, reduced motion (4.4)

**Done when:**
- the browser runs pass in both languages,
- a human can play for several days in a row on phone and desktop without running into a gap.

### Stage 5: Happy Farm build-out

Roadmap milestone "The Happy Farm blossoms". Prerequisite: stages 2 and 4.

**Scope:**
- `packages/farmgen`: layout, color palettes, rendering of farm name and rooster (4.1)
- all sprites: 8 breeds, rooster, building blocks, about 40 farm details
- behavior of the chickens by quirk, tap reactions, discoveries (4.3)
- times of day and weather in the picture
- animations for tasks, events, level-up and blossoming

**Done when:**
- the same random number produces the same farm and a thousand random farms are generated without errors,
- every breed, every quirk and every detail is recognizable in the picture,
- the placeholder graphics have been replaced completely.

### Stage 6: Sound and music

Roadmap milestone "Sound and music". Prerequisite: stage 5. With this stage the first rounded version is done.

**Scope:**
- sound generation in the browser for note sequences and sound descriptions (4.5)
- format for sound in the pack, checking by the validator (5.1, 5.3)
- three pieces of music for morning, midday and evening with crossfading
- sounds for chickens, rooster, all routine tasks, ambience and signals
- controls for music and sounds, storage per device, pause in the background

**Done when:**
- every task, every event and every level-up is audible,
- the game is playable unchanged with sound switched off,
- a decision on the sound has been made: carry on, sharpen, or plan for recorded pieces.

### Stage 7: First theme pack

Roadmap milestone "The first theme pack". Prerequisite: stage 6.

**Scope:**
- a small pack: one or two breeds, about five events, one to three challenges, a few farm details, texts in both languages
- activation on the date and postcard from the rooster (5.4)
- a short guide "How a pack is made" in the repository

**Done when:**
- the pack consists only of content files,
- the validator accepts it,
- existing game states receive it after activation without conversion.

## 10. Not in the first version

- seasons
- password reset
- further languages and scripts with a different writing direction
- paid packs
- reminder notifications
- other players, leaderboards, visits to other farms
- building, decorating or rearranging by the player

## 11. Decisions

| Topic | Decision | Reason |
|---|---|---|
| Turn rhythm | Sessions unlock by local time and can be caught up until the end of the day | daily rhythm without punishing everyday life |
| Session | routine without scarcity plus at most one decision | relaxed, but never mere clicking through |
| Numbers | mood and eggs, no shop | simple statistics, nothing can "go broke" |
| Level reward | breeds, flock slots, blossoming | progress without building |
| Chickens | individuals with names and character | attachment and joy in the details |
| Losses | never permanent | feel-good |
| Full flock | swap with the holiday meadow | small flock, endless collection |
| Absence | gentle decline with a floor | noticeable, never punishing |
| Packs | free, permanent, pure content | no payment system, no fear of missing out |
| Game state | account and server from the start | across devices, reliable server time |
| Sign-in | username and a generated password shown once, no reset | no email address needed |
| Languages | German and English | can be checked by ourselves, extensible |
| Rendering | pixel-art diorama on one screen | works on phone and desktop |
| Graphics | generated in the project, individually replaceable | no licensing questions, ideal for random farms |
| Sound and music | part of the first rounded version; generated in the project, individually replaceable | belongs to the feel of the game; same path as for the graphics |
| Hosting | Google Cloud, dedicated project, EU region | requirement; data location EU |
| Architecture | TypeScript throughout, the server runs the rules | rules exist only once and are easy to test |
| Task order | the routine tasks of a session have a fixed order (2026-12-15) | a small ritual and a coherent picture; nothing can be tapped wrong |
| Change of day | at most one step down per change of day; "dreamy" protects only at an ordinary change of day (2026-12-15) | the gentler reading, and easy to explain |
| Hiding | the sessions of the calendar count (2026-12-15) | back after a day at the latest, also for players who come rarely |
| Pleasant share | at least half in every situation and in every pack; a pleasant event has no lowering effect (2026-12-15) | the limit cannot be bypassed through weather conditions or through a label |
| Limit check | the check of packs against the limits lives in the rules module; the content validator checks format, text keys and references (2026-12-15) | content depends on nothing, and the limits cannot be set anywhere |
| Flock | never shrinks; a swap exchanges two chickens or fills a free slot (2026-12-15) | there is always a chicken to visit |
| Challenges | the first one is chosen from two; goals come from a fixed supply of goal types, none of which counts days in a row or depends on a hardship (2026-12-15) | same pattern as the effects; no streaks; every goal can be reached in every rhythm of play that includes all three sessions |
| Reachable goals | the validator rejects a goal that asks for more chickens than the flock can hold, for more breeds than exist, or for an event that does not exist yet (2026-12-23) | one challenge is active at a time and cannot be put aside; an unreachable one would end the challenges for that farm |
| Breeds of later packs | a farm that has already passed the unlock level unlocks the breed at its next level-up (2026-12-23) | packs are for everyone; nobody misses anything |
| First farm day | never counts as missed (2026-12-15) | a new player does not meet the absence rule without having been away |
| Missed day and events | on a missed farm day a hardship shown but not answered lapses; a pleasant event still takes effect (2026-12-15) | a missed day costs one mood step and nothing else, and takes nothing nice away |
| Days of rest | no hardship begins on the first farm day, after a hardship that took effect by default, or after a missed farm day until two sessions are completed (2026-12-15) | a first visit and a return are never met with a hardship; "breaks are allowed" holds without exception |
| Farm details in stage 1 | the ten named details plus one per challenge as data, the rest with stage 5 (2026-12-15) | names follow the pictures |
| Rain hardship | the first event deck has a downpour (2026-12-15) | the special trait of the Sussex needs a rain event |
| Name suggestions | the rules module receives the game language (2026-12-15) | a name is fixed when a chicken moves in |
| Tooling | npm workspaces and Biome (2026-12-15) | no extra installation; one tool for lint and format |
