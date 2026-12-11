// Builds content/media-manifest.json: every image the game shows, with its generation recipe.
// Pipeline (Flux Klein on Runware):
//   1. CLAY.<LOC>   an untextured grey-clay set for each location (text to image)
//   2. scenes       each script IMG is an edit of its location's clay, with face refs for whoever is in frame
//   3. items        product shots on a soft grey sweep (Cover Club style)
//   4. memories     POV photos of him (commons); 5-beat VN scenes (rares, legendaries)
//   5. studio       the hub studio design chain: 000 -> x00 -> xy0 -> xyz, each an edit of its parent
// Usage: node scripts/build-manifest.mjs [--variant cgi]
//   --variant cgi writes content/media-manifest.cgi.json: the same shots in the 3D game-CGI idol style.
import { readFile, writeFile } from 'node:fs/promises';

const story = JSON.parse(await readFile('content/story.json', 'utf8'));
const items = JSON.parse(await readFile('content/items.json', 'utf8'));
const memories = JSON.parse(await readFile('content/memories.json', 'utf8'));
const studio = JSON.parse(await readFile('content/studio.json', 'utf8'));
const VARIANT = process.argv.includes('--variant') ? process.argv[process.argv.indexOf('--variant') + 1] : null;
if (VARIANT && VARIANT !== 'cgi') throw new Error(`unknown variant ${VARIANT}`);

const STYLE_PHOTO = 'Photoreal cinematic film still, warm glowing romantic colour grade, soft bloom and halation, gentle aurora green and violet accents in the light, 35mm film grain, shallow depth of field, intimate visual novel framing. No text, no captions, no logos, no watermark.';

const STYLE_CGI = 'Polished real-time 3D game CGI, Unreal Engine 5 style render from a premium otome romance game, not a photograph: handsome K-pop idol looks, smooth skin with soft subsurface scattering, silky strand-rendered hair, eyes of natural size and shape with realistic irises, soft relaxed eyelids and small gentle catchlights (never glowing, never wide or staring), soft cinematic lighting with a gentle rim light and light bloom, gentle aurora green and violet accents in the light, shallow depth of field, intimate visual novel framing. Anatomy: natural adult proportions (head about one-eighth of body height, natural jaw and chin width, normal torso and leg length, shoulders in proportion to the head); both eyes the same size and shape, level, and looking the same way, with irises in deep natural colours (dark brown, deep grey-green) that are never bright amber, yellow or glowing and never look lit from inside; hands only in frame when the moment needs them, and then each hand has exactly five fingers in a relaxed, natural pose. No text, no captions, no logos, no watermark.';
const STYLE_CGI_SET = 'Polished real-time 3D game environment art, Unreal Engine 5 style background from a premium otome romance game, not a photograph: clean stylised materials, glossy cinematic lighting with gentle bloom, soft global illumination, gentle aurora green and violet accents in the light, shallow depth of field. No text, no captions, no logos, no watermark.';
export const STYLE = VARIANT === 'cgi' ? STYLE_CGI : STYLE_PHOTO;

const PEOPLE = {
  ALICIA: { ref: 'alicia', desc: 'the young woman from the reference (same face: honey-brown eyes, faint dimples, long wavy chestnut hair)' },
  DANIEL: { ref: 'daniel', desc: 'the young Korean-American man from the reference (same face and dark brown swept hair)' },
  THEO: { ref: 'theo', desc: 'the young man from the reference (same face, tousled golden-brown hair, small gold earrings)' },
  KAI: { ref: 'kai', desc: 'the young man from the reference (same face, black curls falling over his brow, pale green eyes, a faint scar)' },
  CONNOR: { ref: null, desc: 'Connor, a broad 28-year-old man with a buzzcut' },
  MAYA: { ref: null, desc: 'Maya, a warm Latina woman in her thirties with long dark wavy hair' },
};
if (VARIANT === 'cgi') {
  PEOPLE.DANIEL.desc = 'the young Korean-American man from the reference (same face, thick soft dark brown hair swept to the side)';
  PEOPLE.THEO.desc = 'the young Korean man from the reference (same face, tousled ash-golden blond hair, small gold hoop earrings)';
  PEOPLE.KAI.desc = 'the young Korean man from the reference (same face, black wavy curls over his brow, dark grey-green eyes, a faint scar through his eyebrow)';
}

