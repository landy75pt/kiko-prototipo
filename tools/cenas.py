# Uso: python3 tools/cenas.py 101 "quarto:cara-curiosa:0,sala:coracao:0.4,..."  (fração da história onde começa a cena)
import json,re,sys
n=sys.argv[1].zfill(3); f=f'historias/{n}.md'; t=open(f).read()
m=re.match(r'```json\n(.*?)\n```',t,re.S); fm=json.loads(m.group(1))
p=[x for x in t[m.end():].split('\n\n') if x.strip()]; N=len(p)
cs=[]
for item in sys.argv[2].split(','):
    fu,ki,fr=item.split(':'); de=min(N-1,round(float(fr)*N))
    if cs and de<=cs[-1]['de']: de=cs[-1]['de']+1
    cs.append({"fundo":fu,"kiko":ki,"de":de})
fm['cenas']=cs
open(f,'w').write('```json\n'+json.dumps(fm,ensure_ascii=False)+'\n```'+t[m.end():])
print(n,N,[(c['de'],c['kiko'],p[c['de']][:30]) for c in cs])
