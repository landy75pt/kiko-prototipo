# Limpeza leve: ataque original (o «cling») intacto; no corpo da nota só se tira o que não é harmónico da lamela,
# com janela curta (sem efeito de túnel); sem filtro passa-baixo.
import wave,numpy as np,glob,os
D='/tmp/amostras/tools/amostras/folkman/'; O='/tmp/amostras/limpas2/'; os.makedirs(O,exist_ok=True)
N=2048;H=256;win=np.sqrt(np.hanning(N+1)[:-1])
def ler(p):
    w=wave.open(p);sr=w.getframerate();return np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(float)/32768,sr
def passa_alto(x,sr,fc=250):
    X=np.fft.rfft(x);F=np.fft.rfftfreq(len(x),1/sr);X*=1/np.sqrt(1+(fc/np.maximum(F,1))**8);return np.fft.irfft(X,len(x))
for p in sorted(glob.glob(D+'*-hq.wav')):
    a,sr=ler(p); a=passa_alto(a,sr)
    seg=a[int(.05*sr):int(.7*sr)]; sp=np.abs(np.fft.rfft(seg*np.hanning(len(seg)),1<<16)); F=np.fft.rfftfreq(1<<16,1/sr)
    mx=sp.max(); cand=[j for j in range(1,len(sp)-1) if sp[j]>=sp[j-1] and sp[j]>sp[j+1] and sp[j]>mx*1e-3 and F[j]>300]
    f0=F[max(cand,key=lambda j:sp[j])]
    for j in cand:
        if abs(F[j]-f0/2)<f0*0.015 and sp[j]>mx*0.05: f0=F[j]
    Fb=np.fft.rfftfreq(N,1/sr); mask=np.full(len(Fb),0.06)        # resto atenuado (-24 dB), não apagado
    h=1
    while h*f0<sr*0.45:
        mask=np.maximum(mask,np.exp(-0.5*((Fb-h*f0)/(35+5*h))**2)); h+=1
    pad=np.concatenate([np.zeros(N),a,np.zeros(N)]); out=np.zeros(len(pad)); nrm=np.zeros(len(pad))
    for s in range(0,len(pad)-N,H):
        X=np.fft.rfft(pad[s:s+N]*win)*mask; out[s:s+N]+=np.fft.irfft(X)*win; nrm[s:s+N]+=win**2
    corpo=(out/np.maximum(nrm,1e-3))[N:N+len(a)]
    # ataque original nos primeiros 60 ms, depois passa suavemente para o corpo limpo
    x=np.arange(len(a))/sr; c=np.clip((x-.06)/.06,0,1)
    y=a*(1-c)+corpo*c
    y/=np.abs(y).max()
    w=wave.open(O+os.path.basename(p),'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((y*32000).astype(np.int16).tobytes());w.close()