const OUTFITS = {
  'Alicia.1': 'a cream cable-knit sweater dress under a camel wool coat, gold hoops',
  'Alicia.2': 'a soft lavender cardigan over a white camisole, a gold pendant necklace',
  'Alicia.college1': 'an oversized grey hoodie, hair in a messy bun',
  'Alicia.theo1': 'a denim jacket and black jeans',
  'Alicia.kai1': 'a silk robe, hair wrapped in a towel',
  'Daniel.1': 'a camel overcoat over a cream knit sweater',
  'Daniel.main1': 'a camel overcoat over a cream knit sweater',
  'Daniel.college1': 'a camel blazer over a cream knit sweater and a slightly ugly patterned tie',
  'Theo.1': 'a loose cream linen shirt open at the collar and linen trousers',
  'Theo.main1': 'a salmon linen shirt with rolled sleeves, ink on his fingers',
  'Theo.T1': 'a paint-flecked black hoodie, cream linen pants, a black mask pulled down around his neck',
  'Kai.1': 'a midnight-blue tuxedo with a white shirt and navy bow tie',
  'Kai.main1': 'a navy overshirt over a white tee, a silver watch',
  'Connor.1': 'an NYPD sweatshirt',
};

// Grey clay sets. Each scene shot at a location is an edit of its clay.
const LOCS = {
  FIELD_PAST: 'an open grassy field at night on the edge of a small town, a low wooden fence, wide sky taking up the upper half of the frame',
  ALICIA_APT_BEDROOM: 'a small Brooklyn apartment bedroom: a bed with rumpled duvet and pillows by a tall window, a nightstand, a clothes rail with garments, sketches pinned on the wall',
  LITTLE_BEAN: 'a cosy corner cafe: a bay window, a small round table for two by the window with two chairs, a counter with an espresso machine in the background, hanging pendant lamps',
  ASTRA_STUDIO: 'a large Brooklyn fashion design studio: exposed brick walls, a huge skylight, rolling clothing racks, dressmaker mannequins, a long cutting table, a big moodboard wall, a small raised platform for fittings',
  ASTRA_HALLWAY: 'a long narrow hallway in an old Brooklyn industrial building, doors along one side, ceiling lights, a door at the far end',
  BLOOM_TERRACE: 'a rooftop garden terrace in Brooklyn at night: gravel floor, planters with shrubs, strings of fairy lights overhead, a low parapet, the Manhattan skyline beyond, wide open sky',
  SPLIT_SCREEN: 'an abstract empty void',
  DORM_ROOM: 'a cluttered college dorm room: a desk with sketchbooks and fabric swatches, a mini fridge covered in polaroids, a bed with fairy lights, a window with snow outside, a mirror on the wardrobe door',
  LIBRARY_HALL: 'an old university library hall turned into a winter formal ballroom: tall wooden bookshelves, string lights strung between them, tall arched windows with snow outside, a polished wooden dance floor',
  LIBRARY_STEPS: 'wide stone steps outside an old university library at night, iron lamp posts, snow on the steps and balustrades',
  DOYLE_KITCHEN: 'a warm cluttered family kitchen in a Queens house: wooden cabinets, a fridge covered in magnets and photos, a kitchen island counter, a window over the sink',
  BUSHWICK_STREET: 'an empty Bushwick street at night: wet asphalt, a huge brick warehouse wall with a tall ladder against it, a sodium street lamp, parked cars',
  BUSHWICK_ALLEY: 'a narrow Bushwick alley at night: brick walls, a dumpster, a fire escape overhead, a wet ground',
  ROOFTOP_BUSHWICK: 'a tar rooftop in Bushwick at night: old fairy lights strung on poles, a water tower, low brick parapet, across the street a warehouse wall with a large mural',
  ALICIA_APT_KAI: 'a bright airy apartment full of plants: framed photos on the wall, a sofa, a door with a garment bag hanging from it, big windows',
  VELLISTRA_ROOFTOP: 'a glass-walled rooftop ballroom high above Manhattan: candlelit tables, a string quartet platform, a huge screen on one wall, a glass staircase, the city skyline all around',
  VELLISTRA_BALCONY: 'a quiet glass balcony high above Manhattan at night, a glass railing, the city lights far below',
};

