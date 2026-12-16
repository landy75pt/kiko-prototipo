# Monta historias.js a partir de historias/NNN.md (bloco json + parágrafos separados por linha em branco).
import json,glob,re,sys
out=[]
for f in sorted(glob.glob('historias/*.md')):
    t=open(f).read()
    m=re.match(r'```json\n(.*?)\n```\n',t,re.S); fm=json.loads(m.group(1))
    paras=[p.strip() for p in t[m.end():].split('\n\n') if p.strip()]
    for c in fm['cenas']: assert 0<=c['de']<len(paras),(f,c)
    fm.update(palavras=sum(len(p.split()) for p in paras),paragrafos=paras,audio=fm.get('audio'))
    out.append(fm)
js='// Gerado por tools/montar.py a partir de historias/*.md. Não editar à mão.\nwindow.KIKO_HISTORIAS='+json.dumps(out,ensure_ascii=False,indent=0)+';\n'
open('historias.js','w').write(js); print(len(out),'histórias')
