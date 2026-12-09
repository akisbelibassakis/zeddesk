# Tape sound map for the new intro (slides 1.9 s (10 slides, a blip each), tag + copyright 2.2 s silent, tone 0.7 s, data 1.6 s) in the clips i2-L / i2-P,
# which start 2.0 s before the white screen (page loading). usage: python3 intro_states.py
import os
S=os.environ.get('PROMO_OUT',os.path.dirname(os.path.abspath(__file__))+'/out')+'/'
for c,start in (('i2-L',20),('i2-P',20)):
    beeps=''.join('b' if int(k/1.9)!=int((k-1)/1.9) or k==0 else '-' for k in range(19))   # one blip per slide
    open(S+c+'_states.txt','w').write('-'*start+beeps+'-'*(41-19)+'p'*7+'d'*16+'-'*80)
# TikTok intro (slides 1.5 s, tag+copyright, tone 0.5 s, data 1.1 s): clip i2-P-tt, starts 2.0 s in
beeps=''.join('b' if int(k/1.5)!=int((k-1)/1.5) or k==0 else '-' for k in range(15))
open(S+'i2-P-tt_states.txt','w').write('-'*20+beeps+'-'*(31-15)+'p'*5+'d'*11+'-'*80)