// Shots where the script text alone is not enough to draw from.
const OVERRIDES = {
  'OP00.1.1': { refs: ['alicia'], prompt: 'Night, fifteen years ago. A little girl of eight (a child version of the reference woman, same eyes and chestnut hair) lies in the grass beside her mother Maya, a warm Latina woman with long dark wavy hair, under a huge green-violet aurora. Maya is beginning to glow with soft golden light, looking at her daughter with love. Further away in the field, a man and a small dark-curled boy watch the sky. Dreamlike, nostalgic, glowing.' },
  'OP00.2.1': { prompt: 'Close on the young woman waking with a gasp in bed, morning light through the window, wearing a soft lavender cardigan over a white camisole, a phone lighting up on the pillow next to her.' },
  'OP00.4.1': { prompt: 'Bright late-morning studio, exposed brick, rolling racks. Mannequins wear silk gowns in aurora greens and violets. A big moodboard of storm photographs. No people.' },
  'OP00.5.1': { prompt: 'A tall fit model stands on the small fitting platform in the studio, back to camera, in a simple nude slip, racks of clothes wheeled in behind her, late afternoon light. Her face is not visible.' },
  'OP00.7.2': { prompt: 'Close-up of the young woman on the rooftop at night, wrapped in a wool blanket, green aurora light rippling on her face, eyes wet, lips parted in awe.' },
  'OP00.7.4': { prompt: 'Low angle on the rooftop at night: the young man kneels on one knee holding an open ring box, eyes burning with emotion, wearing a midnight-blue tuxedo, green aurora above.' },
  'OP00.7.5': { prompt: 'Low angle on the rooftop at night: the young man kneels on one knee on the gravel, barefoot, in a loose cream linen shirt, smiling softly like he already knows the answer, green aurora above.' },
  'OP00.7.6': { prompt: 'Low angle on the rooftop at night: the young man still kneeling with the open ring box, confused, looking up; the aurora above pulses bright white.' },
  'OP00.N1': { refs: [], prompt: 'A small flat-screen TV on a dresser in a bedroom at dawn, showing a morning news broadcast: a female news anchor at a desk, and behind her on the screen a dramatic image of the sun erupting a huge solar flare. No readable text anywhere.' },
  'OP00.N2': { refs: ['alicia'], prompt: 'Close-up of the young woman on the rooftop at night wrapped in a wool blanket, shocked and frightened, staring down at someone kneeling in front of her, the green aurora above pulsing, a faint digital glitch distortion in the light.' },
  'HUB00.1.1': { prompt: 'Low angle on the rooftop at night: the young man still kneeling with the open ring box, worried, the aurora fading in the sky behind him.' },
  'HUB00.2.1': { prompt: 'Shaky point-of-view down the dark hallway at night, harsh ceiling lights flickering, motion blur, the door at the end.' },
  'HUB00.3.1': { prompt: 'Night. The young woman sits on the floor of the dark studio with her back against the closed door, knees up, breathing hard, wearing a cream sweater dress and camel coat. The studio is dark except for green aurora light pouring through the skylight.' },
  'HUB00.3.2': { prompt: 'Night in the dark studio. A small spark of green-gold light, the size of a fist, hovers in the air in front of the young woman sitting against the door; it trails ribbons of light; she stares at it, stunned.' },
  'HUB00.4.1': { loc: null, refs: ['alicia'], prompt: 'Point of view from high inside a stream of light, looking down at a frozen rooftop at night: a young woman with long wavy chestnut hair glows from within, her body cracking into three beams of light pulling in three directions. A bright spark dives from a dark tear in the sky and wraps around the cracks, holding them together. Ethereal, cosmic, golden and aurora green.' },
  'HUB00.5.1': { prompt: 'The studio at night slowly lighting up, warm lamps coming on one by one, clothing racks, a corkboard of photos, three empty portrait frames on the brick wall, a cracked glass panel glowing faintly, aurora through the skylight. No people.' },
  'HUB00.6.1': { prompt: 'The studio at night, cosy lamps on. Three portrait frames on the brick wall, two of them glowing softly. The door is closed; warm light under it. No people.' },
  'D01.1.2': { prompt: 'Close on a cluttered dorm desk at evening: a phone lighting up with a new message next to sketchbooks and fabric swatches, snow falling outside the window behind.' },
  'D01.2.1': { prompt: 'Evening in the dorm. The young woman, in an oversized grey hoodie and messy bun, holds a dress up against herself in front of the mirror, deciding, snow on the window.' },
  'D01.2.3': { prompt: 'The young man in a camel blazer, cream knit sweater and slightly ugly patterned tie stands at the bottom of a dorm stairwell, smiling warmly up at the camera.' },
  'D01.2.2': { prompt: 'The young man in a camel blazer, cream knit sweater and slightly ugly patterned tie stands at the bottom of a dorm stairwell looking up at the camera, stunned, lips parted, forgetting what he was going to say.' , loc: 'DORM_ROOM' },
  'D01.5.2': { prompt: 'On the snowy library steps at night the young man kneels holding an open ring box, wearing a camel overcoat over a cream knit, aurora light flickering around him like a glitch.' },
  'D01.5.3': { prompt: 'On the snowy library steps at night, the young man in a camel blazer looks at the camera, puzzled and concerned, snowflakes in his hair.' },
  'T01.2.1': { prompt: 'Empty Bushwick street at 1 a.m., wet asphalt, sodium light. On the huge brick wall, a half-finished glowing mural of two figures under a green-violet aurora. A ladder against the wall, a hooded figure at the top with a spray can.' },
  'T01.4.1': { refs: ['theo', 'alicia'] }, // "her" is Alicia: name-matching alone misses her
  'T01.2.3': { refs: ['alicia'], prompt: 'Close on a huge half-finished street mural on brick at night: a woman\'s face painted in aurora greens and violets, unmistakably the face of the reference woman, fresh spray paint glistening.' },
  'T01.3.1': { prompt: 'Behind a dumpster in the alley at night, an open duffel bag spilling folded clothes, blue police lights sweeping across the brick wall.' },
  'T01.3.2': { loc: 'BUSHWICK_ALLEY', prompt: 'The young man steps out of the alley at night smoothing his collar, in a soft lilac linen shirt and cream trousers, looking at the camera like she made him, blue light behind.' },
  'T01.5.2': { loc: 'ROOFTOP_BUSHWICK', refs: ['kai'], prompt: 'Across the street from the rooftop, the giant mural on the warehouse wall now shows the face of the reference man painted in aurora colours, glitching with digital distortion.' },
  'T01.5.3': { prompt: 'Close-up of two hands, a man\'s and a woman\'s, holding the same spray can together, green paint hissing onto brick, night, fairy-light bokeh.' },
  'K01.1.2': { prompt: 'Close on the young woman in a silk robe with her hair in a towel, eyes filling with tears, hand over her mouth, holding a phone, soft evening light.' },
  'K01.1.3': { prompt: 'A garment bag hanging on the apartment door, a small cream card pinned to it, evening light, plants around.' },
  'K01.1.4': { loc: 'VELLISTRA_ROOFTOP', prompt: 'The young man in a midnight-blue tuxedo at the top of a glass staircase, turning away from an older donor mid-sentence, staring at the camera, quietly undone.' },
  'K01.2.2': { prompt: 'Among elegant donors in black in the glass ballroom, the young man in a camel overcoat over a cream knit holds an open ring box, searching the crowd, a faint glitch distortion around him.' },
};

