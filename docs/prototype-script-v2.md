# Flare prototype script v2

Dec 10, 2026 · @Sam

## Script format

Every script block is plain text, one command per line, so Claude Code can parse it straight into JSON. Story follows [Flare: series bible v2](https://claude.ai/artifact/EZ3EvAmVzJtETNqkrYRyf3); rules follow [the concept doc](https://claude.ai/artifact/Cy54B5JM9kb4DEkg5rrNoP).

**Commands**

| Command | Meaning |
| --- | --- |
| `== EPISODE id \| title \| timeline` | Starts an episode. Timeline: MAIN, DANIEL, THEO, KAI |
| `# SCENE id \| location \| time` | New scene. Location ids are listed in Notes |
| `IMG: ...` | The clay image to show. Camera, who is in frame (outfit id), pose, expression, light. Visual novel shots, Love and Deepspace style: close, warm, POV-leaning |
| `CHAR: name outfit pos expr` | Character sprite on screen. pos = L, C, R |
| `NAR: ...` | Alicia's inner voice (italic box) |
| `NAME: line` | Dialogue. NAME in caps |
| `FX: ...` | Screen effect: GLITCH, FLICKER, CRACK3, FLASH, FADE, HUM, SHAKE |
| `CHOICE id` then `A:` / `B:` lines | Free choice. `-> effect` after each |
| `PU: CATEGORY` | Marks where power-up choices can appear at this choice point (dates only). Text is generated from the category and star level |
| `ROLL` | Shows the roll button at this choice point (dates only) |
| `CHEM: GUY +n` | Chemistry change |
| `STAB: +n / -n / =n` | Timeline Stability change, or set to a value |
| `PULL: FREE / PAID / GIFT` | Opens the pull screen |
| `DATE: id` | Opens the styling level. Brief is in the episode's DATE block |
| `RESULT: HIGH / PASS / FAIL` | Branch after the date score |
| `GOTO id` / `UNLOCK id` / `END` | Flow |
| `PLACEHOLDER: ...` | Screen we have not built yet, such as a cinematic |
| `IMG[code]: ...` | Image with a fixed media code (keeps generated art stable when lines move) |
| `PLACE[code]: name` | Establishing card: full-screen image and the place name, tap to continue. Shown whenever the scene moves somewhere new |
| `TIMELINE: GUY` | "Timeline switched" title card (DANIEL, THEO, KAI or MAIN) |
| `FIRST: line` / `LATER: line` | Line shown only in her first timeline jump, or only in later ones |
| `A> NAME: line` | Inside a CHOICE: a reply that plays only after option A |

**DATE block (one per episode)**

```text
DATE id
  WHO: HER / HIM
  GUY: DANIEL / THEO / KAI
  SETTING: venue + moment, one line
  SETTING_TAGS: tags that score for setting fit (up to 30)
  TASTE_TAGS: tags this guy loves (up to 30)
  CLASS: SWEET / DEVOTED / ACHE / SPICE (memory cards of this class and guy boost)
  SLOTS: which slots are filled
  BRIEF: what the player is told, one or two lines
```

**Item rows**

Items are tables, one row per item: `id | name | for | slot | guy | taste tags | setting tags | class | power-up | memory`. The memory text is what the photo, scene or cinematic shows.

## Prototype numbers

Numbers follow the concept doc, sized for a 5-episode prototype. All are tunable.

**Date score (chemistry gained)**

- Taste fit: up to 30. Each worn item with one of his TASTE\_TAGS adds points; spread evenly over the filled slots.
- Setting fit: up to 30. Same, with SETTING\_TAGS.
- Base max 60. Then add memory boosts from worn items whose memory is with this guy and whose class matches the date: common +5%, rare +15%, legendary +30%. Added together, then applied once. Cap x1.5.

| Result | Score | Chemistry | Gems | Coins | Stability |
| --- | --- | --- | --- | --- | --- |
| HIGH | 45 or more | = score | 3 | 95 | +1 |
| PASS | 25 to 44 | = score | 3 | 65 | 0 |
| FAIL | under 25 | 0 | 0 | 20 | -2.5, replay the date |

- Basics alone reach about 40 to 50 on a well-styled date, so HIGH is reachable for free.

**Timeline Stability**

- Hidden during the opening. Set to 100.
- At the split: drops to 50 on screen (FX: GLITCH).
- Shown first in the hub intro.
- Each episode played: -0.5.
- Scripted glitch in each first episode: -1 (marked in script).
- Prototype path at best: about 46 by the end. Crash at 0 is not reachable in the prototype.

**Wallet at start (after the opening)**

- Gems: 150. Coins: 500.
- Chest: 100 gems. 10-pull: 1,000 gems. Free pull before every date.
- Discounted re-roll at the pre-date pull: 50 gems, once per date.
- "Get more gems" is a fake door: shows prices, first tap grants 100 gems, later taps show "coming soon".

**Charges**

- Commons: 50 charges, then +3 per season.
- Rares and legendaries: 5 to 10 charges, +1 per season.
- Starter basics: unlimited.

**Pull odds (prototype)**

- Common 92%, rare 7%, legendary 1%. Pity: rising from pull 60, legendary guaranteed at 70.
- Inside a timeline, pulls give only that guy's items. Wardrobe pulls give any guy.
- Test switch: legendary guaranteed on the 3rd pull, so testers see one.

## Starter basics

Given in the opening, the same for every player. No memory, no power-up, unlimited charges. Each basic carries one taste tag so any guy can be styled for decently.

**Tag vocabulary (used by every item)**

- Daniel taste: CLASSIC, WARM, KNIT, TAILORED
- Theo taste: ARTSY, LINEN, PASTEL, VINTAGE
- Kai taste: MIDNIGHT, SLEEK, SILK, FORMAL
- Setting: CASUAL, CAMPUS, COSY, STREET, NIGHT, ROOFTOP, GALA, OUTDOOR

**Hers (18)**

| id | name | slot | taste | setting |
| --- | --- | --- | --- | --- |
| HB01 | Oatmeal knit midi | dress | KNIT | COSY, CAMPUS |
| HB02 | Blush linen sundress | dress | LINEN | OUTDOOR, CASUAL |
| HB03 | Black slip dress | dress | SLEEK | NIGHT, GALA |
| HB04 | White sneakers | shoes | ARTSY | CASUAL, STREET |
| HB05 | Tan loafers | shoes | CLASSIC | CAMPUS, COSY |
| HB06 | Black strappy heels | shoes | SLEEK | NIGHT, GALA |
| HB07 | White tee | shirt | CLASSIC | CASUAL, CAMPUS |
| HB08 | Lavender cardigan | shirt | PASTEL | COSY, CAMPUS |
| HB09 | Black silk cami | shirt | SILK | NIGHT, ROOFTOP |
| HB10 | Straight blue jeans | pants | CLASSIC | CASUAL, STREET |
| HB11 | Cream wide-leg trousers | pants | LINEN | OUTDOOR, ROOFTOP |
| HB12 | Black tailored trousers | pants | FORMAL | NIGHT, GALA |
| HB13 | Canvas tote | handbag | ARTSY | CASUAL, CAMPUS |
| HB14 | Tan crossbody | handbag | WARM | CASUAL, COSY |
| HB15 | Black clutch | handbag | MIDNIGHT | NIGHT, GALA |
| HB16 | Denim jacket | jacket | VINTAGE | STREET, CASUAL |
| HB17 | Camel wool coat | jacket | WARM | COSY, OUTDOOR |
| HB18 | Black blazer | jacket | TAILORED | NIGHT, GALA |

**His (12, worn by any guy)**

| id | name | slot | taste | setting |
| --- | --- | --- | --- | --- |
| MB01 | White sneakers | shoes | ARTSY | CASUAL, STREET |
| MB02 | Brown leather boots | shoes | CLASSIC | COSY, OUTDOOR |
| MB03 | Black oxfords | shoes | FORMAL | GALA, NIGHT |
| MB04 | Grey crewneck sweater | shirt | KNIT | COSY, CAMPUS |
| MB05 | Paint-flecked white tee | shirt | ARTSY | STREET, CASUAL |
| MB06 | Black dress shirt | shirt | SLEEK | NIGHT, GALA |
| MB07 | Dark jeans | pants | CLASSIC | CASUAL, STREET |
| MB08 | Cream linen trousers | pants | LINEN | OUTDOOR, ROOFTOP |
| MB09 | Charcoal suit trousers | pants | TAILORED | GALA, NIGHT |
| MB10 | Black hoodie | jacket | VINTAGE | STREET, NIGHT |
| MB11 | Camel overcoat | jacket | WARM | COSY, OUTDOOR |
| MB12 | Navy blazer | jacket | MIDNIGHT | GALA, ROOFTOP |

## Opening: storm day to the split

Introduces all three guys in the main timeline, makes the solar storm clear, gives the gift pull (an outfit only: memories start after the split) and the starter basics, and ends on the shattered screen. No chemistry in the opening: it is a tutorial.

```text
== EPISODE OP00 | Storm Day | MAIN

# SCENE OP00.1 | FIELD_PAST | night, 15 years ago
PLACE[OP00.1.1]: Fifteen years ago
IMG[OP00.1.1]: Flashback. Young Alicia (8) and her mom Maya lie in a field under a green and violet aurora. Maya glows.
NAR: I was eight. A solar storm hit Earth, and the sky over our town turned green.
NAR: Mom and I were lying in the field behind our house, watching it.
NAR: Then Mom started to glow. And then she was gone.
NAR: The police said she walked out on us. Nobody believed what I saw. Kids make things up.
FX: FADE

# SCENE OP00.2 | ALICIA_APT_BEDROOM | dawn
PLACE[ESTAB.ALICIA_APT_BEDROOM]: Alicia's apartment · Brooklyn
IMG[OP00.2.1]: Close on Alicia (Alicia.2) waking with a gasp, morning light, phone buzzing on the pillow.
NAR: The same dream again. I've had it since I was eight.
IMG[OP00.N1]: A small TV on the dresser: a morning news anchor, and behind her a graphic of the sun throwing out a huge flare.
NEWS: Good morning, New York. Tonight, the biggest solar storm in over a hundred years hits Earth.
NEWS: The northern lights will be visible right over the city. Power companies are on alert.
NAR: A solar storm. The first one this big since the night Mom disappeared.
CHOICE OP00.C0
  A: Turn it up.
  B: Turn it off.
  A> NEWS: Experts say the last storm this strong was fifteen years ago. That night, several people were reported missing.
  B> NAR: I don't need the news. I remember exactly what a storm like that looks like.
NAR: Tonight I'm going to be outside, looking up. Whatever happens.

# SCENE OP00.3 | LITTLE_BEAN | morning
PLACE[ESTAB.LITTLE_BEAN]: Little Bean Café
IMG[OP00.3.1]: Kai (Kai.main1) already at their usual table, two cups waiting. He looks up, half-smile.
KAI: Oat latte, extra shot. You look like you didn't sleep.
ALICIA: I slept. I had the dream again.
KAI: The field?
NAR: Kai is my oldest friend. He was in the field that night too, with his dad.
NAR: He's the only person who never told me I made it up.
KAI: It's the storm. Everyone's talking about it. My dad's locked himself in his office with the blinds down. He does that every time there's a big one.
CHOICE OP00.C1
  A: "Do you want me to come check on him?"
  B: "Come watch it with me tonight. Like when we were kids."
  A> KAI: No. He'd hate that. But thank you.
  B> KAI: I can't. You already have plans.
KAI: Daniel's been texting me about rooftop lighting all week. He's planned something big for you tonight.
NAR: Something big? Daniel and I have been together six years. Is he going to...
KAI: Wear something warm. It's going to be a big night.
NAR: He doesn't look happy about it. I don't ask why.

# SCENE OP00.4 | ASTRA_STUDIO | late morning
PLACE[ESTAB.ASTRA_STUDIO]: Astra Studio · Brooklyn
IMG[OP00.4.1]: Bright Brooklyn studio, mannequins in Alicia's storm collection.
NAR: This is my studio. My first collection launches next week. It's all about the storm I saw as a kid.
IMG[OP00.4.2]: Theo (Theo.main1) leans in the doorway holding a flat portfolio.
THEO: Delivery for the woman who's been staring at the sun all week.
ALICIA: You're not supposed to stare at the sun, Theo.
THEO: Then stop being so bright. Open it.
NAR: Theo prints the fabrics for my collection. Everyone at the studio calls him my work husband.
PULL: GIFT
  RESULT_FIXED: R01 Aurora Print Slip Dress (rare; outfit only, its memory unlocks in Theo's timeline)
THEO: I painted the print at four in the morning. I couldn't stop picturing you in it.
CHOICE OP00.C2
  A: "It's perfect. Don't let it go to your head."
  B: "Four in the morning? Theo, you need to sleep."
  A> THEO: Too late. Straight to my head.
  B> THEO: Sleep is for people who don't love their work.

# SCENE OP00.5 | ASTRA_STUDIO | afternoon
IMG[OP00.5.1]: A fit model stands on the studio platform. Racks wheeled in behind her.
NAR: The press preview is at five. I need one look to open the show.
NAR: The theme is the storm. Dark, sleek and a little dangerous.
SYSTEM: GRANT starter basics HB01-HB18, MB01-MB12
DATE: TUT01
RESULT: ANY
  ALICIA: That's it. That's the storm.

DATE TUT01
  WHO: HER (styling the model; uses her items)
  GUY: NONE (tutorial, no chemistry, always passes)
  SETTING: collection preview shoot, storm theme
  SETTING_TAGS: NIGHT, ROOFTOP, GALA
  TASTE_TAGS: SILK, SLEEK (stands in for "the collection")
  CLASS: NONE
  SLOTS: dress, shoes, handbag, jacket
  BRIEF: Open the show with the storm. Dark, sleek, a little dangerous.
  TUTORIAL_TIPS: Tap a slot to see your pieces, Tap a piece to put it on, Fill every slot then tap Done

# SCENE OP00.6 | ASTRA_STUDIO | dusk
IMG[OP00.6.1]: Daniel (Daniel.main1) in the studio doorway, nervous smile, holding a thermos and a wool blanket.
DANIEL: Hey. You ready? I have a rooftop. And snacks. And a blanket, because you always forget to be cold until you're freezing.
ALICIA: You planned something.
DANIEL: I plan everything. That's my whole thing.
NAR: Daniel lent me a pen in the second week of college and never asked for it back. We've been together ever since. Six years.
CHOICE OP00.C3
  A: Kiss his cheek. "Lead the way."
  B: "Snacks, plural? Okay, I'm in."
  A> DANIEL: Okay. Wow. Okay, follow me.
  B> DANIEL: Plural. I'm not an amateur.

# SCENE OP00.7 | BLOOM_TERRACE | night
PLACE[ESTAB.BLOOM_TERRACE]: Bloom Terrace · that night
IMG[OP00.7.1]: Wide. Fairy-lit rooftop garden, Brooklyn skyline. The sky is starting to ripple green. Alicia wrapped in the blanket.
NAR: The storm starts just after nine. The whole sky turns green, then violet.
ALICIA: Daniel. Look. It's happening.
IMG[OP00.7.2]: Close on Alicia, aurora light on her face, eyes wet.
NAR: It looks exactly like the night Mom disappeared.
IMG[OP00.7.3]: Low angle. Daniel (Daniel.1) down on one knee, ring box open, hands shaking.
DANIEL: I had a whole speech. But honestly... Alicia, will you marry me?
NAR: Six years. A ring. Everything I ever planned.
NAR: So why can't I breathe?
FX: FLICKER
IMG[OP00.7.4]: Same angle. It is Kai on one knee now, in a tux, ring box open.
KAI: Alicia. Marry me.
FX: GLITCH
IMG[OP00.N2]: Close on Alicia, shocked, the aurora pulsing, looking down at whoever is kneeling.
ALICIA: Whoa. What the hell? What's happening?
NAR: That was Kai. Kai, in a tux, proposing to me. That's not possible.
FX: FLICKER
IMG[OP00.7.5]: Same angle. Theo on one knee, barefoot on the gravel, smiling like he already knows the answer.
THEO: There you are. Say yes.
FX: GLITCH
IMG[OP00.7.6]: Back to Daniel, confused, still kneeling. The aurora above pulses white.
ALICIA: I... I don't...
FX: FLASH
FX: CRACK3
STAB: =50 (hidden until the hub)
SYSTEM: tap a shard to enter that timeline
  DANIEL -> GOTO D01
  THEO -> GOTO T01
  KAI -> GOTO K01
AFTER_FIRST_EPISODE -> GOTO HUB00 (plays once, whichever guy is first)
```

## Hub intro: the studio and the Fragment

Plays once, right after the player's first episode, whichever guy it was. Ends with the hub unlocked and the other two timelines waiting.

```text
== EPISODE HUB00 | Something Followed Me Home | MAIN

# SCENE HUB00.1 | BLOOM_TERRACE | night
FX: FLASH
TIMELINE: MAIN
IMG[HUB00.1.1]: Back on the rooftop. Daniel still kneeling, ring box open, the aurora fading.
NAR: I'm back on the roof. Daniel is still kneeling. Here, only a few seconds have passed.
NAR: But I just lived a whole other life. And I remember every second of it.
DANIEL: Ally? You're shaking. Is that a no? Is it too soon?
CHOICE HUB00.C1
  A: "I need a minute. I'm so sorry." -> CHEM: DANIEL +1
  B: "Don't move. I'll be right back."
  A> DANIEL: Okay. Take a minute. Take ten. I'll be here.
  B> DANIEL: Ally, wait!
IMG[HUB00.1.2]: Alicia runs for the stairwell door, blanket falling off. Daniel half-stands, ring still open.

# SCENE HUB00.2 | ASTRA_HALLWAY | night
IMG[HUB00.2.1]: Shaky POV down the dark studio hallway, lights flickering.
FX: SHAKE
NAR: I run down the stairs to my studio. I need a locked door and five minutes to think.

# SCENE HUB00.3 | ASTRA_STUDIO | night
PLACE[ESTAB.ASTRA_STUDIO]: Astra Studio · that night
IMG[HUB00.3.1]: Alicia back against the closed door, sliding to the floor. The studio is dark.
ALICIA: Okay. Breathe. There's a logical explanation for this.
FX: HUM (rising)
IMG[HUB00.3.2]: A spark of green-gold light peels out of Alicia's chest and hovers at eye level.
FRAGMENT: Oh. Hi. Whoa. You're big.
ALICIA: I'm having a stroke.
FRAGMENT: I don't think so? Honestly, I don't know. I just got here.
CHOICE HUB00.C2
  A: "What ARE you?"
  B: Throw a fabric swatch at it.
  A> FRAGMENT: I don't know. I was hoping you'd know.
  B> FRAGMENT: Ow. Okay. I don't know what I am either, so that's fair.

# SCENE HUB00.4 | ASTRA_STUDIO | night
FRAGMENT: The light in the sky tonight. I was in it. Then I fell out of it, and into you.
ALICIA: Into me?
FRAGMENT: Don't ask me how. I don't remember anything before the storm. Not my name. Not what I am. Nothing.
FRAGMENT: Except one thing. It came back while you were in that other life just now. Want to see?
SYSTEM: UNLOCK memory card M00 "The Fall" (main timeline, Fragment)
MEMORY: M00
  IMG[HUB00.4.1]: POV from inside the light. The rooftop below, frozen. Alicia glowing, cracking into three beams. A spark dives toward her.
  FRAGMENT (V.O.): Falling. Light everywhere. Her. And one thought: not again.
FRAGMENT: "Not again." I have no idea what that means. But I want to.
NAR: Not again. Mom vanished in a storm just like this one.

# SCENE HUB00.5 | ASTRA_STUDIO | night
IMG[HUB00.5.1]: The studio lights up around them: racks, corkboard, three portrait frames, a cracked glass meter.
FRAGMENT: Here's the thing. Before you jumped, I had nothing. Now I have that.
FRAGMENT: So I think when you jump, I remember. If you keep jumping, maybe I get all of me back.
ALICIA: You want me to keep doing this? I just lived a whole other life by accident.
FRAGMENT: And how was he?
CHOICE HUB00.C3
  A: "...Actually, kind of wonderful."
  B: "That's not the point."
  A> FRAGMENT: See? Everybody wins.
  B> FRAGMENT: That's a yes. I'm made of light, not stupid.
STAB: show (current value, about 48.5)
ALICIA: And what's that? The cracked glass on the wall?
FRAGMENT: No idea. It showed up when we got here. It says Timeline Stability.
FRAGMENT: It was at a hundred when I fell. Now it's not. If the timelines break down, something bad happens. I can feel it.
SYSTEM: tutorial highlights in order
  1. Portraits: Tap a portrait to enter his timeline.
  2. Wardrobe: Your outfits. Pull for more here. Outfits from his timeline carry memories of him.
  3. Memory Board: Memories you've unlocked. Wearing his memories on a date helps.
  4. Stability: Great dates push it up. Bad dates push it down.
FRAGMENT: So. You go see them. I get my memories back. Deal?

# SCENE HUB00.6 | ASTRA_STUDIO | night
IMG[HUB00.6.1]: Two of the three portraits glow. Knocking on the studio door, soft.
DANIEL (O.S.): Ally? I'm not mad. I'm just out here. Whenever you're ready.
FRAGMENT: Sweet. Not now, though. Pick a life.
NAR: I came down here to stop this. Instead, I'm deciding who to see first.
SYSTEM: return to hub, the two unvisited timelines open
END
```

## Daniel episode 1: The Winter Formal

Sophomore year of college. Best friends, both stood up for the formal, going together "as friends". Tone: nostalgic, warm, aching. Style: HER.

```text
== EPISODE D01 | The Winter Formal | DANIEL

# SCENE D01.1 | DORM_ROOM | evening, 5 years ago
TIMELINE: DANIEL
PLACE[ESTAB.DORM_ROOM]: Campus dorms · five years ago
FX: GLITCH
IMG[D01.1.1]: Alicia (Alicia.college1) blinks awake at a cluttered dorm desk. Snow outside.
FIRST: NAR: Whoa. What just happened? One second I'm on a rooftop and Daniel is proposing.
FIRST: NAR: Now I'm in my old college dorm, and I remember a whole other life. One where Daniel and I never got together.
FIRST: NAR: Both lives are in my head at the same time. And they both feel real.
LATER: NAR: It's happening again. I'm in my old dorm, in the life where Daniel and I never got together.
NAR: In this life, Daniel is my best friend. Five years of almost, but never quite.
NAR: Tonight is the winter formal. My date cancelled this afternoon.
IMG[D01.1.2]: Phone on the desk lights up with a text from Daniel.
NAR: A text from Daniel: "My date bailed too. Want to go together, as friends? I'll wear the tie you hate."
CHOICE D01.C1
  A: Reply: "Only if you let me fix the tie." -> CHEM: DANIEL +2
  B: Reply: "Fine. Two losers at the formal." -> CHEM: DANIEL +2
  A> NAR: He replies in two seconds: "Deal. Pick you up at eight."
  B> NAR: He replies in two seconds: "Tragic legends, actually. Pick you up at eight."

# SCENE D01.2 | DORM_ROOM | evening
IMG[D01.2.1]: Alicia at the mirror, holding up dresses against herself. Snow on the window.
NAR: It's not a date. It's two friends whose dates cancelled.
NAR: So why do I want to look perfect?
CHOICE D01.CA
  A: "Because this time, I might tell him." -> CHEM: DANIEL +1
  B: "Because it's the formal. Everyone dresses up."
  A> NAR: In my other life, I never told him how I felt in college. He told me first, three years later. Maybe this time I go first.
  B> NAR: Sure. That's the only reason.
PULL: FREE (pre-date; Daniel-timeline pool)
DATE: D01

DATE D01
  WHO: HER
  GUY: DANIEL
  SETTING: campus winter formal in the old library hall, string lights and snow
  SETTING_TAGS: CAMPUS, GALA, COSY
  TASTE_TAGS: CLASSIC, WARM, KNIT, TAILORED
  CLASS: SWEET
  SLOTS: dress, shoes, handbag, jacket
  BRIEF: Daniel says the formal is overrated, but he secretly loves it. Go warm and classic.

RESULT: HIGH
  IMG[D01.2.2]: Daniel at the bottom of the dorm stairs. He looks up and forgets what he was going to say.
  DANIEL: Oh. Wow. Okay. Hi. You look... hi.
RESULT: PASS
  IMG[D01.2.3]: Same, Daniel smiles warmly.
  DANIEL: Look at you. Okay, now I'm underdressed.
RESULT: FAIL
  DANIEL: You look great. You might be cold, though?
  NAR: He's right. Let me try again. -> replay DATE D01

# SCENE D01.3 | LIBRARY_HALL | night
PLACE[ESTAB.LIBRARY_HALL]: The Winter Formal · Old Library
IMG[D01.3.1]: Wide. Old library hall turned ballroom, string lights, snow on tall windows.
DANIEL: Rules. We don't dance to the slow songs. We agreed freshman year.
ALICIA: We were eighteen. We agreed to a lot of dumb things.
CHOICE D01.C2 (date choice 1)
  A: "Fine. Fast songs only." -> CHEM: DANIEL +2
  B: "Rules are for people with real dates." -> CHEM: DANIEL +3
  PU: TENDER, EASE, POISE
  ROLL

# SCENE D01.4 | LIBRARY_HALL | night
IMG[D01.4.1]: The music slows. Daniel hesitates, hand half out.
NAR: A slow song. Daniel holds out his hand, then pulls it back.
NAR: In my other life, Daniel is always sure of me. Here, he's nervous. I kind of love it.
CHOICE D01.C3 (date choice 2)
  A: Take his hand. -> CHEM: DANIEL +3
  B: "Break the rule. Just once." -> CHEM: DANIEL +3
  PU: ALLURE, TENDER
  ROLL
IMG[D01.4.2]: Close two-shot, slow dancing, his chin near her temple, snow behind them.
DANIEL: (quiet) You're the only person I'd break a rule for. Which is a weird thing to say at a library dance.

# SCENE D01.5 | LIBRARY_STEPS | night
IMG[D01.5.1]: Outside on snowy stone steps, sharing his blazer.
NAR: After the dance, we sit on the library steps in the snow. He gives me his blazer.
FX: FLICKER
IMG[D01.5.2]: For one frame Daniel is the main-timeline Daniel, kneeling with the ring.
STAB: -1 (scripted glitch)
FX: GLITCH
IMG[D01.5.3]: Back to college Daniel, puzzled.
NAR: For a second, he was the other Daniel. The one on the roof, with the ring.
DANIEL: You okay? You just looked at me like I was somebody else.
CHOICE D01.C4 (date choice 3)
  A: "You are somebody else. Somewhere." -> CHEM: DANIEL +2
  B: "I'm good. I'm just really glad it's you." -> CHEM: DANIEL +3
  PU: TENDER, POISE, CHAOS
  ROLL
DANIEL: Next year. If neither of us has a date. Same deal?
NAR: In this life, he gets a girlfriend next year. I remember it.
NAR: Unless I change it this time.
STAB: -0.5 (episode creep)
FX: FLASH -> GOTO HUB00 if first episode, else HUB
END
```

Note: power-up choice text is generated from category and star. Example for TENDER 2 star at D01.C3: "Tell him you've wanted this since freshman year."

## Theo episode 1: Wet Paint

In this life Alicia was adopted; her brother Connor is NYPD and hunting the street artist LUMEN. She catches LUMEN mid-mural. It's Theo. Tone: thrilling, playful. Style: HIM (disguise him to walk past the patrol).

```text
== EPISODE T01 | Wet Paint | THEO

# SCENE T01.1 | DOYLE_KITCHEN | night
TIMELINE: THEO
PLACE[ESTAB.DOYLE_KITCHEN]: The Doyle house · Queens
FX: GLITCH
IMG[T01.1.1]: A warm, cluttered family kitchen in Queens. Alicia (Alicia.theo1) at the counter. Connor (Connor.1) eating leftovers standing up.
FIRST: NAR: Whoa. What just happened? One second I'm on a rooftop and Daniel is proposing.
FIRST: NAR: Now I'm in a kitchen in Queens, and I remember a whole other life. A family I never had.
FIRST: NAR: Both lives are in my head at the same time. And they both feel real.
LATER: NAR: It's happening again. I'm in the Doyles' kitchen, in the life where I grew up with them.
NAR: In this life, the Doyles adopted me when I was nine. This is my brother, Connor. He's a cop.
CONNOR: Third one this month. LUMEN. A huge glowing sky painted on a warehouse in Red Hook. My captain is losing his mind.
NAR: LUMEN is a street artist. Nobody knows who he is. He paints the sky on buildings all over the city, and the police want him badly.
ALICIA: Is it good?
CONNOR: It's vandalism, Al.
ALICIA: That's not what I asked.
CHOICE T01.C1
  A: "Maybe the city likes it." -> CHEM: THEO +1 (offscreen)
  B: "Be careful out there." -> CONNOR trust +1
  A> CONNOR: The city doesn't get a vote.
  B> CONNOR: Always am.
CONNOR: I'm on night patrol in Bushwick tonight. If you see a guy with a spray can, call me. Don't be a hero.

# SCENE T01.2 | BUSHWICK_STREET | 1 a.m.
PLACE[ESTAB.BUSHWICK_STREET]: Bushwick · 1 a.m.
IMG[T01.2.1]: Empty street, wet asphalt. On a huge brick wall, a half-finished mural of an aurora. A hooded figure up a ladder.
NAR: I couldn't sleep, so I went for a walk. Then I saw it.
NAR: A huge mural, half finished, still wet. Someone is up the ladder, painting. It's LUMEN.
NAR: I should call Connor. I should definitely call Connor.
IMG[T01.2.2]: The figure turns. Hood falls. Theo (Theo.T1). Paint on his cheek.
THEO: (soft, not surprised) There you are.
ALICIA: You're LUMEN?
THEO: Not so loud. And yes. Also, that's you. On the wall.
IMG[T01.2.3]: Close on the mural: the woman's face is unmistakably Alicia's.
NAR: It's my face, painted twenty feet tall.
NAR: In my other life, Theo is my work husband. In this one, we've never met. But he's painted my face.
CHOICE T01.C2
  A: "You painted me? You don't even know me." -> CHEM: THEO +2
  B: "My brother is literally hunting you." -> CHEM: THEO +2
THEO: I know your face. I've been painting it for years. I just never knew your name.
FX: HUM
NAR: Sirens. Two blocks away, and getting closer. It could be Connor.

# SCENE T01.3 | BUSHWICK_ALLEY | 1 a.m.
IMG[T01.3.1]: Behind a dumpster, a duffel bag of clothes Theo keeps for exactly this. Blue lights sweeping the wall.
THEO: The cops are looking for a guy in a hoodie. Not a guy walking his girlfriend home from a bar.
ALICIA: I'm not your girlfriend.
THEO: For the next two blocks, you are. I keep spare clothes here. Dress me. You're the designer.
CHOICE T01.CA
  A: "Fine. But you owe me." -> CHEM: THEO +1
  B: "Why should I help you?"
  A> THEO: I'll paint you something. Something legal, even.
  B> THEO: Because you haven't called your brother yet. I think you want to.
PULL: FREE (pre-date; Theo-timeline pool)
DATE: T01

DATE T01
  WHO: HIM
  GUY: THEO
  SETTING: 1 a.m., walking past a police patrol in Bushwick like a couple coming home from a bar
  SETTING_TAGS: NIGHT, STREET, CASUAL
  TASTE_TAGS: ARTSY, LINEN, PASTEL, VINTAGE
  CLASS: SPICE
  SLOTS: shirt, pants, shoes, jacket
  BRIEF: Make him look like a sweet, harmless boyfriend, not an outlaw. He still wants to feel like himself.

RESULT: HIGH
  IMG[T01.3.2]: Theo steps out of the alley transformed, smoothing a collar, looking at her like she made him.
  THEO: Huh. I'd arrest me. For other reasons.
RESULT: PASS
  THEO: Not bad. I look like a guy who owns a sourdough starter. Perfect.
RESULT: FAIL
  THEO: Al. I still look like a guy who just painted a wall.
  NAR: He's right. Let me try again. -> replay DATE T01

# SCENE T01.4 | BUSHWICK_STREET | 1 a.m.
IMG[T01.4.1]: Two-shot walking, Theo's arm loosely around her shoulders. Ahead, a patrol car, Connor leaning on the door.
NAR: There's a police car at the end of the block. And of course, it's Connor.
CHOICE T01.C3 (date choice 1)
  A: Wave at Connor like nothing's wrong. -> CHEM: THEO +2
  B: Lean into Theo and keep walking. -> CHEM: THEO +3
  PU: ALLURE, CHAOS, EASE
  ROLL
CONNOR: Al? It's one in the morning. Who's this?
THEO: (warm, easy) Theo. Big fan of your sister. Bigger fan of sleep.
NAR: Connor looks at him for a long time. Then he waves us on.

# SCENE T01.5 | ROOFTOP_BUSHWICK | 2 a.m.
IMG[T01.5.1]: A tar rooftop, fairy lights, the half-finished mural glowing across the street.
NAR: We end up on a rooftop across from his mural.
THEO: You didn't call him.
ALICIA: I didn't call him.
THEO: Why not?
CHOICE T01.C4 (date choice 2)
  A: "Because it's beautiful. Finish it." -> CHEM: THEO +3
  B: "I haven't decided yet." -> CHEM: THEO +2
  PU: TENDER, EDGE, ALLURE
  ROLL
FX: FLICKER
IMG[T01.5.2]: For one frame, the painted face on the mural changes to Kai's.
STAB: -1 (scripted glitch)
FX: GLITCH
ALICIA: Did the wall just... change?
THEO: The wall's fine. You're the one who keeps disappearing. I can see it when you look at me like you're somewhere else.
CHOICE T01.C5 (date choice 3)
  A: "Don't leave so fast this time." -> CHEM: THEO +3
  B: Take the spray can from his hand. "Teach me." -> CHEM: THEO +3
  PU: CHAOS, TENDER, POISE
  ROLL
IMG[T01.5.3]: Close: their hands on the same spray can, green light hissing onto brick.
NAR: Connor would kill me. I'm smiling anyway.
STAB: -0.5 (episode creep)
FX: FLASH -> GOTO HUB00 if first episode, else HUB
END
```

## Kai episode 1: The Vellistra Gala

In this life Maya is alive, and it was Kai's dad who vanished. Kai is a self-made billionaire hosting a gala, with Alicia as his plus-one "for appearances". He is the only one who can tell she is split. Tone: polished, charged. Style: HER.

```text
== EPISODE K01 | The Vellistra Gala | KAI

# SCENE K01.1 | ALICIA_APT_KAI | evening
TIMELINE: KAI
PLACE[ESTAB.ALICIA_APT_KAI]: Alicia's apartment · Manhattan
FX: GLITCH
IMG[K01.1.1]: A bright, plant-filled apartment. Alicia (Alicia.kai1) holding a buzzing phone.
FIRST: NAR: Whoa. What just happened? One second I'm on a rooftop and Daniel is proposing.
FIRST: NAR: Now I'm in an apartment in Manhattan, and I remember a whole other life. One I never lived.
FIRST: NAR: Both lives are in my head at the same time. And they both feel real.
LATER: NAR: It's happening again. I'm in my Manhattan apartment, in the life where Kai is a billionaire.
NAR: My phone is ringing. The screen says: Mamá.
NAR: No. That's not possible. Mom vanished when I was eight.
IMG[K01.1.2]: Close on Alicia, eyes filling, hand over her mouth.
MAYA (V.O. on phone): Mija? Are you ready? Kai sent a car. Don't make that poor boy wait, he's nervous enough.
NAR: It's her. In this life, Mom never disappeared. It was Kai's dad who vanished in the storm.
CHOICE K01.C1
  A: "Mom. Say something else. Anything."
  B: "I love you. I just... I love you."
  -> MAYA (V.O.): (laughs) Ay, what's gotten into you? I love you too. Go. Be beautiful.
NAR: Tonight is the Vellistra Gala. Kai's foundation. In this life, he's a billionaire, and I'm his date. For appearances, he says.
IMG[K01.1.3]: A garment bag hanging on the door, a card pinned to it.
NAR: There's a garment bag on my door, with a card: "Wear whatever you want. You always do. K."
CHOICE K01.CA
  A: Text Kai: "Is this a date or a business meeting?" -> CHEM: KAI +1
  B: Text Kai: "Thank you. For everything."
  A> NAR: Kai replies: "Both. Neither. Just come."
  B> NAR: Kai replies: "Don't thank me yet. You haven't met the donors."
PULL: FREE (pre-date; Kai-timeline pool)
DATE: K01

DATE K01
  WHO: HER
  GUY: KAI
  SETTING: black-tie charity gala on a glass rooftop above Manhattan, the Vellistra Foundation
  SETTING_TAGS: GALA, NIGHT, ROOFTOP
  TASTE_TAGS: MIDNIGHT, SLEEK, SILK, FORMAL
  CLASS: DEVOTED
  SLOTS: dress, shoes, handbag, jacket
  BRIEF: Cameras, donors and money. Kai will pretend not to notice what you wear. He'll notice.

RESULT: HIGH
  IMG[K01.1.4]: Kai at the top of a glass staircase. He stops mid-sentence with a donor and doesn't start again.
  KAI: (quiet) You did that on purpose.
RESULT: PASS
  KAI: You look... yes. Good. Come on, they're waiting.
RESULT: FAIL
  KAI: You'll be cold up there. And photographed. Mostly photographed.
  NAR: Let me try again. -> replay DATE K01

# SCENE K01.2 | VELLISTRA_ROOFTOP | night
PLACE[ESTAB.VELLISTRA_ROOFTOP]: The Vellistra Gala · Manhattan
IMG[K01.2.1]: Wide. Glass rooftop ballroom, candles, a string quartet, a huge screen showing solar footage.
NAR: The Vellistra Foundation for Solar Research. After his dad vanished, Kai built a billion-dollar company to study the storms.
KAI: Smile at the man in the bow tie. He's giving us twelve million.
ALICIA: For what?
KAI: For listening to the sun.
CHOICE K01.C2 (date choice 1)
  A: Charm the donor. -> CHEM: KAI +2
  B: "Steal me a drink and get me out of here." -> CHEM: KAI +3
  PU: POISE, CHAOS, EASE
  ROLL
FX: FLICKER
IMG[K01.2.2]: For one frame, among the donors, Daniel stands holding a ring box, searching the crowd.
STAB: -1 (scripted glitch)
FX: GLITCH
NAR: For a second, I saw Daniel in the crowd. Holding the ring. Looking for me.

# SCENE K01.3 | VELLISTRA_BALCONY | night
IMG[K01.3.1]: A quiet glass balcony, the city below, Kai's tie loosened.
KAI: You flinched just now. Like you saw something that wasn't there.
ALICIA: It's been a weird night.
KAI: It's been a weird life. (beat) You're not all here, are you?
CHOICE K01.C3 (date choice 2)
  A: "What does that mean?" -> CHEM: KAI +2
  B: "Tell me what you know, Kai." -> CHEM: KAI +3
  PU: EDGE, TENDER, ALLURE
  ROLL
KAI: I've read every report of every big storm for fifteen years. People who glowed. People who vanished.
KAI: Some of them came apart slowly. Flickering. Like you are now.
KAI: Something is holding you together. I don't know what, or how long it lasts.
ALICIA: Kai, you're scaring me.
KAI: Good. (then softer) No. Not good. I'm sorry.

# SCENE K01.4 | VELLISTRA_BALCONY | night
IMG[K01.4.1]: Close two-shot. He reaches for her hand and stops an inch short.
CHOICE K01.C4 (date choice 3)
  A: Close the inch. -> CHEM: KAI +3
  B: "Why do you always stop?" -> CHEM: KAI +3
  PU: ALLURE, TENDER, EDGE
  ROLL
KAI: Because the last person in my family who wanted something that badly... (he doesn't finish)
KAI: Not yet. Whatever this is. Not yet.
NAR: He knows something is wrong with me. Not everything. But more than anyone.
NAR: And in this life, my mother is alive, twenty blocks from here.
STAB: -0.5 (episode creep)
FX: FLASH -> GOTO HUB00 if first episode, else HUB
END
```

## Fragment hub barks

Short lines the Fragment says in the hub. Pick one at random per trigger; never repeat the last one.

| Trigger | Lines |
| --- | --- |
| Enter hub | "You're back! Something came back with you. A smell. Oranges? Keep going." / "Oh good, you're alive. Mostly." / "While you were gone I remembered a song. Just the hum. It's mine, I think." / "I counted the seconds you were gone. Don't ask why. I don't know why." |
| Open Wardrobe | "Clothes. The fate of reality rests on clothes. Fine." / "Wear the shiny one. Trust me. I have no idea why I trust me." |
| Free pull ready | "Free pull. Even I can't complain about free." |
| Pull: common | "Cute. Practical. Like a cardigan with feelings." |
| Pull: rare | "Ooh. That one hums. I like things that hum." |
| Pull: legendary | "...Okay. Okay. I felt that one. Don't look at me." |
| Memory Board | "Every time you jump, I get a little more back. Maybe one day, my name." |
| Stability above 40 | "Holding. Barely. Like your posture." |
| Stability 20 to 40 | "That glass thing looks worse. I don't like it. I don't know why I don't like it." |
| Stability under 20 | "Alicia. I'm serious now. Do something good. Fast." |
| After a HIGH date | "I felt that. Something clicked back into place." / "He really likes you. And I just remembered rain on a window. Weird." |
| After a FAIL | "That cost us. I felt it in my... whatever I have." |
| Idle 30 s | "Three men. One you. Zero answers. Love that for us." / "Daniel's still outside, by the way. He brought soup." |
| Chemistry milestone (any guy) | "Something came back. A voice. Not yours. Keep going." |

## Commons for her (50)

Worn by Alicia. Each carries one POV photo memory of one guy (shown with a one-line caption). Slot "pants" covers all bottoms. 5 of 50 carry a 1-star power-up.

| id | name | slot | guy | taste | setting | class | power-up | memory (POV photo) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| HC01 | Cream cable-knit dress | dress | DANIEL | KNIT, WARM | COSY, CAMPUS | SWEET | - | Daniel outside the library, snow in his hair, holding out a cocoa |
| HC02 | Camel wrap coat | jacket | DANIEL | WARM, CLASSIC | OUTDOOR, COSY | DEVOTED | - | Daniel scraping ice off your windshield at 7 a.m., grinning |
| HC03 | Brown suede loafers | shoes | DANIEL | CLASSIC | CAMPUS, CASUAL | SWEET | - | Daniel asleep on his chemistry textbook |
| HC04 | Oatmeal turtleneck | shirt | DANIEL | KNIT | COSY, CAMPUS | SWEET | TENDER 1 | Daniel wrapping his scarf around your neck without asking |
| HC05 | Plaid wool midi skirt | pants | DANIEL | CLASSIC, WARM | CAMPUS, COSY | SWEET | - | Daniel in the dining hall, stealing your fries |
| HC06 | Tan leather satchel | handbag | DANIEL | CLASSIC | CAMPUS, CASUAL | DEVOTED | - | Daniel carrying your portfolio across the quad in the rain |
| HC07 | Ivory silk blouse | shirt | DANIEL | TAILORED | GALA, CAMPUS | DEVOTED | - | Daniel in the front row of your first student show, clapping too hard |
| HC08 | Chocolate corduroy trousers | pants | DANIEL | WARM | CASUAL, COSY | SWEET | - | Daniel reading on the dorm lounge couch, feet on the table |
| HC09 | Butter-yellow cardigan | jacket | DANIEL | KNIT, WARM | COSY, CASUAL | ACHE | - | Daniel waving from a train window, going home for winter break |
| HC10 | Navy ballet flats | shoes | DANIEL | CLASSIC | CAMPUS, GALA | SWEET | - | Daniel teaching you to waltz in an empty classroom |
| HC11 | Camel tea dress | dress | DANIEL | WARM, TAILORED | OUTDOOR, CASUAL | DEVOTED | - | Daniel at a farmers market, holding up two jars of honey to compare |
| HC12 | Burgundy knit beret bag | handbag | DANIEL | KNIT | COSY, OUTDOOR | SWEET | - | Daniel laughing at a pumpkin patch, holding the ugliest pumpkin |
| HC13 | Grey wool pea coat | jacket | DANIEL | TAILORED, CLASSIC | OUTDOOR, GALA | ACHE | - | Daniel under a streetlight, about to say something, not saying it |
| HC14 | Cognac riding boots | shoes | DANIEL | WARM, CLASSIC | OUTDOOR, CAMPUS | SWEET | - | Daniel offering a hand over a muddy creek on a hike |
| HC15 | Cream pleated trousers | pants | DANIEL | TAILORED | GALA, CAMPUS | DEVOTED | POISE 1 | Daniel fixing his tie in a mirror before your graduation |
| HC16 | Heather knit sweater dress | dress | DANIEL | KNIT | COSY, CASUAL | ACHE | - | Daniel on the dorm stairs at 2 a.m., talking you through a breakup |
| HC17 | Gingham button-down | shirt | DANIEL | CLASSIC | CASUAL, OUTDOOR | SWEET | - | Daniel at a picnic, sunburnt nose, peeling you an orange |
| HC18 | Paint-splash denim dress | dress | THEO | ARTSY, VINTAGE | STREET, CASUAL | SWEET | - | Theo with a smear of green paint on his jaw, laughing |
| HC19 | Lilac linen shirt | shirt | THEO | LINEN, PASTEL | CASUAL, OUTDOOR | SWEET | - | Theo sketching you on a napkin at a diner |
| HC20 | High-top canvas sneakers | shoes | THEO | ARTSY | STREET, NIGHT | SPICE | - | Theo dropping from a fire escape, landing right in front of you |
| HC21 | Vintage band tee | shirt | THEO | VINTAGE | STREET, CASUAL | SWEET | - | Theo at a record store, holding up an album cover next to your face |
| HC22 | Peach wide-leg linen pants | pants | THEO | LINEN, PASTEL | ROOFTOP, OUTDOOR | SWEET | - | Theo on a rooftop at sunrise, paint cans around his feet |
| HC23 | Patchwork tote | handbag | THEO | ARTSY, VINTAGE | STREET, CASUAL | SWEET | - | Theo pulling spray cans out of your tote like a magician |
| HC24 | Oversized bomber jacket | jacket | THEO | VINTAGE | NIGHT, STREET | SPICE | EDGE 1 | Theo with his hood up, finger to his lips, sirens behind him |
| HC25 | Mint slip dress | dress | THEO | PASTEL | ROOFTOP, NIGHT | SPICE | - | Theo watching you from across a dark gallery, not looking away |
| HC26 | Cuffed painter overalls | pants | THEO | ARTSY | STREET, CASUAL | SWEET | - | Theo stencilling a tiny heart on your sneaker |
| HC27 | Beaded mini bag | handbag | THEO | PASTEL, VINTAGE | NIGHT, ROOFTOP | SWEET | - | Theo on a fire escape, eating noodles from the carton |
| HC28 | Retro platform sandals | shoes | THEO | VINTAGE, PASTEL | OUTDOOR, ROOFTOP | SWEET | - | Theo on Coney Island boardwalk, holding two melting cones |
| HC29 | Cropped linen blazer | jacket | THEO | LINEN | CASUAL, GALA | DEVOTED | - | Theo hanging your sketch in his secret studio |
| HC30 | Tie-dye crop top | shirt | THEO | ARTSY, PASTEL | STREET, CASUAL | SPICE | CHAOS 1 | Theo tagging a subway poster while you keep watch, both grinning |
| HC31 | Floral sundress | dress | THEO | PASTEL, LINEN | OUTDOOR, CASUAL | SWEET | - | Theo in a community garden, flowers tucked behind his ear |
| HC32 | Washed black jeans | pants | THEO | VINTAGE | NIGHT, STREET | SPICE | - | Theo leaning on a wet brick wall, mask pulled down, smirking |
| HC33 | Velvet scrunchie bag | handbag | THEO | VINTAGE | NIGHT, CASUAL | ACHE | - | Theo looking at a painted-over mural, quiet |
| HC34 | Green suede boots | shoes | THEO | ARTSY | STREET, NIGHT | SPICE | - | Theo pulling you into a doorway as headlights sweep past |
| HC35 | Midnight satin cami | shirt | KAI | SILK, MIDNIGHT | NIGHT, GALA | SPICE | - | Kai loosening his tie in an elevator, eyes on you |
| HC36 | Black column gown | dress | KAI | SLEEK, FORMAL | GALA, NIGHT | DEVOTED | - | Kai offering his arm at the top of a staircase |
| HC37 | Silver strappy heels | shoes | KAI | SLEEK | GALA, ROOFTOP | SPICE | - | Kai kneeling to fix the strap of your shoe |
| HC38 | Navy tailored trousers | pants | KAI | FORMAL, MIDNIGHT | GALA, NIGHT | DEVOTED | - | Kai at a long glass desk, city behind him, looking up |
| HC39 | Cropped tuxedo jacket | jacket | KAI | FORMAL, SLEEK | GALA, NIGHT | SPICE | ALLURE 1 | Kai draping his jacket over your bare shoulders |
| HC40 | Pearl minaudiere | handbag | KAI | SLEEK, SILK | GALA, NIGHT | DEVOTED | - | Kai handing you a velvet box, refusing to explain |
| HC41 | Ink-blue silk slip | dress | KAI | SILK, MIDNIGHT | NIGHT, ROOFTOP | SPICE | - | Kai on a private terrace, city lights in his eyes |
| HC42 | White silk shirt | shirt | KAI | SILK | GALA, CASUAL | DEVOTED | - | Kai asleep in a car after a long flight, hand still holding yours |
| HC43 | Black leather trousers | pants | KAI | SLEEK, MIDNIGHT | NIGHT, ROOFTOP | SPICE | - | Kai on a motorbike at 3 a.m., helmet under his arm |
| HC44 | Black patent pumps | shoes | KAI | FORMAL | GALA, NIGHT | DEVOTED | - | Kai giving a speech, finding you in the crowd |
| HC45 | Midnight cape coat | jacket | KAI | MIDNIGHT, FORMAL | OUTDOOR, GALA | ACHE | - | Kai alone on a dark observatory roof, staring at the sky |
| HC46 | Silver chain bag | handbag | KAI | SLEEK | NIGHT, GALA | SPICE | - | Kai stealing a sip of your champagne |
| HC47 | Navy wrap dress | dress | KAI | MIDNIGHT | NIGHT, CASUAL | ACHE | - | Kai as a boy, holding a telescope too big for him |
| HC48 | Charcoal cashmere sweater | shirt | KAI | SLEEK | COSY, CASUAL | DEVOTED | - | Kai in your old kitchen, eating your mom's empanadas |
| HC49 | Silk palazzo pants | pants | KAI | SILK | ROOFTOP, GALA | SPICE | - | Kai turning from a balcony rail, tie gone, collar open |
| HC50 | Black velvet blazer | jacket | KAI | FORMAL, MIDNIGHT | NIGHT, GALA | DEVOTED | - | Kai in a hospital corridor at dawn, waiting for you |

## Commons for him (50)

Worn by any guy on HIM dates. The memory is always with the named guy, so boosts only count on his dates. Slots: shoes, shirt, pants, jacket. 5 of 50 carry a 1-star power-up.

| id | name | slot | guy | taste | setting | class | power-up | memory (POV photo) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MC01 | Cream cable-knit sweater | shirt | DANIEL | KNIT, WARM | COSY, CAMPUS | SWEET | - | Daniel by a dorm window, sleeves over his hands, smiling at you |
| MC02 | Camel suit jacket | jacket | DANIEL | TAILORED, WARM | GALA, CAMPUS | DEVOTED | - | Daniel adjusting your corsage with shaky fingers |
| MC03 | Brown Chelsea boots | shoes | DANIEL | CLASSIC | CASUAL, OUTDOOR | SWEET | - | Daniel jumping in a puddle to make you laugh |
| MC04 | Tan chinos | pants | DANIEL | CLASSIC | CAMPUS, CASUAL | SWEET | - | Daniel on the quad lawn, book over his face |
| MC05 | Oxford blue shirt | shirt | DANIEL | CLASSIC, TAILORED | CAMPUS, GALA | DEVOTED | - | Daniel practising a presentation on you, nervous |
| MC06 | Shearling-collar jacket | jacket | DANIEL | WARM | OUTDOOR, COSY | SWEET | TENDER 1 | Daniel opening his jacket so you can share the warmth |
| MC07 | Navy knit polo | shirt | DANIEL | KNIT | CASUAL, OUTDOOR | SWEET | - | Daniel at a bowling alley, celebrating a gutter ball |
| MC08 | Grey flannel trousers | pants | DANIEL | TAILORED, WARM | GALA, COSY | DEVOTED | - | Daniel at Thanksgiving with your friends, carving badly |
| MC09 | White leather sneakers | shoes | DANIEL | CLASSIC | CASUAL, CAMPUS | SWEET | - | Daniel jogging backwards in front of you, teasing |
| MC10 | Corduroy trucker jacket | jacket | DANIEL | WARM, CLASSIC | CASUAL, OUTDOOR | ACHE | - | Daniel walking away after a fight, turning back once |
| MC11 | Fair Isle sweater | shirt | DANIEL | KNIT | COSY, OUTDOOR | SWEET | - | Daniel wearing a terrible holiday sweater, proud |
| MC12 | Dark selvedge jeans | pants | DANIEL | CLASSIC | CASUAL, STREET | SWEET | - | Daniel building a bookshelf, instructions upside down |
| MC13 | Cognac brogues | shoes | DANIEL | TAILORED | GALA, CAMPUS | DEVOTED | POISE 1 | Daniel standing up for you in a seminar |
| MC14 | Camel cashmere crewneck | shirt | DANIEL | WARM, KNIT | COSY, CASUAL | DEVOTED | - | Daniel making you soup when you had the flu |
| MC15 | Olive field jacket | jacket | DANIEL | CLASSIC | OUTDOOR, CAMPUS | ACHE | - | Daniel at the airport gate, waving one last time |
| MC16 | Khaki pleated trousers | pants | DANIEL | TAILORED | CAMPUS, GALA | SWEET | - | Daniel dancing badly at a wedding, pulling you in |
| MC17 | Suede desert boots | shoes | DANIEL | WARM | OUTDOOR, CASUAL | SWEET | - | Daniel carrying you piggyback after a twisted ankle |
| MC18 | Salmon linen shirt | shirt | THEO | LINEN, PASTEL | OUTDOOR, ROOFTOP | SWEET | - | Theo barefoot on a pier, sleeves rolled, reaching for you |
| MC19 | Paint-splattered work jacket | jacket | THEO | ARTSY | STREET, CASUAL | SPICE | - | Theo pinning you gently against a fresh wall, paint still wet |
| MC20 | Cream linen trousers | pants | THEO | LINEN | ROOFTOP, OUTDOOR | SWEET | - | Theo lying on a rooftop, pointing out shapes in the clouds |
| MC21 | Beat-up high-tops | shoes | THEO | ARTSY, VINTAGE | STREET, NIGHT | SPICE | - | Theo vaulting a fence, offering you a hand over it |
| MC22 | Vintage bowling shirt | shirt | THEO | VINTAGE, PASTEL | CASUAL, NIGHT | SWEET | - | Theo winning you a stuffed bear at a street fair |
| MC23 | Black hoodie with tag | jacket | THEO | VINTAGE | NIGHT, STREET | SPICE | EDGE 1 | Theo's eyes above a black mask, glinting |
| MC24 | Rolled painter pants | pants | THEO | ARTSY | STREET, CASUAL | SWEET | - | Theo in his studio, music loud, dancing with a brush |
| MC25 | Woven leather sandals | shoes | THEO | LINEN | OUTDOOR, ROOFTOP | SWEET | - | Theo's feet next to yours, dangling off a water tower |
| MC26 | Lilac knit vest | shirt | THEO | PASTEL | CASUAL, COSY | SWEET | - | Theo reading poetry aloud, badly, on purpose |
| MC27 | Washed denim jacket | jacket | THEO | VINTAGE | STREET, CASUAL | ACHE | - | Theo watching cops paint over his mural, jaw tight |
| MC28 | Soft salmon blazer | jacket | THEO | PASTEL, LINEN | GALA, CASUAL | DEVOTED | - | Theo at his first legit show, looking only at you |
| MC29 | Black cargo pants | pants | THEO | VINTAGE | NIGHT, STREET | SPICE | CHAOS 1 | Theo grinning, sirens behind you, both running |
| MC30 | Paint-flecked loafers | shoes | THEO | ARTSY, LINEN | CASUAL, GALA | SWEET | - | Theo teaching you to stencil on your kitchen floor |
| MC31 | Open-collar camp shirt | shirt | THEO | LINEN, ARTSY | ROOFTOP, NIGHT | SPICE | - | Theo in a doorway at midnight, paint on his collarbone |
| MC32 | Patched corduroy jacket | jacket | THEO | VINTAGE, ARTSY | COSY, STREET | SWEET | - | Theo asleep on a couch covered in sketches |
| MC33 | Drawstring linen shorts | pants | THEO | LINEN, PASTEL | OUTDOOR, CASUAL | SWEET | - | Theo running into the ocean fully clothed |
| MC34 | Midnight-blue tuxedo jacket | jacket | KAI | MIDNIGHT, FORMAL | GALA, NIGHT | DEVOTED | - | Kai at the foot of a glass staircase, holding out a hand |
| MC35 | Charcoal silk shirt | shirt | KAI | SILK, SLEEK | NIGHT, ROOFTOP | SPICE | - | Kai unbuttoning his cuffs, slowly, watching you |
| MC36 | Slim black trousers | pants | KAI | SLEEK, FORMAL | GALA, NIGHT | DEVOTED | - | Kai pacing his office, on the phone, stopping when you walk in |
| MC37 | Polished black derbies | shoes | KAI | FORMAL | GALA, NIGHT | DEVOTED | - | Kai stepping out of a car into camera flashes |
| MC38 | Navy double-breasted suit jacket | jacket | KAI | MIDNIGHT, TAILORED | GALA, ROOFTOP | SPICE | ALLURE 1 | Kai leaning close to whisper something, not touching you |
| MC39 | Black turtleneck | shirt | KAI | SLEEK | NIGHT, CASUAL | ACHE | - | Kai on a dark balcony, alone, rain on the glass |
| MC40 | Midnight wool overcoat | jacket | KAI | MIDNIGHT | OUTDOOR, NIGHT | DEVOTED | - | Kai holding an umbrella over you, getting soaked himself |
| MC41 | Pleated navy trousers | pants | KAI | MIDNIGHT, TAILORED | GALA, CASUAL | DEVOTED | - | Kai at your old childhood swing set, sitting on the too-small seat |
| MC42 | Velvet slippers | shoes | KAI | SLEEK, SILK | COSY, NIGHT | SPICE | - | Kai in his penthouse kitchen at 2 a.m., making you pasta |
| MC43 | White silk dress shirt | shirt | KAI | SILK, FORMAL | GALA, NIGHT | DEVOTED | - | Kai's tie undone, top button open, laughing for once |
| MC44 | Black leather jacket | jacket | KAI | SLEEK, MIDNIGHT | NIGHT, STREET | SPICE | POISE 1 | Kai on a motorbike, tossing you the spare helmet |
| MC45 | Grey cashmere joggers | pants | KAI | SLEEK | COSY, CASUAL | SWEET | - | Kai on his couch with a telescope manual, glasses on |
| MC46 | Navy suede loafers | shoes | KAI | MIDNIGHT | CASUAL, ROOFTOP | SWEET | - | Kai skipping a board meeting to walk with you |
| MC47 | Navy silk pyjama shirt | shirt | KAI | SILK, MIDNIGHT | COSY, NIGHT | SPICE | - | Kai half-asleep, reaching for you in the dark |
| MC48 | Charcoal dinner jacket | jacket | KAI | FORMAL | GALA, NIGHT | ACHE | - | Kai at his father's empty desk, hand on the chair |
| MC49 | Midnight tux trousers | pants | KAI | MIDNIGHT, FORMAL | GALA, ROOFTOP | DEVOTED | - | Kai straightening your necklace before you walk in |
| MC50 | Black Chelsea boots | shoes | KAI | SLEEK | STREET, NIGHT | ACHE | - | Kai walking away in the rain, then stopping |

## Rares (10) and legendaries (3)

Rares carry a short visual novel memory scene (4 to 8 beats). Legendaries carry a full POV cinematic and two 3-star power-ups. Scene and cinematic outlines below are briefs for the writer and video team.

**Rares**

| id | name | for | slot | guy | taste | setting | class | power-up | memory scene |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R01 | Aurora Print Slip Dress | her | dress | THEO | ARTSY, SILK | NIGHT, ROOFTOP | SWEET | TENDER 2 | GIFT PULL. Theo's studio at 4 a.m., painting the print. He says he couldn't stop seeing her in the colours. He hands her the first strip of fabric, still damp |
| R02 | Midnight Mural Hoodie | him | jacket | THEO | VINTAGE, ARTSY | NIGHT, STREET | SPICE | CHAOS 2 | Theo and Alicia hide from a patrol in a narrow doorway, his hood over both their heads. She can feel him laughing. He whispers: don't breathe |
| R03 | Peach Silk Kimono | her | jacket | THEO | PASTEL, SILK | ROOFTOP, COSY | DEVOTED | none | Morning on Theo's roof. He shows her the one painting he will never sell: her, asleep, from a night she doesn't remember |
| R04 | Paint-Kissed Overalls | him | pants | THEO | ARTSY, LINEN | STREET, CASUAL | SPICE | ALLURE 3 | Theo paints a small aurora on her wrist with his finger. Then on her collarbone. He asks if he should stop. She says no |
| R05 | Varsity Formal Tux | him | jacket | DANIEL | TAILORED, CLASSIC | GALA, CAMPUS | ACHE | TENDER 1 | Junior formal. Daniel came with someone else; they break up by the end of the night. He catches Alicia's eye across the room and mouths: save me |
| R06 | Library Cashmere Wrap | her | jacket | DANIEL | KNIT, WARM | COSY, CAMPUS | SWEET | POISE 2 | Finals week, 3 a.m., the library. Daniel falls asleep on her shoulder. She stays still for an hour so she doesn't wake him |
| R07 | Graduation Day Dress | her | dress | DANIEL | CLASSIC, TAILORED | OUTDOOR, GALA | DEVOTED | TENDER 3 | Graduation. Daniel finds her in the crowd, caps flying. He starts to say he's been in love with her since freshman year, and her friends drag her away |
| R08 | Vellistra Gala Gown | her | dress | KAI | MIDNIGHT, SILK | GALA, NIGHT | DEVOTED | POISE 3 | Kai's first gala. He gives a speech about his father without saying his name. Only Alicia knows. Afterwards he can't speak, and she just holds his hand |
| R09 | Observatory Coat | him | jacket | KAI | MIDNIGHT, FORMAL | OUTDOOR, ROOFTOP | ACHE | EDGE 2 | Kai's private observatory. Fifteen years of storm charts on the walls. He says he didn't want her to see it, didn't want her to think he's like his father |
| R10 | Silk Midnight Shirt | him | shirt | KAI | SILK, SLEEK | NIGHT, ROOFTOP | SPICE | ALLURE 2 | The elevator stalls between floors. Kai, who controls everything, has no plan. He laughs, really laughs, and doesn't step back when she steps in |

**Legendaries**

| id | name | for | slot | guy | taste | setting | class | power-ups | cinematic (POV) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| L01 | The Proposal Coat | him | jacket | DANIEL | TAILORED, WARM | ROOFTOP, GALA | DEVOTED | TENDER 3 + POISE 3 | Daniel's timeline, years later. Snow on a campus rooftop where they first met. Daniel, older, kneels with no speech at all, just "It was always you." She says yes. The lights of the city go on one by one behind him |
| L02 | LUMEN's Last Wall | her | dress | THEO | ARTSY, PASTEL | NIGHT, STREET | SPICE | ALLURE 3 + CHAOS 3 | Night. A giant mural of the two of them across a whole building. Sirens. Theo unmasks in front of the crowd and kisses her as the police lights wash over them. He doesn't run this time |
| L03 | The Storm Tuxedo | him | jacket | KAI | MIDNIGHT, FORMAL | ROOFTOP, GALA | ACHE | EDGE 3 + TENDER 3 | Kai's glass rooftop under a faint aurora. He finally says it, every word he never let himself say, the way his father never did. The aurora flares as he kisses her, and for one second it looks like it's holding them both together |

**Main-timeline memory (Fragment)**

- M00 "The Fall": unlocked in the hub intro, not pullable. The Fragment's only memory: falling out of the storm toward Alicia. No outfit, no boost. First card on the Memory Board.

## Notes and open items

**Location ids**

FIELD\_PAST, ALICIA\_APT\_BEDROOM, LITTLE\_BEAN, ASTRA\_STUDIO, ASTRA\_HALLWAY, BLOOM\_TERRACE, SPLIT\_SCREEN, DORM\_ROOM, LIBRARY\_HALL, LIBRARY\_STEPS, DOYLE\_KITCHEN, BUSHWICK\_STREET, BUSHWICK\_ALLEY, ROOFTOP\_BUSHWICK, ALICIA\_APT\_KAI, VELLISTRA\_ROOFTOP, VELLISTRA\_BALCONY. All clay scenes, customised per player.

**New outfit ids used in scripts**

- Alicia.college1, Alicia.theo1, Alicia.kai1 (her clothes before each date)
- Daniel.main1, Daniel.college1, Theo.main1, Theo.T1, Kai.main1, Connor.1
- Existing from the old reference sheet: Alicia.1, Alicia.2, Daniel.1, Kai.1, Theo.1
- On dates, Alicia (or the guy) appears in whatever the player styled.

**Open items**

- [ ] Soft fail target: the concept doc's Stability section says "restart the episode", but its Endings line and the bible say "back to the last completed season". The prototype uses restart the episode (crash can't happen in 5 episodes anyway).
- [ ] Boost cap: the concept doc says x1.5 in the scoring table and +1.6 under Memories. Prototype uses x1.5.
- [ ] Daniel timeline: the bible says each dates other people. D01 has both formal dates cancel, and R05 has Daniel with someone else who breaks up the same night. Check this stays inside the no-cheating rule.
- [ ] Connor's surname (Doyle) and LUMEN as Theo's tag name are new. Confirm.
- [ ] Maya appears by phone only in K01. The in-person meeting is saved for a later episode.
- [ ] HB/MB basics carry one taste tag each so every guy is reachable. Check that basics alone hit about 40 to 50 per date once the scorer is built.
