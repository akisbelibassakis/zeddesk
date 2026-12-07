import subprocess,sys,json
import os
S=os.environ.get('PROMO_OUT',os.path.dirname(os.path.abspath(__file__))+'/out')+'/'
import numpy as np,wave,random,os
def tape_wav(states,ss,dur,path):
    sr=44100;n=int(dur*sr);y=np.zeros(n);random.seed(3)
    for i in range(int(dur*10)):
        k=int(ss*10)+i
        st=states[k] if k<len(states) else '-'
        a=int(i*sr/10);b=min(n,int((i+1)*sr/10))
        t=np.arange(b-a)/sr
        if st=='p': y[a:b]=np.sign(np.sin(2*np.pi*807*(t+a/sr)))
        elif st=='b':
            n2=int(0.06*sr)
            y[a:a+n2]=np.sign(np.sin(2*np.pi*(520+(k-int(ss*10))*45)*t[:n2]))
        elif st=='d':
            seg=np.zeros(b-a);pos=0
            while pos<b-a:
                f=3200 if random.random()<.5 else 1600
                L=int(sr/f/2*2*(1 if f==3200 else 1))*1
                per=int(sr/f);seg[pos:pos+per]=np.where(np.arange(min(per,len(seg)-pos))<per/2,1,-1)
                pos+=per
            y[a:b]=seg
    y=y*0.35
    w=wave.open(path,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((y*32767).astype(np.int16).tobytes());w.close()
def clipdur(c):
    return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',S+'clips/'+c+'.webm']))
def asm(segs,out,audio,W=1920,H=1080,xf=0.3,crop=None,narr=None):
    # segs: (file,ss,dur,speed)
    inputs=[];fc=[];lens=[]
    segs=[tuple(x)+(0,)*(5-len(x)) for x in segs]
    for i,(f,ss,d,sp,tp) in enumerate(segs):
        if f!='music' and ss+d*sp>clipdur(f)+0.05: print('WARNING segment',i,f,'asks for',round(ss+d*sp,1),'s but the clip has',round(clipdur(f),1),'s: the video will freeze after it')
        inputs+=['-ss',str(ss),'-t',str(d*sp),'-i',S+'clips/'+f+'.webm']
        v=f'[{i}:v]setpts=(PTS-STARTPTS)/{sp},fps=25'
        if crop: v+=','+crop
        v+=f',scale={W}:{H},format=yuv420p[v{i}]'
        fc.append(v);lens.append(d)
    starts=[0];acc=0
    for i in range(1,len(segs)): acc+=lens[i-1]-xf;starts.append(acc)
    tapes=[]
    for i,(f,ss,d,sp,tp) in enumerate(segs):
        if tp:
            p=S+f'tape{i}.wav';tape_wav(open(S+f+'_states.txt').read().strip(),ss,d,p);tapes.append((p,starts[i],d))
    cur='v0';off=lens[0]-xf;tot=lens[0]
    for i in range(1,len(segs)):
        fc.append(f'[{cur}][v{i}]xfade=transition=fade:duration={xf}:offset={off:.3f}[x{i}]')
        cur=f'x{i}';tot+=lens[i]-xf;off=tot-xf
    fc.append(f'[{cur}]fade=t=in:d=0.5,fade=t=out:st={tot-0.6:.2f}:d=0.6[vout]')
    # one mixed audio track: music (silent while the tape plays), tape sound, spoken lines
    sr=44100;N=int((tot+0.5)*sr)
    def load(p):
        w=wave.open(p,'rb');a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float64)/32768;w.close();return a
    mus=load(audio)[:N];mus=np.pad(mus,(0,N-len(mus)))*0.8
    gain=np.ones(N)
    def hole(a,b,g):
        a=int(a*sr);b=int(b*sr);r=int(0.2*sr)
        gain[max(0,a-r):a]=np.minimum(gain[max(0,a-r):a],np.linspace(1,g,len(gain[max(0,a-r):a])))
        gain[a:b]=np.minimum(gain[a:b],g)
        e=gain[b:b+r];gain[b:b+r]=np.minimum(e,np.linspace(g,1,len(e)))
    for _,st,d in tapes: hole(st,st+d,0.0)       # music MUTED while the tape plays
    mix=np.zeros(N)
    for p,st,d in tapes:
        a=load(p);o=int(st*sr);mix[o:o+len(a)]+=a[:N-o]
    spoken=[]
    voice=os.environ.get('VOICE')   # e.g. bf_emma (Kokoro, needs KOKORO_PY and KOKORO_MODELS); else espeak-ng
    if voice and narr:
        import json;lj=S+'lines.json';json.dump([[S+f'say{k}_raw.wav',t] for k,(si,off,t) in enumerate(narr)],open(lj,'w'))
        subprocess.check_call([os.environ['KOKORO_PY'],os.path.dirname(os.path.abspath(__file__))+'/say.py',voice,os.environ['KOKORO_MODELS'],lj])
    for k,(si,off,text) in enumerate(narr or []):
        wv=S+f'say{k}.wav';raw=S+f'say{k}_raw.wav'
        if not voice: subprocess.check_call(['espeak-ng','-v','en-gb-x-rp','-s','150','-p','35','-g','4','-w',raw,text])
        subprocess.check_call(['ffmpeg','-v','error','-y','-i',raw,'-ar','44100','-ac','1','-af','highpass=f=120,acompressor=threshold=-18dB:ratio=3,volume=2.2',wv])
        a=load(wv);st=starts[si]+off;o=int(st*sr)
        room=lens[si]-off
        if len(a)/sr>room+0.4: print('WARNING narration too long: segment',si,round(len(a)/sr,1),'s for',round(room,1),'s:',text)
        mix[o:o+len(a)]+=a[:max(0,N-o)];spoken.append((st,st+len(a)/sr))
    for a,b in spoken: hole(a-0.1,b+0.1,0.45)   # music softer under speech
    mix+=mus*gain
    t=np.arange(N)/sr;mix*=np.minimum(1,np.maximum(0,(tot-t)/1.5))
    mix=np.clip(mix/max(1,np.max(np.abs(mix))*1.05),-1,1)
    mw=S+'mix.wav';w=wave.open(mw,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((mix*32767).astype(np.int16).tobytes());w.close()
    cmd=['ffmpeg','-v','error','-y']+inputs+['-i',mw,'-filter_complex',';'.join(fc),'-map','[vout]','-map',f'{len(segs)}:a','-t',f'{tot:.2f}','-c:v','libx264','-preset','medium','-crf','20','-c:a','aac','-b:a','160k','-movflags','+faststart',out]
    subprocess.check_call(cmd);print(out,round(tot,1))
