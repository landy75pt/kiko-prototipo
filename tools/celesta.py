# Brahms em celesta verdadeira (stamperadam, Freesound pack 6166, CC0; via Goodboycat/instrument-tones), ~40 s com fade
import wave,numpy as np,json
exec("MEL"+open('brahms.py').read().split("\nMEL",1)[1].split("\nAC=")[0])
sr=44100
semi={'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
midi=lambda n:12*(int(n[-1])+1)+semi[n[:-1]]
AMOS={'C4':(60,11),'E4':(64,-3),'Gs4':(68,-1),'C5':(72,4),'E5':(76,6),'Gs5':(80,3),'C6':(84,4),'E6':(88,5),'Gs6':(92,27),'C7':(96,24)}
def ler(n):
    w=wave.open(f'/tmp/cel/celesta-soft-{n}.wav');a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(float)/32768
    X=np.fft.rfft(a);F=np.fft.rfftfreq(len(a),1/sr);X*=1/np.sqrt(1+(160/np.maximum(F,1))**8);a=np.fft.irfft(X,len(a))  # tira o zumbido grave
    on=np.argmax(np.abs(a)>.05*np.abs(a).max());a=a[max(0,on-int(.002*sr)):]
    return a/np.abs(a).max()
src={k:ler(k) for k in AMOS}
cache={}
def S(n):
    if n in cache: return cache[n]
    m=midi(n); k='E6' if m in (85,86,87) else min(AMOS,key=lambda k:(abs(AMOS[k][0]-m),AMOS[k][0]>m)); base,c=AMOS[k]
    r=2**((m-base)/12-c/1200); x=src[k]
    nl=int(round(len(x)/r)); X=np.fft.rfft(x); Y=np.zeros(nl//2+1,complex); k2=min(len(X),len(Y)); Y[:k2]=X[:k2]; y=np.fft.irfft(Y,nl)
    k8=int(.014*sr); y[:k8]*=np.sin(np.linspace(0,np.pi/2,k8))**2
    cache[n]=y/np.abs(y).max(); return cache[n]
grau={'d':'D5','r':'E5','m':'F#5','f':'G5','s':'A5','l':'B5','t':'C#6',"d'":'D6'}
ARP={'I':['D4','A4','F#4','A4','D5','A4'],'V':['C#4','E4','A4','E4','G4','E4'],'IV':['D4','G4','B4','G4','D5','G4']}
INI,DUR=16,34; tempo=.40; FIM=41.5
def abr(t): p=min(1,max(0,(t-INI)/DUR)); return (1+0.5*p*p)*(1+0.05*np.sin(2*np.pi*t/7.8))
rng=np.random.default_rng(9)
mel=[]; t=0.0; pos=0; tbar={}
for g,d,ac in MEL:
    for k in range(d):
        if (pos+k-2)%6==0 and pos+k>=2: tbar[pos+k]=(t+k*tempo*abr(t), ac)
    if g: mel.append([grau[g],t,d*tempo*abr(t)])
    t+=d*tempo*abr(t); pos+=d
total=int((FIM+0.5)*sr); out=np.zeros((total,2))
def tocar(n,t0,dur,v,pan,rel=.5):
    s=S(n); i=int(max(0,t0)*sr)
    if i>=total: return
    m=min(len(s),total-i,int((dur+rel)*sr)); x=s[:m]*v
    if m>int(dur*sr): x[int(dur*sr):]*=np.linspace(1,0,m-int(dur*sr))**2
    out[i:i+m,0]+=x*(1-pan); out[i:i+m,1]+=x*(1+pan)
pedal=sorted(v[0] for v in tbar.values())+[1e9]
for j,(n,t0,d) in enumerate(mel):
    nx=(mel[j+1][1] if j+1<len(mel) else t0+3)
    fim=nx+.08 if j+1<len(mel) and abs(midi(mel[j+1][0])-midi(n))<=2 else max(min(x for x in pedal if x>t0+.05)+.2,nx+.3)
    tocar(n,t0+rng.normal(0,.01),fim-t0,rng.uniform(.62,.70)*(1.05 if d>=3*tempo else 1)*(0.55 if midi(n)>=83 else 0.75 if midi(n)>=79 else 1),.12,rel=.35)
ks=sorted(tbar)
for bi,p in enumerate(ks):
    tb,ac=tbar[p]; ac={'V7':'V'}.get(ac,ac) or 'I'
    tn=tbar[ks[bi+1]][0] if bi+1<len(ks) else tb+6*tempo*1.5
    passo=(tn-tb)/6
    for k,n in enumerate(ARP[ac]):
        tocar(n,tb+k*passo+rng.normal(0,.01),(tn-tb)-k*passo+.2,(.2 if k==0 else .13)*rng.uniform(.85,1.05),-.22)
PADN={'I':['D3','A3','D4','F#4'],'V':['A2','E3','A3','C#4'],'IV':['G2','D3','G3','B3']}
pad=np.zeros(total)
for bi,p in enumerate(ks):
    tb,ac=tbar[p]; ac={'V7':'V'}.get(ac,ac) or 'I'
    tn=tbar[ks[bi+1]][0] if bi+1<len(ks) else FIM
    i0=int(tb*sr); i1=min(total,int((tn+.6)*sr)); n_=i1-i0; tt_=np.arange(n_)/sr
    env=np.minimum(1,tt_/.6)*np.minimum(1,np.maximum(0,(n_/sr-tt_))/.6)
    for nt in PADN[ac]:
        f=440*2**((midi(nt)-69)/12)
        for det in (-0.0015,0.0015):
            pad[i0:i1]+=env*(np.sin(2*np.pi*f*(1+det)*tt_)+.18*np.sin(4*np.pi*f*(1+det)*tt_))
pad/=np.abs(pad).max()
out[:,0]+=pad*np.abs(out).max()*0.10; out[:,1]+=pad*np.abs(out).max()*0.10
L=int(3.2*sr); tt=np.arange(L)/sr; ir=np.zeros((L,2))
for c in range(2):
    nz=np.random.default_rng(30+c).standard_normal(L)*np.exp(-tt/0.5)
    Fz=np.fft.rfftfreq(L,1/sr); Z=np.fft.rfft(nz); Z*=1/np.sqrt(1+(Fz/3200)**4); nz=np.fft.irfft(Z,L)
    ir[:,c]=np.concatenate([np.zeros(int(.025*sr)),nz[:L-int(.025*sr)]])
ir/=np.sqrt((ir**2).sum(0)); n2=1<<int(np.ceil(np.log2(total+L)))
molh=np.stack([np.fft.irfft(np.fft.rfft(out[:,c],n2)*np.fft.rfft(ir[:,c],n2),n2)[:total] for c in (0,1)],1)
y=out+0.28*molh/np.abs(molh).max()*np.abs(out).max()
f=int(1.8*sr); y[-f:]*=np.linspace(1,0,f)[:,None]**2
y*=0.9/np.abs(y).max()
w=wave.open('/tmp/celesta6.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((y*32767).astype(np.int16).tobytes());w.close()
json.dump(mel,open('/tmp/celesta6-mel.json','w')); print(len(mel),'notas')
