# Caixinha de Brahms v3: só as 6 lamelas mais limpas, afinadas por reamostragem (±2 meios-tons) para as outras notas,
# ataque original, sala suave e clara (sem eco abafado). Melodia e arranjo como brahms.py.
import wave,numpy as np,json
exec(open('brahms.py').read().split("S={k:load")[0])          # ids, load, sr
exec("MEL"+open('brahms.py').read().split("\nMEL",1)[1].split("\nAC=")[0])  # MEL
grau={'d':'D6','r':'E6','m':'F#6','f':'G6','s':'A6','l':'B6','t':'C#7',"d'":'D7'}
semi={'C#':1,'D':2,'E':4,'F#':6,'G':7,'A':9,'B':11}
midi=lambda n: 12*(int(n[-1])+1)+semi[n[:-1]]
LIMPAS=['D5','E5','F#5','D6','E6','G6','B6','D7']                    # ruído fora dos harmónicos < 1,6 %
src={n:load(ids[n]) for n in LIMPAS}
cache={}
def nota(n):
    if n in cache: return cache[n]
    m=midi(n); base=min(LIMPAS,key=lambda b:(abs(midi(b)-m), midi(b)>m))
    r=2**((m-midi(base))/12); x=src[base]
    if r!=1:
        t=np.arange(0,len(x)-1,r); i=t.astype(int); f=t-i; x=x[i]*(1-f)+x[i+1]*f
    cache[n]=x/np.abs(x).max(); return cache[n]
AC={'I':('D5',['F#5','D6','F#5']),'V':('E5',['E6','E5','E6']),'V7':('E5',['E6','G6','E6']),'IV':('D5',['D6','B6','D6'])}
INI,DUR=16,34; FIM=INI+DUR; tempo=.40
def abr(t): p=min(1,max(0,(t-INI)/DUR)); return 1+0.5*p*p
rng=np.random.default_rng(5); notas=[]; t=0.0
for rep in range(2):
    ant=None
    for g,d,ac in MEL:
        if t>FIM: break
        passo=tempo*abr(t)
        if g:
            notas.append((grau[g],t+rng.uniform(0,.008),rng.uniform(.88,1.0),'mel'))
            b,arp=AC[ac]
            if ac!=ant: notas.append((b,t+.015,.42,'bx'))
            for k in range(2,d,2):
                notas.append((arp[(k//2)%3],t+k*passo+rng.uniform(0,.01),.22,'arp'))
            ant=ac
        t+=d*passo
    t+=tempo*abr(t)
total=int((FIM+3)*sr); seco=np.zeros((total,2))
for n,t0,v,tipo in notas:
    s=nota(n); i=int(t0*sr)
    if i>=total: continue
    m=min(len(s),total-i); p={'bx':-.3,'arp':.25,'mel':0}[tipo]
    seco[i:i+m,0]+=s[:m]*v*(1-p); seco[i:i+m,1]+=s[:m]*v*(1+p)
# sala: resposta de impulso estéreo, decaimento ~1,8 s, mais escura no fim, com pré-atraso de 25 ms
L=int(2.2*sr); tt=np.arange(L)/sr; ir=np.zeros((L,2))
for c in range(2):
    nz=np.random.default_rng(10+c).standard_normal(L)*np.exp(-tt/0.30)
    Fz=np.fft.rfftfreq(L,1/sr); Z=np.fft.rfft(nz); Z*=1/np.sqrt(1+(Fz/7000)**2); nz=np.fft.irfft(Z,L)
    ir[:,c]=np.concatenate([np.zeros(int(.025*sr)),nz[:L-int(.025*sr)]])
ir/=np.sqrt((ir**2).sum(0))
n2=1<<int(np.ceil(np.log2(total+L)))
molh=np.stack([np.fft.irfft(np.fft.rfft(seco[:,c],n2)*np.fft.rfft(ir[:,c],n2),n2)[:total] for c in (0,1)],1)
out=seco+0.28*molh/np.abs(molh).max()*np.abs(seco).max()
out*=0.9/np.abs(out).max()
w=wave.open('/tmp/caixinha-v3.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((out*32767).astype(np.int16).tobytes());w.close()
json.dump([(n,t0,tipo) for n,t0,v,tipo in notas],open('/tmp/notas-v3.json','w'))
print(len(notas),'notas', {n:min(LIMPAS,key=lambda b:(abs(midi(b)-midi(n)),midi(b)>midi(n))) for n in sorted(set(x[0] for x in notas))})
