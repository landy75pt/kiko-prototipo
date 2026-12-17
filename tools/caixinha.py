import wave,numpy as np,glob,subprocess
D='/tmp/amostras/limpas2/'
ids={'D5':70181,'E5':70184,'F#5':70173,'G5':70174,'A5':70175,'B5':70177,'C#6':70179,'D6':70182,'E6':70185,'F#6':70187,'G6':70188,'A6':70176,'B6':70178,'C#7':70180,'D7':70183,'E7':70186}
sr=44100
def load(i):
    w=wave.open(f'{D}{i}-hq.wav');a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(float)/32768
    a=a[:int(3.2*sr)]; n=len(a); env=np.ones(n); fl=int(.8*sr); env[-fl:]=np.linspace(1,0,fl)**2
    a=a*env; return a/np.abs(a).max()
S={k:load(v) for k,v in ids.items()}
# «Guten Abend, gut' Nacht» (Wiegenlied de Brahms, domínio público), em Ré, dó = D6; durações em colcheias, compasso 3/4
grau={'d':'D6','r':'E6','m':'F#6','f':'G6','s':'A6','l':'B6','t':'C#7',"d'":'D7'}
MEL=[('m',1,'I'),('m',1,'I'),
 ('s',3,'I'),('m',1,'I'),('m',2,'I'),
 ('s',4,'I'),('m',1,'I'),('s',1,'I'),
 ("d'",2,'I'),('t',3,'V'),('l',1,'V'),
 ('l',2,'V'),('s',2,'V'),('r',1,'V'),('m',1,'V'),
 ('f',2,'V'),('r',2,'V'),('r',1,'V'),('m',1,'V'),
 ('f',4,'V'),('r',1,'V'),('f',1,'V'),
 ('t',1,'V'),('l',1,'V'),('s',2,'V'),('t',2,'V'),
 ("d'",4,'I'),('d',1,'I'),('d',1,'I'),
 ("d'",4,'I'),('l',1,'IV'),('f',1,'IV'),
 ('s',4,'I'),('m',1,'I'),('d',1,'I'),
 ('f',2,'V'),('s',2,'V'),('l',2,'V'),
 ('s',4,'I'),('d',1,'I'),('d',1,'I'),
 ("d'",4,'I'),('l',1,'IV'),('f',1,'IV'),
 ('s',4,'I'),('m',1,'I'),('d',1,'I'),
 ('f',2,'V'),('m',2,'V'),('r',2,'V'),
 ('d',6,'I'),(None,4,None)]
AC={'I':('D5',['F#5','D6','D5']),'V':('E5',['E5','E6','B6']),'V7':('E5',['E5','E6','G6']),'IV':('D5',['D6','G6','B6'])}  # só lamelas limpas no acompanhamento
INI,DUR=16,34; FIM=INI+DUR; tempo=.38
def abr(t): p=min(1,max(0,(t-INI)/DUR)); return 1+0.5*p*p
rng=np.random.default_rng(3); notas=[]; t=0.0
for rep in range(2):
    ant=None
    for g,d,ac in MEL:
        if t>FIM: break
        passo=tempo*abr(t)
        if g:
            notas.append((grau[g],t+rng.uniform(0,.01),rng.uniform(.9,1.0),'mel'))
            b,arp=AC[ac]
            if ac!=ant: notas.append((b,t+.012,.5,'bx'))
            for k in range(1,d,2):
                notas.append((arp[(k//2+(0 if ac!=ant else 1))%3],t+k*passo+rng.uniform(0,.01),.28,'arp'))
            ant=ac
        t+=d*passo
    t+=tempo*abr(t)
total=int((FIM+3)*sr); out=np.zeros((total,2))
for n,t0,v,tipo in notas:
    s=S[n]; i=int(t0*sr)
    if i>=total: continue
    m=min(len(s),total-i)
    # posição estéreo leve: graves à esquerda
    p={'bx':-.25,'arp':.0,'mel':.15}[tipo]
    out[i:i+m,0]+=s[:m]*v*(1-p); out[i:i+m,1]+=s[:m]*v*(1+p)
out/=np.abs(out).max()/0.9
pcm=(out*32767).astype(np.int16)
w=wave.open('/tmp/caixinha-real.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes(pcm.tobytes());w.close()
import json;json.dump([(n,t0,tipo) for n,t0,v,tipo in notas],open('/tmp/notas-real.json','w'))
print(len(notas),'notas', total/sr,'s')
