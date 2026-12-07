from asm import *
segs=[('tr-a',1.5,6.5,1),('tr-b',2.5,10,1.2),('to-zx80',1,11,1),('to-zx81',1,15,1),('to-48',1,10,1),('mm',2.5,4,1),('mm',13.5,15,1,1),('mm',36,9,1),('to-models',0.5,21,1),('to-md',0.5,12.5,1),('to-tools',0.5,21.5,1),('tr-f',2.6,5,1)]
asm(segs,S+'zeddesk-tour.mp4',S+'music125.wav')