const shots = [];
const add = (s) => shots.push({ size: 'portrait', refs: [], ...s });

for (const [loc, desc] of Object.entries(LOCS)) {
  if (loc === 'SPLIT_SCREEN') continue;
  add({ code: `CLAY.${loc}`, group: 'clay', loc: null, prompt: `${desc}. Portrait composition, eye-level camera. Everything in the scene is untextured matte light-grey clay, like an unpainted 3D architectural model; even the sky and city are grey clay. Soft even studio light. No people, no text.`, raw: true });
}

// scene shots from the script
function walk(nodes, loc, out) {
  for (const n of nodes) {
    if (n.t === 'scene') loc = n.loc;
    if ((n.t === 'img' || n.t === 'placeholder') && loc !== 'SPLIT_SCREEN') out.push({ code: n.code, text: n.text, loc });
    if (n.branches) for (const b of Object.values(n.branches)) walk(b, loc, out);
    if (n.nodes) walk(n.nodes, loc, out);
  }
  return out;
}
const sceneShots = Object.values(story.episodes).flatMap((e) => walk(e.nodes, null, []));
for (const s of sceneShots) {
  const ov = OVERRIDES[s.code] ?? {};
  let text = ov.prompt ?? s.text;
  // inline outfit ids -> descriptions
  text = text.replace(/\((\w+\.\w+)(?::[^)]*)?\)/g, (m, id) => (OUTFITS[id] ? `(wearing ${OUTFITS[id]})` : m)).replace(/\((\w+\.\w+), ([^)]*)\)/g, '(wearing $2)');
  const who = ov.refs ?? Object.keys(PEOPLE).filter((p) => new RegExp(`\\b${p[0]}${p.slice(1).toLowerCase()}\\b`).test(s.text) && PEOPLE[p].ref).map((p) => PEOPLE[p].ref);
  const loc = ov.loc === undefined ? s.loc : ov.loc;
  add({ code: s.code, group: 'scene', loc, refs: [...new Set(who)], prompt: text });
}

