from asm import *
segs=[('po-a',0.8,3.2,1),('po-a',10,8,1.4),('po-b',0.5,3,1),('po-b',8,3.5,1),('po-c',3,3,1),('po-c',16.8,11,1,1),('po-c',42.5,4.2,1),('po-d',2.4,4.8,1)]
asm(segs,S+'zeddesk-portrait.mp4',S+'music40p.wav',W=1080,H=1920)
