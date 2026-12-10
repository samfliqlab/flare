A romance visual novel where dates are the core loop and the outfits you pull change how each date goes.

- **Format:** visual novel, one guy per timeline + main timeline (Flare has four timelines in one story), no free chat in the prototype.
- **Structure:** stories run in **seasons**. Each season is a run of episodes and ends at a chemistry gate. Stories are long, with plenty of choices between levels so players have more chances to convert.
- **Dates:** just player and guy. Dates show who the characters are.
- **Home setup:** only at story moments that make sense (moving in together, designing his office). Small chemistry boost. Not tied to dates.
- **Tone:** the chemistry system raises the stakes, with a softcore vibe.

## Core loop

Every episode runs the same loop, and five episodes make up a season.

1. **Story:** visual novel scenes with A/B choices lead up to a date.
2. **Date gameplay:** style either her or him for a date or event (not both) using either basic designs or outfits collected from rolling, which give boosts.
3. **Free outfit pull:** one free pull before every date. Paid pulls also available while styling, during the date and in the Wardrobe in the game hub. Outfits change chemistry, depending on how each outfit is perceived by the love interest in question.
4. **Chemistry:** the scoring for each level is chemistry. Power-ups add an additional choice (based on the type of power-up) to story choices during the date.
5. **Payoff:** chemistry gates each season. Hit the gate, and the next season opens.

## Timelines and hub

The story holds several timelines, one with each guy, which the player progresses through separately, as well as a central game hub.

- **Hub:** the main timeline. It’s Alicia's studio: wardrobe, closet pulls, chemistry per guy, Timeline Stability, and the guide (the Fragment).
- **Timelines:** one per guy. Players switch freely between them at any time.
- **Chemistry:** a separate score for each guy. Pulls and the gacha screen are shared.
- **Opening:** a tutorial episode gives a fixed starter set of basics and one tutorial pull (same for every player). Then a split screen (three cracks, one guy each) lets the player pick a first timeline.
- **Endings:** one per guy, all replayable. Also a soft fail state which sends the player back to their last cleared season with all inventory intact.

## Dates and wardrobe

There is no fixed set of designs per level, as in Cover Club. You style from your own wardrobe, which grows through pulls.

- **Who you style:** her or him, depending on the date. Never both on one date.
- **Slots:** shoes, dress, shirt, pants, handbag, jacket.
- **Starting wardrobe:** 3 to 4 commons preloaded, so a player never has nothing to wear.
- **Charges:** common outfits grant 50 charges, then 3 per season. Rares and Legendaries grant 5 to 10 charges up front, plus 1 free charge a season, capped at 3 a month per style.
- **Wardrobe:** the wardrobe screen doubles as a pull hub.

## Chemistry scoring and season gates

A date's score is the chemistry gained.

| Input | Chemistry | What it checks |
| --- | --- | --- |
| His taste | Up to 30 | Does the look suit him / does he like you in that look? |
| Setting fit | Up to 30 | Does it suit the date's place and moment? |
| Memory boosts | x1.0 to x1.5 | Boost on the total (next section) |

- Base score maxes at 60. Boosts can push a date past 90. That is fine, since it only fills the chemistry bar faster.
- **Season gate:** about five dates on basics alone, roughly 200 chemistry. Fully boosted players need three to four dates.
- Rule: basics alone must always be able to reach every gate. Boosts speed it up, never unlock it.

## Timeline Stability

A visible meter that adds pressure. It starts by falling from 100 to 50 right after the Flare and the timelines crash at 0, leading to a soft fail.

| Event | Effect on Stability |
| --- | --- |
| Every episode | Small creep down (about 0.5) |
| Mid-season scripted glitch | Drops (must be tuned to story event, -3 to -6 dependent on Season) |
| High-scoring date | Goes up |
| Normal or low passing date | No change |
| Failed date | -2.5 |
| Season sealed (gate passed) | +2 to +4, dependent on Season |

- Shape over a season: drifts down, dips at the mid-season glitch, recovers at the seal.
- Never tied to real time or days off. Never tied to switching timelines.
- Glitches on screen get stronger as Stability drops.
- **Crash at 0 is a soft fail:** the player restarts the episode they were in. They keep all items, cards, chemistry and currency.
- Target: a player doing okay stays above roughly 10. Only repeated low scores should crash. Tune in the prototype.

## Memories

Each pulled outfit comes with a memory and chemistry multipliers, while some come with power-ups offering additional choices in story beats within a date.