// establishing shots for PLACE cards (no people)
const ESTAB = {
  ALICIA_APT_BEDROOM: 'Exterior establishing shot at dawn: a row of red-brick Brooklyn brownstones with stoops and leafy trees, soft pink morning light, one top-floor window lit warm.',
  LITTLE_BEAN: 'Exterior of a small corner cafe in Brooklyn in the morning: a dark green awning, a bay window glowing warm, a bench and bikes outside, steam from a cup on the outdoor table.',
  ASTRA_STUDIO: 'Exterior of an old red-brick industrial building in Brooklyn converted into design studios, tall factory windows, late morning sun, ivy, a wide steel door.',
  BLOOM_TERRACE: 'Wide establishing shot of a Brooklyn rooftop garden at night under an enormous rippling green and violet aurora, strings of fairy lights, the Manhattan skyline glowing beyond.',
  DORM_ROOM: 'A snowy college campus at dusk: old brick dorm buildings with warm lit windows, bare trees, snow on the paths, iron lamp posts glowing.',
  LIBRARY_HALL: 'Exterior of a grand old university library at night in falling snow, tall arched windows glowing warm with string lights inside, students in formal wear climbing the steps.',
  DOYLE_KITCHEN: 'Exterior of a modest two-storey family house in Queens at night: siding, a small porch light, a car in the driveway, a warm kitchen window.',
  BUSHWICK_STREET: 'An empty Bushwick street at 1 a.m.: wet asphalt reflecting orange sodium street lamps, brick warehouses covered in graffiti, steam rising from a grate.',
  ALICIA_APT_KAI: 'Exterior of an elegant pre-war Manhattan apartment building at evening, warm lit windows, a black town car waiting at the curb, city glow.',
  VELLISTRA_ROOFTOP: 'A sleek glass skyscraper in Manhattan at night, its glass-walled top floor glowing gold with a party, the city skyline all around, cars streaming below.',
};
for (const [loc, prompt] of Object.entries(ESTAB)) add({ code: `ESTAB.${loc}`, group: 'estab', loc: null, refs: [], prompt });

