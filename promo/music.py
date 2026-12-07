import numpy as np, wave, sys
dur=float(sys.argv[1]); out=sys.argv[2]; bpm=float(sys.argv[3]) if len(sys.argv)>3 else 132
sr=44100; n=int(dur*sr); t=np.arange(n)/sr
def sq(f,duty=.5): return np.sign(np.sin(2*np.pi*f*t)-np.cos(np.pi*duty))
def note(m): return 440*2**((m-69)/12)
beat=60/bpm; step=beat/4   # 16th notes
prog=[(57,[0,3,7]),(53,[0,4,7]),(48,[0,4,7]),(55,[0,4,7])]  # Am F C G (root,tri)
prog=[(57,[0,3,7]),(53,[0,4,7]),(60,[0,4,7]),(55,[0,4,7])]
mel=[0,2,3,7,3,2,0,-2, 0,4,7,9,7,4,0,4]
y=np.zeros(n)
def env(k,L): # per-note envelope
    return np.exp(-k*6)
nsteps=int(dur/step)+1
for i in range(nsteps):
    s=int(i*step*sr); e=min(n,int((i+1)*step*sr))
    if s>=n: break
    bar=(i//16)%4; root,tri=prog[bar]
    tt=np.arange(e-s)/sr
    # arpeggio
    m=root+12+tri[i%3]
    y[s:e]+=.16*np.sign(np.sin(2*np.pi*note(m)*tt))*np.exp(-tt*14)
    # bass on beats
    if i%4==0:
        y[s:e]+=.28*np.sign(np.sin(2*np.pi*note(root-12)*tt+0))*np.exp(-tt*3)
    # lead melody after first 2 bars
    if i>=32 and i%2==0:
        mm=root+24+[0,3,7,12,7,3,0,-5][ (i//2)%8 ] if tri[1]==3 else root+24+[0,4,7,12,7,4,0,-5][(i//2)%8]
        tl=np.arange(e-s)/sr
        y[s:e]+=.13*np.sign(np.sin(2*np.pi*note(mm)*tl+.3*np.sin(2*np.pi*6*tl)))*np.exp(-tl*5)
    # noise hat
    if i%2==1 and i>=16:
        y[s:e]+=.05*(np.random.rand(e-s)*2-1)*np.exp(-tt*60)
    # kick on beats
    if i%4==0 and i>=16:
        y[s:e]+=.3*np.sin(2*np.pi*(120*np.exp(-tt*25)+40)*tt)*np.exp(-tt*12)
y*=np.minimum(1,t/1.0)*np.minimum(1,(dur-t)/1.5)
y=y/np.max(np.abs(y))*.7
w=wave.open(out,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr)
w.writeframes((y*32767).astype(np.int16).tobytes());w.close()
