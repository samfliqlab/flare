# Builds the playable flow test (one self-contained HTML file) from the pre-built renders in art/cgi/flow,
# the game's compiled CGI stylesheet (run `npm run build && node scripts/build-variant.mjs cgi` first)
# and the item cards. Usage: python3 scripts/flow-page/build-game.py out.html
import base64, glob, json, os, subprocess, sys, tempfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
F = f'{ROOT}/art/cgi/flow'
AVATARS = {
    'alicia': {'skin': 'Warm olive', 'hair': 'Long chestnut waves', 'eyes': 'Honey brown', 'clothes': 'Cream knit + jeans'},
    'nia': {'skin': 'Deep brown', 'hair': 'Long box braids', 'eyes': 'Dark brown', 'clothes': 'Denim jacket + black jeans'},
    'rose': {'skin': 'Fair, freckled', 'hair': 'Copper shoulder waves', 'eyes': 'Grey-green', 'clothes': 'Sage cardigan + pleated skirt'},
}
SLOTS = ['dress', 'shoes', 'handbag', 'jacket']
PICKS = {'dress': ['HC18', 'HC25'], 'shoes': ['HC20', 'HC28'], 'handbag': ['HC23', 'HC27'], 'jacket': ['HC24', 'HC29']}
COMBOS = [''.join('b' if (n >> (3 - i)) & 1 else 'a' for i in range(4)) for n in range(16)]


MISSING = []


def enc(path, w, q=72, vf=None):
    if not os.path.exists(path):
        MISSING.append(os.path.basename(path))
        return ''
    filt = (vf + ',' if vf else '') + f'scale={w}:-2'
    # write to a file: piped webp leaves the RIFF size at 0 and browsers refuse it
    with tempfile.NamedTemporaryFile(suffix='.webp') as t:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', path, '-vf', filt, '-c:v', 'libwebp', '-quality', str(q), t.name], check=True)
        out = open(t.name, 'rb').read()
    return 'data:image/webp;base64,' + base64.b64encode(out).decode()


IMG = {'title': enc(f'{ROOT}/public/media/TITLE.SKY.webp', 540, 70)}
for a in AVATARS:
    IMG[f'hero.{a}'] = enc(f'{F}/hero.{a}.jpg', 600, 74)
    IMG[f'face.{a}'] = enc(f'{F}/avatar.{a}.1.jpg', 120, 78, 'crop=340:340:1170:20')
    IMG[f'live.D01.1.1.{a}'] = enc(f'{F}/live.D01.1.1.{a}.1.jpg', 600, 72)
    for c in COMBOS:
        IMG[f'look.{a}.{c}'] = enc(f'{F}/look.{a}.1.{c}.jpg', 600, 72)
        for code in ('T01.3.1', 'T01.4.2'):
            IMG[f'live.{code}.{a}.{c}'] = enc(f'{F}/live.{code}.{a}.1.{c}.jpg', 600, 72)
for code in ('OP00.3.1', 'T01.2.2', 'T01.2.3'):
    IMG[f'final.{code}'] = enc(f'{F}/final.{code}.jpg', 600, 74)
items = {x['id']: x for x in json.load(open(f'{ROOT}/content/items.json'))}
ITEMS = {}
for sl in SLOTS:
    for i in PICKS[sl]:
        IMG[f'item.{i}'] = enc(f'{ROOT}/public/media/ITEM.{i}.webp', 240, 76)
        x = items[i]
        ITEMS[i] = {'name': x['name'], 'rarity': x['rarity'], 'taste': x['taste'], 'setting': x['setting']}

css = open(glob.glob(f'{ROOT}/dist/cgi/assets/*.css')[0]).read()
data = {
    'avatars': AVATARS, 'slots': SLOTS, 'picks': {sl: [[i] for i in PICKS[sl]] for sl in SLOTS}, 'items': ITEMS,
    'taste': ['ARTSY', 'LINEN', 'PASTEL', 'VINTAGE'], 'setting': ['NIGHT', 'STREET', 'CASUAL'],
}
html = open(os.path.join(os.path.dirname(__file__), 'game.html')).read()
html = html.replace('__GAMECSS__', css).replace('__DATA__', json.dumps(data).replace('<', '\\u003c')).replace('__IMG__', json.dumps(IMG))
out = sys.argv[1] if len(sys.argv) > 1 else 'flow-game.html'
open(out, 'w').write(html)
print(out, len(html) // 1024, 'KB', len(IMG), 'images', 'missing', len(MISSING))
