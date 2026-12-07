# Tape sound map for the new intro (copyright 1.2 s silent, tone 0.9 s, data 1.8 s) in the clips i2-L / i2-P,
# which start 2.0 / 2.1 s before the white screen (page loading). usage: python3 intro_states.py
import os
S=os.environ.get('PROMO_OUT',os.path.dirname(os.path.abspath(__file__))+'/out')+'/'
for c,start in (('i2-L',20),('i2-P',21)):
    open(S+c+'_states.txt','w').write('-'*start+'-'*12+'p'*9+'d'*18+'-'*80)