- **Power-up Classes:** Sweet, Devoted, Ache, Spice. A card only boosts if its class matches the date.
- **Only his cards:** an outfit only adds a boost if the memory associated with it is of the guy you’re on the date with.
- **Chemisty boosts per card type.**

| Tier | Boost |
| --- | --- |
| Common | +5% |
| Rare | +15% |
| Legendary | +30% |

- **Stacking:** Chemistry boosts are added, not multiplied. The total chemistry boost is capped at +1.6.
- Three commons give x1.15. It takes rares and legendaries to reach the cap.

## Power-ups and date choices

Some clothes carry power-ups that add extra choices during the story choice points on a date. Players always have the option to roll for new pieces at any story choice point to try and get a new choice.

The exact new choices offered by the power-up are generated on a per-case basis.

| Category | Pieces | 1 star (EXAMPLE) | 2 stars (EXAMPLE) | 3 stars (EXAMPLE) |
| --- | --- | --- | --- | --- |
| Allure | Seductive | A lingering look | Pull him close | "Take me home" |
| Poise | Luxury, builds trust | A calm, knowing answer | Share a secret | He tells you something he's never said aloud |
| Ease | Sporty, keeps it chill | A joke to break the tension | A spontaneous detour | Ditch the plan entirely |
| Chaos | Loud or odd | An outrageous comment | A scene in public | Something wild, like gate-crashing a wedding |
| Tender | Soft, vintage | Hold his hand | Admit you're scared | Say "I love you" first |
| Edge | Leather, dark | Tease him | Call him out | Walk away so he has to chase you |

**Which items carry them**

- Commons: 10% carry a power-up, always 1 star.
- Rares: some carry one, 1 to 3 stars.
- Legendaries: always two power-ups from two categories, both 3 stars.

**How choices show on a date**

- Every choice point shows A and B.
- No power-ups worn: a third option is a roll button (dates only) that rolls a new choice.
- Power-ups worn: up to two power-up choices per choice point, highest stars first. They spread across the date's choice points, so every power-up worn fires once (unless too many power-ups are worn for the choice points, in which case the lowest starred ones are ignored)

## Gacha, pity and pricing

You pull clothes, and every pull comes with a memory. A chest costs 100 gems, priced like a Love and Deepspace pull.

**What a pull gives**

| Tier | Clothing | Memory | Power-up |
| --- | --- | --- | --- |
| Common | 1 item, limited charges | POV photo of him along with a text explanation of the memory. | 10% chance, 1 star |
| Rare | 1 item, limited charges | Short scene in visual novel format. | Sometimes, 1 to 3 stars |
| Legendary | 1 item, limited charges | Full POV cinematic | Always two, 3 stars |

**Where and whose**

- Free pull before every date. Paid pulls while styling, during the date, and in the closet, plus a single discounted re-roll at the pre-date stage.
- Inside a story, pulls only give that guy’s outfits and memory cards. Closet pulls outside a story can give any guy. Outfits can be used on any character, but chemistry boosts only apply on the memory love interest’s levels.
- 10-pulls allowed from wardrobe, with at least one rare guaranteed.

**Pity**

- Odds rise from pull 60, legendary guaranteed by pull 70.
- One shared count across all guys and stories.
- Free pulls count towards pity. At about five dates a week, a free player reaches a guaranteed legendary in roughly 14 weeks.

**Pricing and currencies**

- Gems are sold at Aesthetic's pack prices: $1.99 = 50 up to $99.99 = 4,700, plus bundles and a $3.99 starter pack.
- A 100-gem chest costs about $2 to $4. A 10-pull is 1,000 gems.
- Coins are earned and come in bundles. Coins convert to gems at 100 to 1.
- Swapping out a basic when a slot is full gives a few coins back.

## Visuals and production

Visual novel scenes come from a clay library customised per player. Memories come from a pre-built bank.

- **Visual novel scenes:** a large library of clay scenes and characters made with Flux Klein (Aesthetic and Cover Club pipeline). Each scene is customised with the player's room, outfits and persona instead of generated from scratch.
- **Memories:** all pre-built in a shared bank, shot in POV so the persona never appears. Commons are POV photos of him, rares are short scenes, legendaries are full cinematics.
- **Memories are past tense:** they don't need to match the player's current outfit or scene.
- **Venues:** new date venues are built every so often, not one per date.
- **Chat:** none in the prototype.
