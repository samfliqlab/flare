import base64, json, subprocess, os, sys
R = '/home/user/flare/art/cgi'
F = R + '/flow'
def img(path, w, q=70):
    out = subprocess.run(['ffmpeg','-v','error','-i',path,'-vf',f'scale={w}:-2','-c:v','libwebp','-quality',str(q),'-f','webp','-'],capture_output=True,check=True).stdout
    return 'data:image/webp;base64,' + base64.b64encode(out).decode()
log = {}
for x in json.load(open(F+'/log.json')): log[os.path.basename(x['file'])] = float(x['cost'] or 0)
A = {}
avatars = {'alicia':['Alicia','Warm olive','Long chestnut waves','Honey brown','Cream knit + jeans'],
           'nia':['Nia','Deep brown','Long box braids','Dark brown','Denim jacket + black jeans'],
           'rose':['Rose','Fair, freckled','Copper shoulder waves','Grey-green','Cardigan + pleated skirt']}
for a in avatars:
    for k in (1,2): A[f'avatar.{a}.{k}'] = img(f'{F}/avatar.{a}.{k}.jpg', 900, 72)
    A[f'thumb.{a}'] = img(f'{F}/avatar.{a}.1.jpg', 900, 60)
looks = {'street':['Street artist',['HC18','HC20','HC23','HC24']],'pastel':['Pastel night',['HC25','HC28','HC27','HC29']],'gala':['Gala',['HC36','HC37','HC40','HC39']]}
for l,(n,items) in looks.items():
    for i in items: A['item.'+i] = img(f'/home/user/flare/art/raw/ITEM.{i}.jpg', 220, 70)
    for a in avatars:
        for k in (1,2): A[f'look.{a}.{k}.{l}'] = img(f'{F}/look.{a}.{k}.{l}.jpg', 300, 68)
for c in ['D01.1.1','T01.3.1','T01.4.2']: A['plate.'+c] = img(f'{F}/plate.{c}.jpg', 420, 68)
for c in ['OP00.3.1','T01.2.3']: A['final.'+c] = img(f'{F}/final.{c}.jpg', 420, 70)
for a in avatars:
    for k in (1,2):
        A[f'live.D01.1.1.{a}.{k}'] = img(f'{F}/live.D01.1.1.{a}.{k}.jpg', 420, 70)
        for c in ['T01.3.1','T01.4.2']:
            for l in looks: A[f'live.{c}.{a}.{k}.{l}'] = img(f'{F}/live.{c}.{a}.{k}.{l}.jpg', 420, 70)
cast = {'Daniel':'daniel.gpt.1','Theo':'theo.gpt.1','Kai':'kai.gptP.1','Gwen':'gwen.gptB.1','Connor':'connor.gptS.1','Maya':'maya.gptS.1','Young Maya':'maya_young.gptSame.1'}
for n,f in cast.items(): A['cast.'+n] = img(f'{R}/sheets/{f}.jpg', 900, 66)
cost = {k.replace('.jpg',''):v for k,v in log.items()}
items = {
 'HC18':['Paint-splash denim dress','dress',['ARTSY','VINTAGE'],['STREET','CASUAL']],
 'HC20':['High-top canvas sneakers','shoes',['ARTSY'],['STREET','NIGHT']],
 'HC23':['Patchwork tote','handbag',['ARTSY','VINTAGE'],['STREET','CASUAL']],
 'HC24':['Oversized bomber jacket','jacket',['VINTAGE'],['NIGHT','STREET']],
 'HC25':['Mint slip dress','dress',['PASTEL'],['ROOFTOP','NIGHT']],
 'HC28':['Retro platform sandals','shoes',['VINTAGE','PASTEL'],['OUTDOOR','ROOFTOP']],
 'HC27':['Beaded mini bag','handbag',['PASTEL','VINTAGE'],['NIGHT','ROOFTOP']],
 'HC29':['Cropped linen blazer','jacket',['LINEN'],['CASUAL','GALA']],
 'HC36':['Black column gown','dress',['SLEEK','FORMAL'],['GALA','NIGHT']],
 'HC37':['Silver strappy heels','shoes',['SLEEK'],['GALA','ROOFTOP']],
 'HC40':['Pearl minaudiere','handbag',['SLEEK','SILK'],['GALA','NIGHT']],
 'HC39':['Cropped tuxedo jacket','jacket',['FORMAL','SLEEK'],['GALA','NIGHT']],
}
allrows=json.load(open(F+'/log.json'))
data = {'spent':sum(float(x['cost'] or 0) for x in allrows),'n':len(allrows),'avatars':avatars,'looks':looks,'items':items,'cost':cost,'cast':list(cast)}
html = open(os.path.join(os.path.dirname(__file__),'template.html')).read()
html = html.replace('__DATA__', json.dumps(data).replace('<','\\u003c')).replace('__IMG__', json.dumps(A))
open(sys.argv[1] if len(sys.argv)>1 else 'flow.html','w').write(html)
print(len(html)//1024,'KB')
