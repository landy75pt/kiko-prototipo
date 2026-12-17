import wave,numpy as np,glob,os
D='/tmp/amostras/tools/amostras/folkman/'; O='/tmp/amostras/limpas/'; os.makedirs(O,exist_ok=True)
N=8192;H=1024;win=np.sqrt(np.hanning(N+1)[:-1])
def ler(p):
    w=wave.open(p);sr=w.getframerate();return np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(float)/32768,sr
for p in sorted(glob.glob(D+'*-hq.wav')):
    a,sr=ler(p); a=np.concatenate([np.zeros(N),a,np.zeros(N)])
    seg=a[N+int(.05*sr):N+int(.7*sr)]; sp=np.abs(np.fft.rfft(seg*np.hanning(len(seg)),1<<16)); F=np.fft.rfftfreq(1<<16,1/sr)
    mx=sp.max(); cand=[j for j in range(1,len(sp)-1) if sp[j]>=sp[j-1] and sp[j]>sp[j+1] and sp[j]>mx*10**(-40/20) and F[j]>300]
    f0=F[max(cand,key=lambda j:sp[j])] if True else 0
    # fundamental = pico mais forte; se houver um pico forte a f/2, é esse o fundamental
    for j in cand:
        if abs(F[j]-f0/2)<f0*0.015 and sp[j]>mx*0.05: f0=F[j]
    parc=[]
    for h in (1,2,3,4):
        js=[j for j in cand if abs(F[j]-h*f0)<h*f0*0.012]
        if js: parc.append(F[max(js,key=lambda j:sp[j])])
    Fb=np.fft.rfftfreq(N,1/sr); mask=np.zeros(len(Fb))
    for q in parc: mask=np.maximum(mask,np.exp(-0.5*((Fb-q)/7.0)**2))
    out=np.zeros(len(a)); nrm=np.zeros(len(a))
    for s in range(0,len(a)-N,H):
        X=np.fft.rfft(a[s:s+N]*win)*mask; out[s:s+N]+=np.fft.irfft(X)*win; nrm[s:s+N]+=win**2
    out=out/np.maximum(nrm,1e-3); out=out[N:-N]
    k=int(.004*sr); out[:k]*=np.linspace(0,1,k)   # ataque suave, sem «tic»
    out/=np.abs(out).max()
    w=wave.open(O+os.path.basename(p),'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((out*32000).astype(np.int16).tobytes());w.close()
    print(os.path.basename(p),[int(q) for q in parc])
