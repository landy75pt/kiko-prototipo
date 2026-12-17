import wave,numpy as np,glob,subprocess
D='/tmp/amostras/tools/amostras/folkman/'
ids={'D5':70181,'E5':70184,'F#5':70173,'G5':70174,'A5':70175,'B5':70177,'C#6':70179,'D6':70182,'E6':70185,'F#6':70187,'G6':70188,'A6':70176,'B6':70178}
sr=44100
def load(i):
    w=wave.open(f'{D}{i}-hq.wav');a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(float)/32768
    a=a[:int(3.2*sr)]; n=len(a); env=np.ones(n); fl=int(.8*sr); env[-fl:]=np.linspace(1,0,fl)**2
    a=a*env; return a/np.abs(a).max()
S={k:load(v) for k,v in ids.items()}
# melodia em Ré (dó = D6): mi ré ré dó / dó mi sol sol fá fá mi / dó fá fá mi mi ré ré dó / sol, mi mi ré ré dó dó sol, / mi ré ré dó
grau={'s,':'A5','d':'D6','r':'E6','m':'F#6','f':'G6','s':'A6'}
MEL=[('m',2,'I'),('r',1,'V'),('r',1,'V'),('d',3,'I'),(None,1,None),
 ('d',1,'I'),('m',1,'I'),('s',1,'I'),('s',1,'I'),('f',1,'V7'),('f',1,'V7'),('m',3,'I'),(None,1,None),
 ('d',1,'I'),('f',1,'V7'),('f',1,'V7'),('m',1,'I'),('m',1,'I'),('r',1,'V'),('r',1,'V'),('d',2,'I'),
 ('s,',1,'V'),('m',1,'I'),('m',1,'I'),('r',1,'V'),('r',1,'V'),('d',1,'I'),('d',1,'I'),('s,',2,'V'),(None,1,None),
 ('m',2,'I'),('r',1,'V'),('r',1,'V'),('d',4,'I'),(None,2,None)]
AC={'I':('D5',['F#5','A5','D6']),'V':('A5',['E5','A5','C#6']),'V7':('A5',['E5','G5','C#6'])}
INI,DUR=16,20; FIM=INI+DUR; tempo=.5
def abr(t): p=min(1,max(0,(t-INI)/DUR)); return 1+1.1*p*p
rng=np.random.default_rng(3); notas=[]; t=0.0
for rep in range(3):
    ant=None
    for g,d,ac in MEL:
        if t>FIM: break
        passo=tempo*abr(t)
        if g:
            notas.append((grau[g],t+rng.uniform(0,.01),rng.uniform(.9,1.0),'mel'))
            b,arp=AC[ac]
            if ac!=ant: notas.append((b,t+.012,.5,'bx'))
            for k in range(d):
                notas.append((arp[(k+(0 if ac!=ant else 1))%3],t+(k+.5)*passo+rng.uniform(0,.01),.3,'arp'))
            ant=ac
        t+=d*passo
    t+=tempo*2*abr(t)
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
