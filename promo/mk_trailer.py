from asm import *
mmend=clipdur('mm')
segs=[('tr-a',1.5,5.0,1),('tr-b',2.5,6.5,1.6),('tr-c',1,6.0,1),
 ('mm',2.5,3.3,1),('mm',14.2,3.3,1,1),('mm',21.4,2.1,1,1),('mm',31.2,5.0,1,1),('mm',mmend-4.6,4.2,1),
 ('tr-e',0.6,2.6,1),('tr-e',5.5,2.6,1),('tr-e',12.5,2.8,1),('tr-f',2.6,8.0,1)]
narr=[(0,0.2,'Zeddesk. Eight Sinclair computers, in one eighties room.'),
 (1,0.4,'Open the box.'),(2,0.2,'Switch the television, and you switch the computer.'),
 (3,0.2,'Now, a classic game, from tape.'),(7,0.3,'And play!'),
 (8,0.1,'Pick things up, and move them.'),(9,0.1,'Look closer, with the magnifying glass.'),(10,0.1,'Read the manual.'),
 (11,0.5,'Zeddesk. Free in your browser. A fan project, not made by Sky, Sinclair Research, or Amstrad.')]
asm(segs,S+'zeddesk-trailer.mp4',S+'music40.wav',narr=narr)
