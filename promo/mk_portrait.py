from asm import *
pcend=clipdur('po-c')
segs=[('po-a',0.8,3.2,1),('po-a',10,8,1.4),('po-b',0.5,3,1),('po-b',8,3.5,1),
 ('po-c',3,3,1),('po-c',18.0,4.5,1,1),('po-c',24.3,2.6,1,1),('po-c',34.6,6.0,1,1),('po-g',clipdur('po-g')-4.6,4,1),
 ('po-d',2.4,9.0,1)]
narr=[(0,0.2,'Zeddesk.'),(1,0.3,'Open the box. Eight Sinclair computers.'),(2,0.1,'Your computer, on your desk.'),
 (3,0.2,'Look closer, with the glass.'),(4,0.1,'Load a classic game from tape.'),(8,0.4,'And play!'),
 (9,0.5,'Zeddesk. Free in your browser. A fan project, not made by Sky, Sinclair Research, or Amstrad.')]
asm(segs,S+'zeddesk-portrait.mp4',S+'music45p.wav',W=1080,H=1920,narr=narr)
