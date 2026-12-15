# Pixel Chicken Farm

A feel-good game for the browser: your own small, colorful chicken farm, three short visits a day, playable forever.

> **Status:** The vision and the design are in place. Implementation has not started yet – see the [roadmap](docs/ROADMAP.md).

## The vision

Somewhere between sunflowers and a brightly painted bus lies a small farm that belongs only to you. In the morning you open the coop, at midday you look in on your chickens, in the evening you call them inside. Each visit takes a minute or two and leaves you with a smile.

Pixel Chicken Farm is a **Happy Farm**: hippie character, bold colors, bunting, wind chimes, a dreamcatcher on the coop door. The picture of the farm is full of small details that you only discover bit by bit – a hedgehog that drops by in the evening, a chicken taking a dust bath, a ladybug on the fence. There is quiet clucking, the rooster crows to greet you, and a calm melody accompanies the day.

There is nothing to win and nothing to lose. There is only your farm, your chickens and a rooster who is glad when you come.

## Our promises to the players

Every decision in the project is measured against these seven sentences:

1. **Three visits a day are enough.** Morning, midday, evening. There is nothing more to do, and the game doesn't want more from you.
2. **Nothing is ever lost for good.** No chicken dies or disappears. No level, no detail, no badge is ever taken away from you.
3. **Breaks are allowed.** After a week's vacation your chickens are a little sleepy, nothing more. A visit or two, and everything is as it was.
4. **No scarcity, no time pressure.** No shop, no currency, no expiring offers, no streaks that can break.
5. **Two numbers are enough.** The mood of your chickens and the eggs you collect.
6. **Your farm is your world.** No leaderboards, no neighbors, no comparison.
7. **A feast for the eyes.** Every new level makes the farm blossom a little more.

## A day on the farm

The farm day follows your local time. Visits you missed can simply be caught up on the same day.

| Visit | From | What you do |
|---|---|---|
| Morning | 5 a.m. | Open the coop, feed, collect eggs |
| Midday | 11 a.m. | Refill the water, visit a chicken, collect eggs |
| Evening | 5 p.m. | Collect eggs, call the chickens in, close the coop |

Now and then the routine is joined by an **event**: a rainbow over the coop, a traveling circus at the fence – or fox tracks that the rooster warns you about in good time. Every event puts a small decision in front of you with two answers, neither of which is wrong. Fox, coyote, heat and tornado stay mild as well: at worst a chicken hides for a day or a few eggs are missing from the nest.

## The chickens

Every chicken is an individual. It has

- a **name** that you give it,
- a **breed** with its own look and its own egg color – from the Sussex to the fluffy Silkie to the Araucana with its green-blue eggs,
- a **quirk** such as sleepy, brave, greedy or dreamy, which shows in its behavior,
- a **mood** from grumpy to blissful,
- a **story** that you can read in the album.

Chickens in a good mood lay more eggs. That is all you need to know about the game system.

## The farm

Every farm is **generated at random** when you start: where the coop, the pond, the vegetable patch and the colorful bus stand, which colors they wear, what the farm is called and which rooster lives there. No two farms are alike.

You cannot rebuild it. It changes in two ways: through the **chickens you choose**, and by **blossoming on its own** with every level – a hammock here, a few paper lanterns there.

## Growing without end

- **Levels:** Collected eggs fill the level bar. At every level-up you choose one of three new chickens, and the farm gains a new detail.
- **Breeds:** New breeds join the selection little by little as you level up.
- **Holiday meadow:** The flock on the farm stays manageable, twelve chickens at most. All the others are on vacation on the holiday meadow and can be swapped back at any time. That way your collection grows without end.
- **Challenges:** Small voluntary goals without a deadline, such as "Experience three rainbows". The reward is a badge and a special farm detail.
- **Theme packs:** Free packs with new breeds, events, details and challenges arrive regularly. They stay forever; nobody misses anything.

## For players all over the world

The game launches in German and English and is built so that every further language is only a translation. The farm day follows each player's local time.

All you need to play is a username. The game generates the password itself and shows it once; no email address is required.

## What the game deliberately is not

- not a building game – nothing is built, bought or rearranged
- not an economy game – there is no currency and no trading
- not a competition – there are no other players
- not a time sink – after three visits the day is done

## Technology in brief

| Area | Decision |
|---|---|
| Language | TypeScript throughout |
| Game rules | a separate, pure module; the server runs it authoritatively |
| Rendering | pixel-art diorama on canvas, texts and controls as HTML |
| Graphics | generated in the project as pixel data, individually replaceable |
| Sound and music | generated in the project and played in the browser, individually replaceable |
| Content | breeds, events, details and texts as data packs |
| Server | one service on Google Cloud Run |
| Data | Firestore, EU region |

A validator makes sure that no pack breaks the feel-good promises: events that would be too harsh are not accepted in the first place.

## Documents

- [Roadmap](docs/ROADMAP.md) – what is planned: seven milestones from the rule set to the first theme pack
- [Design document](docs/superpowers/specs/2026-12-02-pixel-chicken-farm-design.md) – rules, content, architecture, tests and technical stages in detail
