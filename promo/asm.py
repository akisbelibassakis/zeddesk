import subprocess,sys,json
import os
S=os.environ.get('PROMO_OUT',os.path.dirname(os.path.abspath(__file__))+'/out')+'/'
import numpy as np,wave,random
def tape_wav(states,ss,dur,path):
    sr=44100;n=int(dur*sr);y=np.zeros(n);random.seed(3)
    for i in range(int(dur*10)):
        k=int(ss*10)+i
        st=states[k] if k<len(states) else '-'
        a=int(i*sr/10);b=min(n,int((i+1)*sr/10))
        t=np.arange(b-a)/sr
        if st=='p': y[a:b]=np.sign(np.sin(2*np.pi*807*(t+a/sr)))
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
def asm(segs,out,audio,W=1920,H=1080,xf=0.3,crop=None):
    # segs: (file,ss,dur,speed)
    inputs=[];fc=[];lens=[]
    segs=[tuple(x)+(0,)*(5-len(x)) for x in segs]
    for i,(f,ss,d,sp,tp) in enumerate(segs):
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
    ai=len(segs);ex=[];ml=f'[{ai}:a]'
    duck='volume=1'
    if tapes:
        duck=','.join(f"volume=enable='between(t,{st},{st+d})':volume=0.25" for _,st,d in tapes)
        for j,(p,st,d) in enumerate(tapes):
            inputs+=['-i',p]
        mix=''.join(f'[t{j}]' for j in range(len(tapes)))
        fc.append(f'[{ai}:a]{duck}[m]')
        for j,(p,st,d) in enumerate(tapes): fc.append(f'[{ai+1+j}:a]adelay={int(st*1000)}|{int(st*1000)}[t{j}]')
        fc.append(f'[m]{mix}amix=inputs={len(tapes)+1}:normalize=0[aout]')
        fc.append(f'[aout]afade=t=out:st={tot-1.5:.2f}:d=1.5[afin]');amap='[afin]'
    else:
        fc.append(f'[{ai}:a]afade=t=out:st={tot-1.5:.2f}:d=1.5[afin]');amap='[afin]'
    cmd=['ffmpeg','-v','error','-y']+inputs[:6*len(segs)]+['-i',audio]+inputs[6*len(segs):]+['-filter_complex',';'.join(fc),'-map','[vout]','-map',amap,'-t',f'{tot:.2f}','-c:v','libx264','-preset','medium','-crf','20','-c:a','aac','-b:a','160k','-movflags','+faststart',out]
    subprocess.check_call(cmd);print(out,round(tot,1))
