# Reads a recorded clip's frames and writes <clip>_states.txt: one letter per 0.1 s
# 'p' = tape pilot tone (red/cyan border stripes), 'd' = data (blue/yellow stripes), '-' = silence.
# usage: python3 states.py mm 455:118:680:520   (clip name, TV area x:y:w:h in the video)
import sys,os,subprocess,tempfile,glob
from PIL import Image
S=os.environ.get('PROMO_OUT',os.path.dirname(os.path.abspath(__file__))+'/out')+'/'
clip=sys.argv[1];x,y,w,h=sys.argv[2].split(':')
d=tempfile.mkdtemp()
subprocess.check_call(['ffmpeg','-v','error','-y','-i',S+'clips/'+clip+'.webm','-vf',f'fps=10,crop={w}:{h}:{x}:{y},scale=170:130',d+'/f%04d.png'])
out=''
for f in sorted(glob.glob(d+'/f*.png')):
    c=dict(r=0,c=0,b=0,y=0)
    for r,g,b in Image.open(f).convert('RGB').getdata():
        if r>170 and g<70 and b<70:c['r']+=1
        elif r<70 and g>170 and b>170:c['c']+=1
        elif r<70 and g<70 and b>170:c['b']+=1
        elif r>170 and g>170 and b<70:c['y']+=1
    out+='p' if c['r']>20 and c['c']>20 and c['b']<10 else ('d' if c['b']>20 and c['y']>20 else '-')
open(S+clip+'_states.txt','w').write(out)
