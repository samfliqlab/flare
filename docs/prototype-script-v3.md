# Flare prototype script v3

Dec 11, 2026 · @Sam

## What changed from v2

v3 keeps v2's format and writing style and brings the three first episodes in line with the Save the Cat outlines.

- **Opening:** Maya says the theme line in the flashback. After the crack, three shards each show one guy's face.
- **Chemistry:** only from inside the three timelines. No chemistry in the opening or the main timeline.
- **Fragment:** snarky, knows very little. Her first memory comes back on the first jump; later ones come back at chemistry milestones.
- **Daniel D01:** now the Freshers Formal. Alicia's high-school boyfriend stands her up and Daniel offers to take her. Introduces Gwen.
- **Theo T01:** now opens with the viral mural of Alicia's face. She goes on a set-up date with Theo, not knowing who he is, then catches him painting her face that night.
- **Kai K01:** now opens at Maya's dinner party, with Maya in person. Kai doesn't show. Alicia goes to his gala, where he says something that shows he knows what's happening, then leaves.
- **Cut:** Connor's trust stat. R01 has no memory.
- **Items:** unchanged from v2, except R01.

## Script format

Every script block is plain text, one command per line, so Claude Code can parse it straight into JSON. Story follows [Flare: series bible v2](https://claude.ai/artifact/EZ3EvAmVzJtETNqkrYRyf3) and [Flare: Save the Cat outlines](https://claude.ai/artifact/8F4G81gg5uoNXnjVjRDhRo); rules follow [the concept doc](https://claude.ai/artifact/Cy54B5JM9kb4DEkg5rrNoP).

**Writing rules**

- A `PLACE` card every time the location changes.
- Key story facts spelled out in narration (the storm, a new timeline, who someone is).
- Grounded, modern dialogue. Nothing flowery.

**Commands**

| Command | Meaning |
| --- | --- |
| `== EPISODE id \| title \| timeline` | Starts an episode. Timeline: MAIN, DANIEL, THEO, KAI |
| `# SCENE id \| location \| time` | New scene. Location ids are listed in Notes |
| `PLACE[code]: name` | Establishing card: full-screen image and the place name, tap to continue |
| `TIMELINE: GUY` | "Timeline switched" title card |
| `IMG[code]: ...` | The clay image to show, with a fixed media code. Camera, who is in frame (outfit id), pose, expression, light |
| `NAR: ...` | Alicia's inner voice |
| `NAME: line` | Dialogue. NAME in caps |
| `FIRST: line` / `LATER: line` | Shown only on her first timeline jump, or only on later ones |
| `FX: ...` | GLITCH, FLICKER, CRACK3, FLASH, FADE, HUM, SHAKE |
| `CHOICE id` then `A:` / `B:` | Choice. `-> effect` after each option |
| `A> NAME: line` | Inside a CHOICE: a reply that plays only after that option |
| `PU: CATEGORY` | Where power-up choices can appear (dates only). Text generated from category and stars |
| `ROLL` | Roll button at this choice point (dates only) |
| `CHEM: GUY +n` | Chemistry change (timelines only) |
| `STAB: +n / -n / =n` | Timeline Stability change, or set |
| `PULL: FREE / PAID / GIFT` | Opens the pull screen |
| `DATE: id` | Opens the styling level. Brief is in the DATE block |
| `RESULT: HIGH / PASS / FAIL` | Branch after the date score |
| `GOTO id` / `UNLOCK id` / `END` | Flow |
| `PLACEHOLDER: ...` | Screen not built yet |

**DATE block**

```text
DATE id
  WHO: HER / HIM
  GUY: DANIEL / THEO / KAI
  SETTING: venue + moment, one line
  SETTING_TAGS: tags that score for setting fit (up to 30)
  TASTE_TAGS: tags this guy loves (up to 30)
  CLASS: SWEET / DEVOTED / ACHE / SPICE
  SLOTS: which slots are filled
  BRIEF: what the player is told, one or two lines
```

## Prototype numbers

Sized for a 5-episode prototype. All tunable.

**Date score (chemistry gained)**

- Taste fit: up to 30. Each worn item with one of his TASTE\_TAGS adds points, spread evenly over the filled slots.
- Setting fit: up to 30. Same, with SETTING\_TAGS.
- Base max 60. Then add memory boosts from worn items whose memory is with this guy and whose class matches the date: common +5%, rare +15%, legendary +30%. Added together, applied once. Cap x1.5.
- Chemistry only comes from inside the three timelines.

| Result | Score | Chemistry | Gems | Coins | Stability |
| --- | --- | --- | --- | --- | --- |
| HIGH | 45 or more | = score | 3 | 95 | +1 |
| PASS | 25 to 44 | = score | 3 | 65 | 0 |
| FAIL | under 25 | 0 | 0 | 20 | -2.5, replay the date |

**Timeline Stability**

- Hidden during the opening. Set to 100.
- At the split: drops to 50 (hidden until the hub).
- Shown first in the hub intro.
- Each episode played: -0.5. Scripted glitch in each first episode: -1.

**Fragment memories**

- M00 "The Fall" unlocks on the first jump (shown in the hub intro).
- Later Fragment memories unlock at chemistry milestones with any guy. None are reached in the prototype.

**Wallet at start (after the opening)**

- Gems: 150. Coins: 500.
- Chest: 100 gems. 10-pull: 1,000 gems. Free pull before every date.
- Discounted re-roll at the pre-date pull: 50 gems, once per date.
- "Get more gems" is a fake door: shows prices, first tap grants 100 gems, later taps show "coming soon".

**Charges**

- Commons: 50 charges, then +3 per season. Rares and legendaries: 5 to 10, +1 per season. Starter basics: unlimited.

**Pull odds**

- Common 92%, rare 7%, legendary 1%. Pity rises from pull 60, legendary guaranteed at 70.
- Inside a timeline, pulls give only that guy's items. Wardrobe pulls give any guy.
- Test switch: legendary guaranteed on the 3rd pull.

## Starter basics

Given in the opening, the same for every player. No memory, no power-up, unlimited charges. Unchanged from v2.

**Tag vocabulary**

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

Introduces all three guys in the main timeline, makes the solar storm clear, gives the gift pull (outfit only) and the starter basics, and ends on the shattered screen. No chemistry in the opening.

```text
== EPISODE OP00 | Storm Day | MAIN

# SCENE OP00.1 | FIELD_PAST | night, 15 years ago
PLACE[OP00.1.1]: Fifteen years ago
IMG[OP00.1.1]: Flashback. Young Alicia (8) and her mom Maya lie in a field under a green and violet aurora.
NAR: I was eight. A solar storm hit Earth, and the sky over our town turned green.
NAR: Mom and I were lying in the field behind our house, watching it.
IMG[OP00.1.2]: Close on Maya, smiling at young Alicia, aurora light on her face.
MAYA: Remember this, mija. You don't have to choose what looks right. You choose what you want.
IMG[OP00.1.3]: Maya glows. Young Alicia reaches for her.
NAR: Then Mom started to glow. And then she was gone.
NAR: The police said she walked out on us. Nobody believed what I saw. Kids make things up.
PLACEHOLDER: Cinematic of this scene replaces OP00.1 when ready.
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
PLACE[ESTAB.LITTLE_BEAN]: Little Bean Cafe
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
  RESULT_FIXED: R01 Aurora Print Slip Dress (rare; outfit only, no memory)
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

# SCENE OP00.8 | SPLIT_SCREEN | n/a
IMG[OP00.8.1]: The screen shatters into three shards. Left shard: Daniel's face, younger, laughing. Middle shard: Theo's face, hood half up, paint on his cheek. Right shard: Kai's face, serious, city lights behind him.
NAR: Three faces. Three lives. And somehow, all of them are mine.
SYSTEM: tap a shard to enter that timeline
  DANIEL -> GOTO D01
  THEO -> GOTO T01
  KAI -> GOTO K01
AFTER_FIRST_EPISODE -> GOTO HUB00 (plays once, whichever guy is first)
```

## Hub intro: the studio and the Fragment

Plays once, right after the player's first episode, whichever guy it was. No chemistry. Ends with the hub unlocked and the other two timelines waiting.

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
  A: "I need a minute. I'm so sorry."
  B: "Don't move. I'll be right back."
  A> DANIEL: Okay. Take a minute. Take ten. I'll be here.
  B> DANIEL: Ally, wait!
IMG[HUB00.1.2]: Alicia runs for the stairwell door, blanket falling off. Daniel half-stands, ring still open.

# SCENE HUB00.2 | ASTRA_HALLWAY | night
PLACE[ESTAB.ASTRA_HALLWAY]: Astra Studio · the hallway
IMG[HUB00.2.1]: Shaky POV down the dark studio hallway, lights flickering.
FX: SHAKE
NAR: My studio is two floors down. I need a locked door and five minutes to think.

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
FRAGMENT: So I think when you jump, I remember. And when you get close to one of them, I feel... brighter. Maybe that brings more back.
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

## Daniel episode 1: Freshers Formal

Freshman week. Daniel trips in the dorm hallway and Alicia helps him up; he falls for her on the spot. That night her high-school boyfriend stands her up for the Freshers Formal, and Daniel offers to take her as a friend. Tone: warm, funny, a little aching. Style: HER.

```text
== EPISODE D01 | Freshers Formal | DANIEL

# SCENE D01.1 | DORM_HALL | afternoon, 6 years ago
TIMELINE: DANIEL
PLACE[ESTAB.DORM_HALL]: Campus dorms · freshman week, six years ago
FX: GLITCH
IMG[D01.1.1]: A crowded dorm hallway, moving boxes everywhere. Alicia (Alicia.college1) holding a box of fabric. A tall guy (Daniel.college1) trips over a box and lands at her feet.
FIRST: NAR: Whoa. What just happened? One second I'm on a rooftop and Daniel is proposing.
FIRST: NAR: Now I'm eighteen again, moving into my college dorm. And I remember a whole other life. One where Daniel and I never got together.
FIRST: NAR: Both lives are in my head at the same time. And they both feel real.
LATER: NAR: It's happening again. Freshman year, in the life where Daniel and I are just friends.
DANIEL: Ow. Okay. That box came out of nowhere.
CHOICE D01.C1
  A: Help him up. "You okay?" -> CHEM: DANIEL +2
  B: Laugh. "That box has been there all day." -> CHEM: DANIEL +2
  A> DANIEL: I'm great. Never better. I'm Daniel. I live... (points) right there.
  B> DANIEL: Then I have no excuse. I'm Daniel. Hi.
IMG[D01.1.2]: Close on Daniel, looking at her a beat too long.
NAR: This is the first time I ever met Daniel. In my real life, he lent me a pen a week later, and we got together that same month.
NAR: In this life, that never happens. But the way he's looking at me... I didn't notice it the first time. I notice it now.

# SCENE D01.2 | DORM_ROOM | evening
PLACE[ESTAB.DORM_ROOM]: Alicia and Gwen's dorm room
IMG[D01.2.1]: A tiny dorm room, two beds, dresses laid out. Alicia and Gwen (Gwen.1) getting ready. Alicia staring at her phone.
NAR: This is Gwen, my roommate. In this life, she's my best friend.
NAR: Tonight is the Freshers Formal, the first big party of the year. My high-school boyfriend, Tyler, is supposed to drive up and take me.
IMG[D01.2.2]: Close on the phone. A text from Tyler: "cant make it tonight sorry babe"
GWEN: He did not.
ALICIA: He did.
GWEN: Okay. You're coming with me and my lab partner. It'll be weird, but it'll be fun weird.
IMG[D01.2.3]: A knock. Daniel in the open doorway, holding a tie.
DANIEL: Hey. Sorry. Thin walls. I heard. (beat) My date tonight is my laptop. So if you want someone to go with... as friends.
CHOICE D01.C2
  A: "As friends. Yes. Thank you." -> CHEM: DANIEL +2
  B: "You were listening through the wall?" -> CHEM: DANIEL +2
  A> DANIEL: Great. Cool. Great. Eight o'clock?
  B> DANIEL: In my defence, Gwen is very loud. Eight o'clock?
IMG[D01.2.4]: Daniel leaves. Gwen turns to Alicia, eyebrows up.
GWEN: Hallway guy. Nice.
ALICIA: It's not like that. He's just being nice.
CHOICE D01.CA
  A: "He's just being nice. Right?"
  B: "Okay, he's a little cute."
  A> GWEN: Sure. Guys always offer their whole night to be nice.
  B> GWEN: A little? Al, he looked at you like you invented the sun.
NAR: In my real life, I never went to this formal. I stayed in and waited for Tyler to call. He never did.
NAR: This time I'm going. And I want to look good.
PULL: FREE (pre-date; Daniel-timeline pool)
DATE: D01

DATE D01
  WHO: HER
  GUY: DANIEL
  SETTING: Freshers Formal in the student union hall, string lights, cheap punch
  SETTING_TAGS: CAMPUS, GALA, COSY
  TASTE_TAGS: CLASSIC, WARM, KNIT, TAILORED
  CLASS: SWEET
  SLOTS: dress, shoes, handbag, jacket
  BRIEF: Your first college formal, with a guy you met today. Warm and classic. Nothing that looks like you're trying too hard.

RESULT: HIGH
  IMG[D01.2.5]: Daniel at the bottom of the dorm stairs in a slightly too-big suit. He looks up and forgets what he was going to say.
  DANIEL: Oh. Wow. Okay. Hi. You look... hi.
RESULT: PASS
  IMG[D01.2.6]: Same, Daniel smiles warmly.
  DANIEL: Look at you. Okay, now I'm underdressed.
RESULT: FAIL
  DANIEL: You look great. You might be cold, though?
  NAR: He's right. Let me try again. -> replay DATE D01

# SCENE D01.3 | UNION_HALL | night
PLACE[ESTAB.UNION_HALL]: Freshers Formal · Student Union
IMG[D01.3.1]: Wide. A student union hall with string lights, a bad DJ, a bowl of bright red punch. Freshmen dancing awkwardly.
NAR: The Freshers Formal. Three hundred eighteen-year-olds who don't know anyone yet.
DANIEL: Okay. Strategy. We stand near the punch, we look mysterious, and we leave if it gets weird.
ALICIA: It's already weird.
DANIEL: Then we're doing great.
CHOICE D01.C3 (date choice 1)
  A: Drag him onto the dance floor. -> CHEM: DANIEL +3
  B: "Mysterious by the punch. I'm in." -> CHEM: DANIEL +2
  PU: EASE, CHAOS, TENDER
  ROLL
  A> DANIEL: I can't dance. I want that on the record.
  B> DANIEL: This punch is mostly sugar. I love it.
IMG[D01.3.2]: Daniel dancing badly and not caring, Alicia laughing.
NAR: He's a terrible dancer. He doesn't care at all. I'd forgotten how much I loved that about him.

# SCENE D01.4 | UNION_HALL | night
IMG[D01.4.1]: A slow song starts. Couples pair off. Daniel and Alicia stand awkwardly at the edge of the floor.
DANIEL: So. Slow song. We could sit this one out. Totally fine. Friends sit out slow songs all the time.
CHOICE D01.C4 (date choice 2)
  A: "One song. As friends." -> CHEM: DANIEL +3
  B: "Let's get some air." -> CHEM: DANIEL +2
  PU: TENDER, ALLURE, POISE
  ROLL
  A> DANIEL: As friends. Yeah. Totally.
  B> DANIEL: Air. Good. Air is great.
FX: FLICKER
IMG[D01.4.2]: For one frame Daniel is the main-timeline Daniel (Daniel.1), older, kneeling with the ring.
STAB: -1 (scripted glitch)
FX: GLITCH
IMG[D01.4.3]: Back to eighteen-year-old Daniel, puzzled.
NAR: For a second he was the other Daniel. Six years older, on the roof, with the ring.
DANIEL: You okay? You looked at me like you'd seen a ghost.

# SCENE D01.5 | CAMPUS_QUAD | night
PLACE[ESTAB.CAMPUS_QUAD]: The campus quad · after the formal
IMG[D01.5.1]: Walking back across a dark quad. Daniel has put his suit jacket over her shoulders.
ALICIA: Why did you offer? Tonight. You don't even know me.
DANIEL: Everyone should get a good first night. (beat) And I wanted to.
CHOICE D01.C5 (date choice 3)
  A: "I'm really glad it was you." -> CHEM: DANIEL +3
  B: "Same time next year? As friends?" -> CHEM: DANIEL +2
  PU: TENDER, POISE, EASE
  ROLL
  A> DANIEL: (quiet) Yeah. Me too.
  B> DANIEL: (a little too fast) Friends. Yeah. Definitely.
NAR: He fell for me today. In the hallway, with a box on his foot.
NAR: It's going to take me years to notice. Unless this time, I'm paying attention.
STAB: -0.5 (episode creep)
FX: FLASH -> GOTO HUB00 if first episode, else HUB
END
```

## Theo episode 1: Viral

In this life Alicia was adopted by the Doyles and is a fashion student. A LUMEN mural of her face has gone viral. Her brother Connor, a cop, is furious. That night she goes on a set-up date with a guy called Theo, and on the way home catches LUMEN painting her face again. It's Theo. Tone: fun, flirty, a little dangerous. Style: HER.

```text
== EPISODE T01 | Viral | THEO

# SCENE T01.1 | DOYLE_KITCHEN | morning
TIMELINE: THEO
PLACE[ESTAB.DOYLE_KITCHEN]: The Doyle house · Queens
FX: GLITCH
IMG[T01.1.1]: A warm, cluttered family kitchen. Alicia (Alicia.theo1) at the counter, staring at her phone. Connor (Connor.1) behind her, also staring at his phone.
FIRST: NAR: Whoa. What just happened? One second I'm on a rooftop and Daniel is proposing.
FIRST: NAR: Now I'm in a kitchen in Queens, and I remember a whole other life. A family I never had.
FIRST: NAR: Both lives are in my head at the same time. And they both feel real.
LATER: NAR: It's happening again. I'm at the Doyles', in the life where I grew up with them.
NAR: In this life, the Doyles adopted me when I was nine. I'm in my last year of fashion school. And this is my brother, Connor. He's a cop.
IMG[T01.1.2]: Close on Alicia's phone. A post with 2 million views: a huge mural of a woman's face in green and violet light. Her face. Caption: "Who is LUMEN's mystery girl?"
NAR: That's my face. Twenty feet tall, on a warehouse in Red Hook.
NAR: LUMEN is a street artist. Nobody knows who he is. He paints glowing skies on buildings all over the city, and the police want him badly.
CONNOR: He painted my sister. On a wall. This guy is a menace.
ALICIA: I've had forty messages since six a.m. Someone asked for my autograph at the bodega.
CONNOR: I'm going to find him, Al. I'm on his case now. Personally.
CHOICE T01.C1
  A: "Good. Find him."
  B: "Why would he paint me? I've never met him."
  A> CONNOR: Oh, I will. Nobody does this to my family.
  B> CONNOR: That's what scares me. He knows your face.

# SCENE T01.2 | DOYLE_KITCHEN | evening
IMG[T01.2.1]: Alicia's phone buzzing. A text from Gwen.
NAR: Gwen is my best friend from fashion school. She's been setting me up on dates for a year. They never go well.
IMG[T01.2.2]: Close on the phone. GWEN: "DO NOT cancel tonight. His name is Theo. He's in my printmaking class. He's cute and he's weird in a good way."
CHOICE T01.CA
  A: Text back: "My face is on a wall. I'm not in a dating mood."
  B: Text back: "Fine. One drink."
  A> NAR: Gwen replies: "That's exactly why you need a drink. GO."
  B> NAR: Gwen replies: "One drink is how all great love stories start."
NAR: Fine. One drink. And I'm going to look good doing it.
PULL: FREE (pre-date; Theo-timeline pool)
DATE: T01

DATE T01
  WHO: HER
  GUY: THEO
  SETTING: a first date at a small bar in Bushwick, candles and old records
  SETTING_TAGS: NIGHT, STREET, CASUAL
  TASTE_TAGS: ARTSY, LINEN, PASTEL, VINTAGE
  CLASS: SPICE
  SLOTS: dress, shoes, handbag, jacket
  BRIEF: A set-up date with an artist. Relaxed, a bit creative. Look like yourself, just the best version.

RESULT: HIGH
  IMG[T01.2.3]: Theo (Theo.T1) at the bar stands up when she walks in. He stares, then grins.
  THEO: Gwen undersold you. Massively.
RESULT: PASS
  THEO: Hey. You came. Gwen said you might bail.
RESULT: FAIL
  THEO: Hi. You look... like you'd rather be somewhere else.
  NAR: He's not wrong. Let me try again. -> replay DATE T01

# SCENE T01.3 | BUSHWICK_BAR | night
PLACE[ESTAB.BUSHWICK_BAR]: The Low Note · Bushwick
IMG[T01.3.1]: A small, dim bar, candles in jars, a record playing. Alicia and Theo in a corner booth. A faint smudge of green paint on his knuckle.
NAR: In my other life, Theo is my work husband. In this one, I've never met him before tonight.
THEO: So. Gwen says you're having a weird week.
ALICIA: My face went viral on the side of a warehouse. My brother is a cop and he's taking it personally. So, yes.
THEO: (careful) And how do you feel about it? The painting.
CHOICE T01.C2 (date choice 1)
  A: "Furious. He didn't ask." -> CHEM: THEO +2
  B: "Honestly? It's kind of beautiful. Don't tell Connor." -> CHEM: THEO +3
  PU: EDGE, CHAOS, TENDER
  ROLL
  A> THEO: Fair. Maybe he didn't know how to find you.
  B> THEO: (smiling into his drink) Your secret's safe.
IMG[T01.3.2]: The TV above the bar shows the mural on the news.
FX: FLICKER
IMG[T01.3.3]: For one frame, the painted face on the TV changes to Kai's.
STAB: -1 (scripted glitch)
FX: GLITCH
NAR: For a second, the face on the wall wasn't mine. It was Kai's.
THEO: You okay? You went somewhere just now.
CHOICE T01.C3 (date choice 2)
  A: "I'm here. I'm just having a strange night." -> CHEM: THEO +2
  B: "Tell me something true about you. Quick." -> CHEM: THEO +3
  PU: ALLURE, TENDER, EASE
  ROLL
  A> THEO: Strange is good. Strange is my favourite.
  B> THEO: I don't sleep much. I'm usually out at night, working. (beat) Painting.

# SCENE T01.4 | BUSHWICK_STREET | 1 a.m.
PLACE[ESTAB.BUSHWICK_STREET]: Bushwick · 1 a.m.
IMG[T01.4.1]: Empty street, wet asphalt. Alicia walking home alone. On a huge brick wall, a half-finished mural of her face in green light. A hooded figure up a ladder.
NAR: Theo said goodnight at the subway. No kiss. I'm a little disappointed.
NAR: Then I turn the corner, and there's another mural. Of me. Still wet. And LUMEN is up the ladder, painting it.
NAR: I should call Connor. I should definitely call Connor.
IMG[T01.4.2]: The figure turns. The hood falls. It's Theo, paint on his cheek, the same green as his knuckle.
THEO: (soft, not surprised) There you are.
ALICIA: You're LUMEN?
THEO: Not so loud. And yes.
NAR: The guy I just had a date with has been painting my face all over the city.
CHOICE T01.C4 (date choice 3)
  A: "You set this whole date up. You knew who I was." -> CHEM: THEO +2
  B: Take out your phone. "My brother's a cop." -> CHEM: THEO +2
  PU: EDGE, ALLURE, CHAOS
  ROLL
  A> THEO: I didn't. Gwen did. I nearly fell off my chair when you walked in.
  B> THEO: I know. That's what makes this fun.
FX: HUM
NAR: Sirens. Two blocks away, and getting closer.
THEO: That's my cue. (he grins) This was a great first date, Alicia.
IMG[T01.4.3]: Theo drops off the ladder and runs, laughing, into the dark. Alicia alone in front of her own face.
NAR: I have my phone in my hand. Connor's number is right there.
NAR: I put it back in my pocket.
STAB: -0.5 (episode creep)
FX: FLASH -> GOTO HUB00 if first episode, else HUB
END
```

## Kai episode 1: The Dinner Party

In this life Maya is alive and Kai's dad Luca vanished instead. Alicia lands at her mother's dinner party. Kai was invited but never comes; his dark mansion sits across the street. Maya sends Alicia to his foundation gala, his one night out a year. There, Kai says something that shows he knows what is happening to her, then leaves. Tone: emotional, then charged. Style: HER.

```text
== EPISODE K01 | The Dinner Party | KAI

# SCENE K01.1 | MAYA_HOUSE | evening
TIMELINE: KAI
PLACE[ESTAB.MAYA_HOUSE]: The Reyes house · Brooklyn Heights
FX: GLITCH
IMG[K01.1.1]: A warm brownstone dining room, candles, ten guests around a long table, laughter. Alicia (Alicia.kai1) in the doorway, frozen.
FIRST: NAR: Whoa. What just happened? One second I'm on a rooftop and Daniel is proposing.
FIRST: NAR: Now I'm at a dinner party in Brooklyn Heights, and I remember a whole other life. One I never lived.
FIRST: NAR: Both lives are in my head at the same time. And they both feel real.
LATER: NAR: It's happening again. I'm at Mom's house, in the life where she never left.
IMG[K01.1.2]: Maya (Maya.1: fifties, warm, silver streak in her dark hair) comes through the kitchen door carrying a dish, sees Alicia and lights up.
MAYA: Mija! You came. Come here, come here.
NAR: That's my mom. Fifteen years older than the last time I saw her. Alive.
NAR: In this life, the storm never took her. It took Kai's dad instead.
CHOICE K01.C1
  A: Hug her and don't let go.
  B: "Mom. You're here."
  A> MAYA: (laughing) Okay, okay. You saw me on Sunday. What's gotten into you?
  B> MAYA: Of course I'm here. It's my house. Are you feeling okay?
IMG[K01.1.3]: An empty chair at the table, a place card: KAI.
MAYA: I invited Kai. Again. He said he'd come. Again.
IMG[K01.1.4]: Alicia at the window. Across the street, a huge, dark modern house, every window black.
NAR: That's Kai's house. In this life, Kai and I grew up across the street from each other.
NAR: His dad, Luca, disappeared in the storm when we were kids. Kai never really came back from that.
NAR: Now he's a billionaire. He runs a company that studies solar storms. And he never comes to anything.
MAYA: (beside her) He's lonely in there. He thinks if he stops wanting things, nothing can hurt him.
MAYA: But you can't stop wanting things just to keep from being hurt. Somebody needs to tell him that.

# SCENE K01.2 | MAYA_HOUSE | later
IMG[K01.2.1]: Maya pressing a thick cream envelope into Alicia's hands. Gold lettering: THE VELLISTRA GALA.
MAYA: His foundation's gala is on Friday. It's the only night of the year he leaves that house. He has to go. It's his name on the door.
MAYA: Go. Drag him back to the living.
CHOICE K01.CA
  A: "He won't want to see me."
  B: "Okay. For you."
  A> MAYA: He always wants to see you. He just won't admit it.
  B> MAYA: Not for me. For him. And maybe a little for you.
NAR: I have no idea how long I'll be in this life. But I'm going to that gala.
PULL: FREE (pre-date; Kai-timeline pool)
DATE: K01

DATE K01
  WHO: HER
  GUY: KAI
  SETTING: black-tie charity gala on a glass rooftop in Manhattan, the Vellistra Foundation
  SETTING_TAGS: GALA, NIGHT, ROOFTOP
  TASTE_TAGS: MIDNIGHT, SLEEK, SILK, FORMAL
  CLASS: DEVOTED
  SLOTS: dress, shoes, handbag, jacket
  BRIEF: Cameras, donors and money. Kai will pretend not to notice what you wear. He'll notice.

RESULT: HIGH
  IMG[K01.2.2]: Kai (Kai.1) at the top of a glass staircase. He stops mid-sentence with a donor and doesn't start again.
  KAI: (quiet) Alicia.
RESULT: PASS
  KAI: Alicia. You... came. Okay.
RESULT: FAIL
  KAI: You'll be cold up there. And photographed. Mostly photographed.
  NAR: Let me try again. -> replay DATE K01

# SCENE K01.3 | VELLISTRA_ROOFTOP | Friday night
PLACE[ESTAB.VELLISTRA_ROOFTOP]: The Vellistra Gala · Manhattan
IMG[K01.3.1]: Wide. Glass rooftop ballroom, candles, a string quartet, a huge screen showing slow solar footage.
NAR: The Vellistra Foundation for Solar Research. After his dad vanished, Kai built a billion-dollar company to study the storms.
KAI: Your mom sent you.
ALICIA: My mom sent me.
KAI: (sighs) Of course she did. Smile at the man in the bow tie. He's giving us twelve million.
CHOICE K01.C2 (date choice 1)
  A: Charm the donor. -> CHEM: KAI +2
  B: "Steal me a drink and get me out of here." -> CHEM: KAI +3
  PU: POISE, CHAOS, EASE
  ROLL
  A> KAI: (watching her work the room) ...You're better at this than me.
  B> KAI: (almost a smile) Balcony. Two minutes. Don't tell anyone.
FX: FLICKER
IMG[K01.3.2]: For one frame, among the donors, Daniel stands holding a ring box, searching the crowd.
STAB: -1 (scripted glitch)
FX: GLITCH
NAR: For a second, I saw Daniel in the crowd. Holding the ring. Looking for me.

# SCENE K01.4 | VELLISTRA_BALCONY | night
PLACE[ESTAB.VELLISTRA_BALCONY]: The balcony · Vellistra Gala
IMG[K01.4.1]: A quiet glass balcony, the city below. Kai's tie loosened. He's staring at her.
KAI: You flinched just now. Like you saw something that wasn't there.
ALICIA: It's been a weird night.
CHOICE K01.C3 (date choice 2)
  A: "Why are you looking at me like that?" -> CHEM: KAI +2
  B: "You used to talk to me, Kai. What happened?" -> CHEM: KAI +3
  PU: EDGE, TENDER, POISE
  ROLL
  A> KAI: Because you're flickering. At the edges. Like he did.
  B> KAI: (quiet) My dad happened. And now... (he stops) You're flickering. At the edges. Like he did.
NAR: Like he did. His dad. The night of the storm.
NAR: He can see it. He can see what's happening to me.
ALICIA: Kai. What do you mean, like he did?
CHOICE K01.C4 (date choice 3)
  A: Grab his hand before he can leave. -> CHEM: KAI +3
  B: "Please. Nobody else believes me." -> CHEM: KAI +3
  PU: TENDER, ALLURE, EDGE
  ROLL
  A> KAI: (looks at her hand for a long time, then gently lets go) Not tonight.
  B> KAI: (something breaks in his face, then closes again) I believe you. That's the problem.
KAI: I have to go. Tell your mom thank you for the invitation.
IMG[K01.4.2]: Kai walking away through the glass doors without looking back.
NAR: He knows something. Maybe everything.
NAR: And in this life, my mother is alive, waiting for me to come home and tell her how it went.
STAB: -0.5 (episode creep)
FX: FLASH -> GOTO HUB00 if first episode, else HUB
END
```

## Fragment hub barks

Short lines the Fragment says in the hub. Pick one at random per trigger; never repeat the last one. Unchanged from v2.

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

Worn by Alicia. Each carries one POV photo memory of one guy, with a one-line caption. Slot "pants" covers all bottoms. 5 of 50 carry a 1-star power-up. Unchanged from v2.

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

Worn by any guy on HIM dates. The memory is always with the named guy, so boosts only count on his dates. Slots: shoes, shirt, pants, jacket. 5 of 50 carry a 1-star power-up. Unchanged from v2.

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

## Rares and legendaries

Rares carry a short visual novel memory scene (4 to 8 beats). Legendaries carry a full POV cinematic and two 3-star power-ups. Only change from v2: R01 has no memory.

**Rares**

| id | name | for | slot | guy | taste | setting | class | power-up | memory scene |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R01 | Aurora Print Slip Dress | her | dress | THEO | ARTSY, SILK | NIGHT, ROOFTOP | SWEET | TENDER 2 | GIFT PULL in the opening. No memory, so no date boost. Outfit and power-up only |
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
| L03 | The Storm Tuxedo | him | jacket | KAI | MIDNIGHT, FORMAL | ROOFTOP, GALA | ACHE | EDGE 3 + TENDER 3 | Kai's glass rooftop under a faint aurora. He finally says it, every word he never let himself say, the way his father never did. The aurora flares as he kisses her |

**Main-timeline memory (Fragment)**

- M00 "The Fall": unlocked on the first jump, shown in the hub intro, not pullable. The Fragment falling out of the storm toward Alicia. No outfit, no boost. First card on the Memory Board.

## Notes and open items

**Location ids**

FIELD\_PAST, ALICIA\_APT\_BEDROOM, LITTLE\_BEAN, ASTRA\_STUDIO, ASTRA\_HALLWAY, BLOOM\_TERRACE, SPLIT\_SCREEN, DORM\_HALL, DORM\_ROOM, UNION\_HALL, CAMPUS\_QUAD, DOYLE\_KITCHEN, BUSHWICK\_BAR, BUSHWICK\_STREET, MAYA\_HOUSE, VELLISTRA\_ROOFTOP, VELLISTRA\_BALCONY. All clay scenes, customised per player.

**Outfit ids used in scripts**

- Main timeline: Alicia.2, Alicia.1, Daniel.main1, Daniel.1, Theo.main1, Kai.main1
- Daniel timeline: Alicia.college1, Daniel.college1, Gwen.1
- Theo timeline: Alicia.theo1, Theo.T1, Connor.1
- Kai timeline: Alicia.kai1, Maya.1, Kai.1
- On dates, Alicia (or the guy) appears in whatever the player styled.

**New characters in v3**

- Gwen: Alicia's best friend in the Daniel and Theo timelines. Roommate in Daniel's; fashion-school friend in Theo's.
- Tyler: Alicia's high-school boyfriend in Daniel's timeline. Offscreen; stands her up.
- The Low Note: bar in Bushwick where Alicia and Theo have their first date.

**Open items**

- [ ] Add Gwen, Tyler and the new episode openings to the bible.
- [ ] Theo's timeline: Alicia is a fashion student here, living with the Doyles. Confirm.
- [ ] Kai's timeline: Maya and Alicia's family house sits across the street from Kai's. Confirm.
- [ ] Boost cap and soft fail target are still open from v2 (x1.5 vs +1.6; restart episode vs last season).
