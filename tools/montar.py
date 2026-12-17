# Monta historias.js a partir de historias/NNN.md (bloco json + parágrafos separados por linha em branco).
import json,glob,re,sys,os
out=[]
for f in sorted(glob.glob('historias/*.md')):
    t=open(f).read()
    m=re.match(r'```json\n(.*?)\n```\n',t,re.S); fm=json.loads(m.group(1))
    paras=[p.strip() for p in t[m.end():].split('\n\n') if p.strip()]
    for c in fm['cenas']: assert 0<=c['de']<len(paras),(f,c)
    fm.update(palavras=sum(len(p.split()) for p in paras),paragrafos=paras,audio=fm.get('audio'))
    a='audio/pt/h%d'%fm['id']  # voz PT gravada (Fola)
    if os.path.exists(a+'.mp3'):
        fm['audio']=a+'.mp3?v=%d'%(os.path.getsize(a+'.mp3')%100000); fm['marcas']=json.load(open(a+'.json')) if os.path.exists(a+'.json') else None
        if fm['marcas']: assert len(fm['marcas'])==len(paras),(f,'marcas')
    out.append(fm)
js='// Gerado por tools/montar.py a partir de historias/*.md. Não editar à mão.\nwindow.KIKO_HISTORIAS='+json.dumps(out,ensure_ascii=False,indent=0)+';\n'
open('historias.js','w').write(js); print(len(out),'histórias')

# Traduções: historias/<língua>/NNN.md, com o mesmo número de parágrafos do original (as cenas usam os números dos parágrafos).
# Cabeçalho json só com id, titulo, licao (e serie, se houver). Gera historias-<língua>.js.
import os
orig={h['id']:h for h in out}
for d in sorted(glob.glob('historias/*/')):
    lg=os.path.basename(d.rstrip('/'))
    if lg=='arquivo': continue
    tr={}
    for f in sorted(glob.glob(d+'*.md')):
        t=open(f).read()
        m=re.match(r'```json\n(.*?)\n```\n',t,re.S); fm=json.loads(m.group(1))
        paras=[p.strip() for p in t[m.end():].split('\n\n') if p.strip()]
        o=orig[fm['id']]
        assert len(paras)==len(o['paragrafos']),(f,len(paras),len(o['paragrafos']))
        e={'titulo':fm['titulo'],'licao':fm['licao'],'paragrafos':paras}
        if fm.get('serie'): e['serie']=fm['serie']
        # áudio gravado nesta língua: audio/<língua>/h<id>.mp3 + .json (início de cada parágrafo, em segundos)
        a='audio/%s/h%d'%(lg,fm['id'])
        if os.path.exists(a+'.mp3'):
            e['audio']=a+'.mp3?v=%d'%(os.path.getsize(a+'.mp3')%100000); e['marcas']=json.load(open(a+'.json')) if os.path.exists(a+'.json') else None
            if e['marcas']: assert len(e['marcas'])==len(paras),(f,'marcas')
        else: e['audio']=None; e['marcas']=None
        tr[fm['id']]=e
    js='// Gerado por tools/montar.py a partir de historias/'+lg+'/*.md. Não editar à mão.\nwindow.KIKO_TRAD=window.KIKO_TRAD||{};\nwindow.KIKO_TRAD['+json.dumps(lg)+']='+json.dumps(tr,ensure_ascii=False,indent=0)+';\n'
    open('historias-'+lg+'.js','w').write(js); print(lg,len(tr),'traduzidas')