// title: the sky during the storm (animated into a loop by scripts/gen-title-video.mjs)
add({ code: 'TITLE.SKY', group: 'ui', loc: null, refs: [], prompt: 'Looking up at the night sky during the strongest solar storm in a century: enormous rippling curtains of green and violet aurora sweeping across the whole sky, a dense field of stars, a faint golden glow of a solar flare on the horizon, the dark silhouette of the Brooklyn skyline at the very bottom. Vast, epic, luminous, empty of people. Leave calm dark space in the middle of the frame.' });

// split shards and hub extras
add({ code: 'SPLIT.DANIEL', group: 'ui', loc: 'LIBRARY_HALL', refs: ['daniel'], prompt: 'The young man, a few years younger, laughing in a college library by day, warm sunlight, books, a camel sweater. Nostalgic and golden.' });
add({ code: 'SPLIT.THEO', group: 'ui', loc: 'BUSHWICK_STREET', refs: ['theo'], prompt: 'Night. The young man on a tall ladder against a brick wall, hood up, a spray can in hand, half-turned to the camera with a grin, a glowing aurora mural behind him.' });
add({ code: 'SPLIT.KAI', group: 'ui', loc: 'VELLISTRA_BALCONY', refs: ['kai'], prompt: 'Night. The young man in a midnight-blue tuxedo alone on a glass balcony high above Manhattan, hands on the railing, looking back at the camera.' });
add({ code: 'TITLE', group: 'ui', loc: 'BLOOM_TERRACE', refs: ['alicia'], prompt: 'Night. The young woman stands alone on the rooftop seen from behind three-quarters, face tilted up to an enormous green and violet aurora filling the sky, her long wavy chestnut hair lifting in the wind, the Brooklyn skyline glittering below. Epic, romantic, luminous.' });
for (const g of ['DANIEL', 'THEO', 'KAI']) {
  const look = { DANIEL: 'in a camel cashmere sweater, warm golden-hour light in a college quad', THEO: 'in a salmon linen shirt with rolled sleeves, paint on his fingers, night city lights behind him', KAI: 'in a midnight-blue suit, the Manhattan skyline at night behind him' }[g];
  add({ code: `PORTRAIT.${g}`, group: 'ui', loc: null, refs: [PEOPLE[g].ref], prompt: `Intimate portrait of ${PEOPLE[g].desc} ${look}, looking into the camera with a soft knowing smile. Chest-up, romantic.` });
}

// date venues (live reveal plates) + pre-built reveal fallbacks
const DEFAULT_LOOK = {
  TUT01: { who: null, prompt: 'A tall fashion model on the fitting platform in the studio at dusk, wearing a sleek black silk slip gown printed with aurora greens and violets, black strappy heels, a black blazer over her shoulders, holding a black clutch. Editorial pose, face partly in shadow.' },
  D01: { who: 'alicia', prompt: 'The young woman at the top of the dorm stairs in an oatmeal knit midi dress, tan loafers, a camel wool coat, a tan crossbody bag, looking down shyly, warm light, snow at the window.' },
  T01: { who: 'theo', prompt: 'The young man stepping out of the alley at night in a soft lilac linen shirt, cream linen trousers, white sneakers and a vintage denim jacket, looking like a sweet harmless boyfriend, blue light behind.' },
  K01: { who: 'alicia', prompt: 'The young woman at the top of the glass staircase in the rooftop ballroom, in a black silk column gown, silver strappy heels, a pearl clutch, a black blazer over her shoulders, cameras flashing.' },
};
const VENUE_LOC = { TUT01: 'ASTRA_STUDIO', D01: 'DORM_ROOM', T01: 'BUSHWICK_ALLEY', K01: 'VELLISTRA_ROOFTOP' };
for (const [id, look] of Object.entries(DEFAULT_LOOK)) {
  add({ code: `VENUE.${id}`, group: 'venue', loc: VENUE_LOC[id], refs: [], prompt: `${story.dates[id].setting}. Photoreal empty set, no people, the light and mood of the moment.` });
  add({ code: `REVEAL.${id}`, group: 'venue', loc: VENUE_LOC[id], refs: look.who ? [look.who] : [], prompt: look.prompt });
}

