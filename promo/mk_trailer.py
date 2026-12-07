from asm import *
mmend=clipdur('mm')
segs=[('tr-a',1.5,4.5,1),('tr-b',2.5,5.5,1.6),('tr-c',1,5.0,1),
 ('mm',2.5,3.3,1),('mm',15.3,3.6,1,1),('mm',21.0,1.8,1,1),('mm',31.6,3.7,1,1),('mm',mmend-4.6,4.2,1),
 ('tr-e',0.6,2.3,1),('tr-e',5.5,2.3,1),('tr-e',12.5,2.4,1),('tr-f',2.6,5.5,1)]
narr=[(0,0.2,'Zeddesk. Eight Sinclair computers, in one room.'),
 (1,0.4,'Open the box.'),(2,0.2,'Switch the television, switch the computer.'),
 (3,0.2,'Now, a classic game, from tape.'),(7,0.3,'And play!'),
 (8,0.1,'Drag things around.'),(9,0.1,'Look closer.'),(10,0.1,'Read the manual.'),
 (11,0.5,'Zeddesk. Free in your browser. A fan project.')]
asm(segs,S+'zeddesk-trailer.mp4',S+'music40.wav',narr=narr)
