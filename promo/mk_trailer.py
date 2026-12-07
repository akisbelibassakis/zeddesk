from asm import *
segs=[('tr-a',1.5,5.5,1),('tr-b',2.5,6.5,1.6),('tr-c',1,6,1),('mm',2.5,3.3,1),('mm',14.0,5.8,1,1),('mm',37,4.5,1),('tr-e',0.6,2.6,1),('tr-e',5.5,2.6,1),('tr-e',12.5,2.8,1),('tr-f',2.6,4.6,1)]
asm(segs,S+'zeddesk-trailer.mp4',S+'music40.wav')