// styling base: the character standing in the venue in a plain base layer (the live look renders replace it)
const BASE_WHO = { TUT01: null, D01: 'alicia', T01: 'theo', K01: 'alicia' };
for (const [id, who] of Object.entries(BASE_WHO)) {
  const person = who === 'alicia' ? 'the young woman (image 2 shows her: keep the same face and hair exactly)' : who === 'theo' ? 'the young man (image 2 shows him: keep the same face and hair exactly)' : 'a tall fashion model with her face partly in shadow';
  const base = who === 'theo' ? 'a plain white undershirt and plain grey sweatpants, barefoot' : 'a plain nude-beige slip, barefoot, hair down';
  add({ code: `LOOK.${id}`, group: 'look', parent: `VENUE.${id}`, loc: null, refs: who ? [who] : [], prompt: `Edit this photo of the place. Add ${person} standing in the centre, full length from head to toe, facing the camera in a relaxed confident pose, wearing only ${base}. Keep the place, light and camera the same. ${STYLE}` });
}

// items
const TAG_LOOK = { MIDNIGHT: 'midnight-blue', SILK: 'silk', SLEEK: 'sleek minimal', FORMAL: 'formal', WARM: 'warm camel-toned', KNIT: 'knitted', CLASSIC: 'classic', TAILORED: 'tailored', ARTSY: 'artistic hand-painted', LINEN: 'linen', PASTEL: 'soft pastel', VINTAGE: 'vintage' };
const SLOT_WORD = { dress: 'dress', shoes: 'pair of shoes', shirt: 'top', pants: 'bottoms', handbag: 'handbag', jacket: 'jacket' };
for (const it of items) {
  const gender = it.for === 'her' ? "women's" : "men's";
  const look = it.taste.map((t) => TAG_LOOK[t]).filter(Boolean).join(', ');
  add({ code: `ITEM.${it.id}`, group: 'item', size: 'square', loc: null, raw: true, prompt: `Fashion e-commerce product photo of a single ${gender} ${it.name.toLowerCase()} (${SLOT_WORD[it.slot]}; ${look}), shown on an invisible ghost mannequin or neatly arranged, centred, whole garment in frame, on a seamless soft light-grey studio background, soft diffused light, subtle shadow. ${it.rarity === 'legendary' ? 'Luxurious couture detail, faint golden shimmer.' : it.rarity === 'rare' ? 'Premium designer detail.' : ''} No person, no text, no logo.` });
}

// memories: commons = one POV photo of him; rares and legendaries = 5-beat scenes
const GUY_REF = { DANIEL: 'daniel', THEO: 'theo', KAI: 'kai' };
for (const it of items.filter((i) => i.rarity === 'common')) {
  add({ code: `MEM.${it.id}`, group: 'memory', loc: null, refs: [GUY_REF[it.guy]], prompt: `First-person point-of-view photo, as if taken by his girlfriend (only her hands may be visible, never her face): ${it.memory.replace(/\byou\b/g, 'her').replace(/\byour\b/g, 'her')}. The man is ${PEOPLE[it.guy].desc}. Candid, intimate, nostalgic snapshot.` });
}
for (const [id, mem] of Object.entries(memories)) {
  mem.beats.forEach((b, k) => {
    const refs = [GUY_REF[mem.guy], ...(b.her ? ['alicia'] : [])];
    add({ code: `MEM.${id}.${k + 1}`, group: 'memory', loc: null, refs, prompt: `${b.img} The man is ${PEOPLE[mem.guy].desc}.${b.her ? ` The woman is ${PEOPLE.ALICIA.desc}.` : ' Point of view shot; the woman whose eyes we see through is never shown.'}` });
  });
}

// studio design chain
const parentOf = (d) => (d[2] !== '0' ? `${d[0]}${d[1]}0` : d[1] !== '0' ? `${d[0]}00` : null);
const codes = ['000'];
for (let a = 1; a <= 3; a++) { codes.push(`${a}00`); for (let b = 1; b <= 3; b++) { codes.push(`${a}${b}0`); for (let c = 1; c <= 3; c++) codes.push(`${a}${b}${c}`); } }
for (const d of codes) {
  const p = parentOf(d);
  if (!p) {
    add({ code: `STUDIO.${d}`, group: 'studio', loc: 'ASTRA_STUDIO', refs: [], prompt: studio.basePrompt });
    continue;
  }
  const slotIdx = d[2] !== '0' ? 2 : d[1] !== '0' ? 1 : 0;
  const slot = studio.slots[slotIdx];
  const opt = slot.options.find((o) => o.id === d[slotIdx]);
  add({ code: `STUDIO.${d}`, group: 'studio', parent: `STUDIO.${p}`, loc: null, refs: [], prompt: `Edit this studio photo. Change only the ${slot.edit}: ${opt.desc}. Keep everything else exactly the same: same camera, same layout, same skylight with aurora, same positions of the racks, the corkboard, the three portrait frames and the cracked glass panel. Photoreal.` });
}

if (VARIANT === 'cgi') {
  // Same shots, game-CGI wording. Product shots and grey clay sets stay as they are (they are reused, not regenerated).
  for (const sh of shots) {
    if (sh.group === 'item' || sh.group === 'clay') continue;
    // a venue shows the place she gets ready in, not the date itself: brief it as that place
    // the styling base: she stands on the floor, not on whatever is in the middle of the room
    if (sh.group === 'look') sh.prompt = sh.prompt.replace('standing in the centre,', 'standing on the floor in the middle of the room (never on furniture),');
    // venues are drawn from their description, not the shared clay layout: some layouts put a table
    // in the middle of the floor, and the styling base then has her standing on it
    if (sh.group === 'venue' && sh.code.startsWith('VENUE.')) sh.prompt = `${LOCS[sh.loc]}, getting ready for the evening (${story.dates[sh.code.slice(6)].setting}). Photoreal empty set, the light and mood of the moment. Keep an open stretch of clear floor in the centre of the frame, from the foreground back, where a person could stand: no table or furniture in the middle.`;
    if (sh.code.startsWith('VENUE.')) sh.loc = null;
    sh.prompt = sh.prompt
      .replace(/Photoreal empty set/g, 'Empty 3D game set')
      .replace(/ Photoreal\.$/, ' Polished 3D game CGI, same render style.')
      .replace(/^Edit this (studio )?photo/, (m, st) => `Edit this ${st ?? ''}image`)
      .replace(/^First-person point-of-view photo/, 'First-person point-of-view 3D CGI scene')
      .replace(/nostalgic snapshot\./, `nostalgic moment. ${STYLE}`);
    if (!sh.refs?.length && !['memory', 'look'].includes(sh.group)) {
      // empty sets: an environment-only style, or the character words in STYLE_CGI add a person
      sh.style = STYLE_CGI_SET;
      const empty = /no people/i.test(sh.prompt) || ['studio', 'venue', 'estab'].includes(sh.group);
      sh.prompt = sh.prompt.replace(STYLE, STYLE_CGI_SET);
      if (empty) sh.prompt = sh.prompt.replace(/\s*No people\.?\s*$/, '') + ' An empty room: no people, no figures, no mannequins, no faces.';
    }
  }
}
const manifest = { style: STYLE, people: PEOPLE, shots };
await writeFile(VARIANT ? `content/media-manifest.${VARIANT}.json` : 'content/media-manifest.json', JSON.stringify(manifest, null, 1));
const by = {};
for (const s of shots) by[s.group] = (by[s.group] ?? 0) + 1;
console.log(shots.length, 'shots', by);
