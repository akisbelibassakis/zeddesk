// The ZX81 desk's drawings (the boxes on the shelf, the ZX81 and its RAM pack, the ZX Printer, the manual, the black-and-white
// television, the cassette recorder), drawn as SVG after photos of the real things. Shared as window.Art81.
'use strict';
(function () {
// Front faces of the retail boxes, drawn after photos. Each returns an SVG string.
const LOGO=c=>`<g fill="none" stroke="${c}" stroke-width="12" stroke-linecap="square"><path transform="translate(4.5 0)" d="M29,30 H0 V53 H29 V76 H0"/><path transform="translate(50.5 0)" d="M0,30 V76"/><path transform="translate(67.5 0)" d="M0,76 V30 H30 V76"/><path transform="translate(114.5 0)" d="M30,30 H0 V76 H30"/><path transform="translate(161.5 0)" d="M0,6 V76"/><path transform="translate(178.5 0)" d="M0,30 H30 V76 H0 V53 H30"/><path transform="translate(225.5 0)" d="M0,30 V76"/><path transform="translate(242.5 0)" d="M0,76 V30 H25"/></g><g fill="${c}"><rect x="44.5" y="6" width="12" height="12"/><rect x="219.5" y="6" width="12" height="12"/></g>`;
const logo=(c,x,y,w)=>`<g transform="translate(${x} ${y}) scale(${w/276})">${LOGO(c)}</g>`;
const rainbow=(x,y,s,ang=-60)=>`<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s})">${['#e8302a','#f6d21c','#4fb043','#33a9de'].map((c,i)=>`<rect x="0" y="${i*4}" width="40" height="4" fill="${c}"/>`).join('')}</g>`;
// a keyboard as rows of keys, in a box (x,y,w,h); rows=[[n, offset]...]; skew = per-row shift (perspective)
function keys(x,y,w,h,rows,{fill,stroke='none',rx=1.2,gap=.18,cols=10,lab=null,lc='#000',skew=0,kh=.62}={}){let s='';const u=w/cols,rh=h/rows.length;
 rows.forEach(([n,off],r)=>{for(let i=0;i<n;i++){const kx=x+(off+i)*u+r*skew,ky=y+r*rh;s+=`<rect x="${kx+u*gap/2}" y="${ky+rh*(1-kh)/2}" width="${u*(1-gap)}" height="${rh*kh}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width=".4"/>`;
  if(lab&&lab[r]&&lab[r][i])s+=`<text x="${kx+u/2}" y="${ky+rh*.62}" font-size="${rh*.34}" text-anchor="middle" fill="${lc}" font-family="Arial">${lab[r][i]}</text>`;}});return s;}
const L=['1234567890','QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].map(r=>[...r]);
const BOX={};
// ZX80: pale blue sky with a black perspective grid, the white ZX80 at an angle, orange outlined ZX80
BOX.zx80=()=>`<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="z8s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb1e0"/><stop offset=".55" stop-color="#cfe0f0"/><stop offset="1" stop-color="#eef3f8"/></linearGradient></defs>
<rect width="300" height="200" fill="#f4f6f9"/><rect x="5" y="8" width="290" height="184" fill="url(#z8s)"/>
<g stroke="#111" stroke-width=".9" fill="none">${[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>`<path d="M${20+i*24} ${36-i*1.1} L${18+i*24} ${178-i*2}"/>`).join('')}${[0,1,2,3,4,5].map(i=>`<path d="M14 ${55+i*24} L285 ${35+i*22}"/>`).join('')}</g>
<rect x="5" y="8" width="290" height="184" fill="url(#z8s)" opacity=".35"/>
<g transform="translate(22 18) skewY(14) skewX(-30) scale(.72)"><rect x="60" y="0" width="150" height="125" fill="#f6f6f2" stroke="#999" stroke-width=".6"/>
<g fill="#444">${[0,1,2,3,4,5].map(i=>`<rect x="${80+i*5}" y="6" width="2.4" height="18"/>`).join('')}</g>
<rect x="66" y="58" width="138" height="62" fill="#14161c"/>${keys(69,60,132,58,[[10,0],[10,0],[10,0],[10,0]],{fill:'#2340d8',lab:L,lc:'#fff'})}
${logo('#222',70,30,40)}<text x="95" y="52" font-size="13" font-weight="bold" fill="#f08a10" stroke="#222" stroke-width=".4" font-family="Arial Black,Arial">ZX80</text></g>
${logo('#111',160,26,128)}
<text x="176" y="150" font-size="44" font-weight="900" fill="#f39a12" stroke="#111" stroke-width="1.4" font-family="Arial Black,Arial" letter-spacing="-1">ZX80</text>
<text x="18" y="163" font-size="14" font-weight="bold" fill="#111" font-family="Arial">PERSONAL</text><text x="18" y="178" font-size="14" font-weight="bold" fill="#111" font-family="Arial">COMPUTER</text>
<text x="190" y="173" font-size="8" font-weight="bold" fill="#111" font-family="Arial">Made in Great Britain</text></svg>`;
// ZX81: black, red frame, red sinclair ZX81, blue PERSONAL COMPUTER up the side, a grey drawing of the ZX81
BOX.zx81=()=>`<svg viewBox="0 0 300 180" xmlns="http://www.w3.org/2000/svg"><rect width="300" height="180" fill="#16171c"/>
<rect x="44" y="12" width="246" height="156" fill="none" stroke="#e0302a" stroke-width="1.3"/>
${logo('#e0302a',52,14,70)}<text x="53" y="55" font-size="15" font-weight="bold" fill="#e0302a" font-family="Arial">ZX81</text>
<g transform="rotate(-90)"><text x="-170" y="27" font-size="12.5" font-weight="900" fill="#2b54c8" font-family="Arial">PERSONAL</text><text x="-170" y="40" font-size="12.5" font-weight="900" fill="#2b54c8" font-family="Arial">COMPUTER</text></g>
<g transform="translate(104 40) skewY(13) skewX(-34) scale(.86)"><rect x="40" y="0" width="150" height="112" fill="#8a8a8a"/><rect x="40" y="0" width="150" height="48" fill="url(#ht)"/>
<rect x="44" y="50" width="142" height="58" fill="#1d1d1d"/>${keys(47,52,136,54,[[10,0],[10,0],[10,0],[10,0]],{fill:'#e8e6de',lab:L})}<text x="50" y="45" font-size="7" fill="#eee" font-family="Arial">ZX81</text></g>
<defs><pattern id="ht" width="2" height="2" patternUnits="userSpaceOnUse"><rect width="2" height="2" fill="#777"/><circle cx="1" cy="1" r=".6" fill="#aaa"/></pattern></defs></svg>`;
// Spectrum 48K: black, white sinclair ZX Spectrum / PERSONAL COMPUTER, the machine head-on in a white outline
BOX.spec48=()=>`<svg viewBox="0 -8 300 166" xmlns="http://www.w3.org/2000/svg"><rect y="-8" width="300" height="166" fill="#141414"/>
${logo('#f2f2f2',14,42,64)}<text x="14" y="76" font-size="12" font-weight="bold" fill="#f2f2f2" font-family="Arial">ZX Spectrum</text>
<text x="14" y="118" font-size="11.5" font-weight="bold" fill="#f2f2f2" font-family="Arial">PERSONAL</text><text x="14" y="131" font-size="11.5" font-weight="bold" fill="#f2f2f2" font-family="Arial">COMPUTER</text>
<rect x="100" y="34" width="190" height="112" fill="#202020" stroke="#ddd" stroke-width=".8"/><rect x="100" y="34" width="190" height="34" fill="#181818"/>
<text x="106" y="44" font-size="5" fill="#ddd" font-family="Arial">ZX Spectrum</text>
${keys(104,50,178,90,[[10,0],[10,.5],[10,.75],[10,0]],{fill:'#4b5058',lab:L,lc:'#eee',cols:10.8})}
${rainbow(276,146,.55,-60)}</svg>`;
// Spectrum+: black, grey panel with sinclair, very big white ZX Spectrum+, italic Personal Computer, the + drawn in white outline
BOX.plus=()=>`<svg viewBox="0 -12 300 253" xmlns="http://www.w3.org/2000/svg"><rect y="-12" width="300" height="253" fill="#111"/>
<rect x="196" y="12" width="64" height="24" fill="#c9c9c9"/>${logo('#2a2a2a',202,15,52)}
<text x="30" y="82" font-size="40" font-weight="bold" fill="#f3f3f3" font-family="'Segoe UI',Calibri,'DejaVu Sans',Arial" textLength="198" lengthAdjust="spacingAndGlyphs">ZX Spectrum</text>
<path d="M236 68 h30 M251 53 v30" stroke="#f3f3f3" stroke-width="5"/><text x="108" y="98" font-size="10" font-style="italic" fill="#eee" font-family="'Segoe UI',Calibri,Arial">Personal Computer</text>
<path d="M48 112 H258 L268 205 H40 Z" fill="#121212" stroke="#eee" stroke-width="1.2"/><path d="M136 113 h80" stroke="#ddd" stroke-width="2" stroke-dasharray="1.4 1"/>
<text x="56" y="128" font-size="3.5" fill="#c33" font-family="Arial">ZX Spectrum+</text>
${keys(52,134,200,64,[[13,0],[13,.3],[12,.6],[12,0],[10,0]],{fill:'#262626',stroke:'#3c3c3c',rx:2.4,cols:13.2,kh:.7})}
${rainbow(240,201,.25,-60)}</svg>`;
// QL: silver, black panel with white sinclair, big black Sinclair QL, the QL photographed on the lower half
BOX.ql=()=>`<svg viewBox="0 0 300 215" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="qls" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8dbe0"/><stop offset=".6" stop-color="#bfc3c9"/><stop offset="1" stop-color="#d0d3d8"/></linearGradient></defs>
<rect width="300" height="215" fill="url(#qls)"/><rect x="218" y="12" width="64" height="22" fill="#111"/>${logo('#e8e8e8',224,15,52)}
<text x="47" y="90" font-size="40" fill="#111" font-family="'Gill Sans','Gill Sans MT',Optima,'Trebuchet MS','DejaVu Sans',Arial" letter-spacing="-.5">Sinclair QL</text>
<g transform="translate(10 0)"><path d="M4 128 L180 118 L180 168 L12 188 Z" fill="#2c2c31"/><path d="M180 118 L272 112 L276 158 L180 168 Z" fill="#26262b"/><path d="M178 116 L270 110 L270 113 L178 119 Z" fill="#3a3a40"/>
<path d="M12 188 L180 168 L276 158 L276 163 L180 174 L14 194 Z" fill="#17171a"/>
<g transform="skewY(-4.2) translate(0 14)">${keys(12,122,166,52,[[1,0],[1,0],[1,0],[1,0],[1,0]],{fill:'#3c3c42',rx:2.2,cols:16.2,kh:.72})}${keys(30,122,148,52,[[15,0],[13,.6],[12,.9],[11,1.3],[8,0]],{fill:'#3c3c42',rx:2.2,cols:14.6,kh:.72})}</g>
${[0,1,2,3].map(i=>`<path d="M186 ${128+i*9} L268 ${122+i*8.6}" stroke="#1a1a1e" stroke-width=".8"/>`).join('')}</g></svg>`;

// thin-outline sinclair (the Amstrad boxes draw it as an outline)
const ologo=(c,x,y,w)=>`<g transform="translate(${x} ${y}) scale(${w/276})">${LOGO(c)}<g transform="translate(0 0)">${LOGO('#0d0d0d').replace('stroke-width="12"','stroke-width="7"').replace(/<rect x="(\d+\.5)" y="6" width="12" height="12"\/>/g,(m,x)=>`<rect x="${+x+2.5}" y="8.5" width="7" height="7"/>`)}</g></g>`;
// Spectrum 128: red, big white name, black band "Personal Computer" with rainbow, the 128 at an angle, black sinclair panel
BOX['128']=()=>`<svg viewBox="0 0 300 190" xmlns="http://www.w3.org/2000/svg"><rect width="300" height="190" fill="#e3201c"/>
<text x="44" y="38" font-size="31" font-weight="bold" fill="#fff" font-family="'Segoe UI',Calibri,'DejaVu Sans',Arial" textLength="206" lengthAdjust="spacingAndGlyphs">ZX Spectrum 128</text>
<rect x="44" y="47" width="108" height="13" fill="#111"/><text x="48" y="57" font-size="8.5" fill="#fff" font-family="Arial">Personal Computer</text>${rainbow(140,61,.33,-60)}
<g transform="translate(40 176) rotate(-19) scale(.78)"><rect x="0" y="-62" width="230" height="78" fill="#151515"/><rect x="200" y="-62" width="30" height="78" fill="url(#hs)"/>
${keys(8,-48,190,58,[[13,0],[13,.3],[12,.6],[12,0],[10,0]],{fill:'#2a2a2a',stroke:'#444',rx:2,cols:13.4,kh:.7})}
${logo('#d22',10,-61,40)}<text x="170" y="-34" font-size="7" fill="#d22" font-family="Arial">128K</text>${rainbow(188,-30,.18,-60)}</g>
<defs><pattern id="hs" width="3" height="4" patternUnits="userSpaceOnUse"><rect width="3" height="4" fill="#111"/><rect width="1.4" height="4" fill="#333"/></pattern></defs>
<rect x="206" y="145" width="80" height="24" fill="#111"/>${logo('#eee',214,148,62)}</svg>`;
// Amstrad +2 and +3: black, the machine drawn in thin lines graded red-yellow-green-blue, red names, the stripes along the top
function amstradBox(p3){const g=`<defs><linearGradient id="rb${p3}" gradientUnits="userSpaceOnUse" x1="0" y1="34" x2="0" y2="140"><stop offset="0" stop-color="#e8302a"/><stop offset=".35" stop-color="#f6d21c"/><stop offset=".65" stop-color="#2fae4a"/><stop offset="1" stop-color="#2a4fc8"/></linearGradient><linearGradient id="dk${p3}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2a2a"/><stop offset=".5" stop-color="#121212"/><stop offset="1" stop-color="#050505"/></linearGradient></defs>`,c=`url(#rb${p3})`;
 let k='';for(let r=0;r<5;r++)for(let i=0;i<(r<4?13:9);i++)k+=`<rect x="${42+i*9.6+(r==4&&i>2?12:0)}" y="${66+r*12}" width="${r==4&&i==3?40:8}" height="9.4" fill="none" stroke="${c}" stroke-width=".5"/>`;
 const W=366;return `<svg viewBox="0 0 ${W} 140" xmlns="http://www.w3.org/2000/svg">${g}<rect width="${W}" height="140" fill="url(#dk${p3})"/>
${['#e8302a','#f6d21c','#2fae4a','#2a4fc8'].map((s,i)=>`<path d="M${20+i*6} ${6+i*3.2} L${W-90+i*4} ${2+i*3.2}" stroke="${s}" stroke-width="1.1"/>`).join('')}
<rect x="${W-74}" y="0" width="74" height="24" fill="#e3201c"/>${logo('#111',W-66,3,52)}<g transform="translate(${(W-300)/2} 0)">
<g transform="translate(-16 2) scale(1.12 1)"><g fill="none" stroke="${c}" stroke-width=".8"><path d="M30 34 H${p3?244:250} V128 H30 Z"/><path d="M30 34 l0 0 ${Array.from({length:40},(_,i)=>`M${34+i*5.4} 34 v-2.6 h2.7 v2.6`).join(' ')}"/><path d="M30 56 H${p3?244:250}"/><path d="M${p3?190:180} 56 V128"/></g>
${k}${ologo(c,36,38,44)}<text x="118" y="53" font-size="7" font-weight="bold" fill="#e8302a" font-family="Arial">128K</text>
<text x="${p3?172:180}" y="51" font-size="8.5" font-weight="bold" fill="#e8302a" font-family="Arial">ZX Spectrum${p3?' +3':'+2'}</text>
${p3?`<text x="194" y="93" font-size="17" fill="none" stroke="${c}" stroke-width=".7" font-family="Arial">128K</text><rect x="194" y="102" width="46" height="16" fill="#2fae4a" opacity=".85"/><text x="207" y="114" font-size="9" font-weight="bold" fill="#111" font-family="Arial">FDD</text>`
 :`<g fill="none" stroke="${c}" stroke-width=".8"><rect x="186" y="62" width="56" height="34"/><circle cx="200" cy="74" r="5"/><rect x="208" y="70" width="10" height="8"/><circle cx="226" cy="74" r="5"/><rect x="186" y="104" width="56" height="12"/></g><rect x="190" y="84" width="48" height="9" fill="#d8c21a"/><text x="192" y="91.5" font-size="6.4" font-weight="bold" fill="#8a7a10" font-family="Arial">DATACORDER</text>`}</g></g></svg>`;}
BOX.plus2=()=>amstradBox(0);BOX.plus3=()=>amstradBox(1);
// ZX Spectrum Expansion System (Interface 1 + Microdrive + cartridges): black, grey sinclair panel, a window onto the white tray
BOX.md=()=>{const red=(x,y,t,fs)=>`<rect x="${x}" y="${y-fs*.8}" width="${fs*.22}" height="${fs*.85}" fill="#e3201c"/><text x="${x+fs*.4}" y="${y}" font-size="${fs}" fill="#f2f2f2" font-family="'Segoe UI',Calibri,Arial">${t}</text>`;
return `<svg viewBox="0 0 300 342" xmlns="http://www.w3.org/2000/svg"><rect width="300" height="342" fill="#131313"/>
<rect x="198" y="6" width="86" height="27" fill="#cfcfcf"/>${logo('#3a3a3a',206,9,70)}
<text x="150" y="60" text-anchor="middle" font-size="19.5" font-weight="bold" fill="#f2f2f2" font-family="'Segoe UI',Calibri,'DejaVu Sans',Arial" textLength="252" lengthAdjust="spacingAndGlyphs">ZX Spectrum Expansion System</text>
${red(22,74,'<tspan font-weight="bold">ZX Microdrive</tspan>',9)}${red(90,74,'<tspan font-weight="bold">ZX Interface 1</tspan> <tspan font-style="italic" font-size="6.6">(for local area network and RS 232 interface)</tspan>',9)}
<text x="26" y="84" font-size="4.6" fill="#ddd" font-family="Arial"><tspan font-style="italic">Software</tspan>  ▌Introductory Cartridge  ▌Word Processing  ▌Database  ▌Games Designer  ▌Ant Attack  ▌Blank Cartridge</text>
<rect x="28" y="92" width="246" height="220" rx="8" fill="#e9e6dc"/><rect x="38" y="100" width="108" height="112" rx="5" fill="#d9d5c9"/><rect x="154" y="100" width="110" height="112" rx="5" fill="#d9d5c9"/><rect x="38" y="220" width="226" height="84" rx="5" fill="#d9d5c9"/>
<rect x="52" y="114" width="80" height="86" rx="3" fill="#1d1d1d"/>${logo('#2c2c2c',56,116,64)}<text x="62" y="133" font-size="4.6" fill="#ddd" font-family="Arial">ZX Microdrive</text>
<g clip-path="url(#mdc)">${['#e8302a','#f6d21c','#4fb043','#33a9de'].map((c,i)=>`<path d="M${108+i*4.5} 200 L${132} ${160+i*4.5}" stroke="${c}" stroke-width="4.5"/>`).join('')}</g><clipPath id="mdc"><rect x="52" y="114" width="80" height="86" rx="3"/></clipPath>
<rect x="166" y="104" width="90" height="104" rx="3" fill="#232323"/><rect x="216" y="108" width="36" height="12" fill="#ddd"/>${logo('#222',219,109,30)}
${['Introductory','Cartridge','','Tasword Two','Masterfile','','Ant Attack','Games Designer','','Blank Cartridge'].map((t,i)=>`<text x="211" y="${132+i*7.4}" text-anchor="middle" font-size="5.6" fill="#eee" font-family="'Segoe UI',Calibri,Arial">${t}</text>`).join('')}
<rect x="50" y="232" width="204" height="62" rx="2" fill="#151515"/><rect x="128" y="232" width="62" height="16" fill="#222"/><text x="134" y="242" font-size="4.8" fill="#ddd" font-family="Arial">ZX Interface 1</text><rect x="128" y="250" width="62" height="5" fill="#0a0a0a"/>
<g clip-path="url(#mdb)">${['#e8302a','#f6d21c','#4fb043','#33a9de'].map((c,i)=>`<path d="M${246+i*7} 342 L300 ${300+i*7}" stroke="${c}" stroke-width="6"/>`).join('')}</g><clipPath id="mdb"><rect width="300" height="342"/></clipPath></svg>`;};

// Real sizes in mm of the face drawn (width x height); est: estimated from the machine inside and the photo, not measured
const BOXMM={zx80:[330,220,'est'],zx81:[300,180,'est'],spec48:[356,197],md:[290,330,'est'],ql:[540,387,'est'],plus:[350,295],'128':[391,248,'est: width from a collector site, height from the photo'],plus2:[575,220],plus3:[575,220]};
// The Interface 1 box with the Microdrive box standing on it (replaces the Expansion System pack)
const redl=(x,y,t,fs,c='#f2f2f2',b=1)=>`<rect x="${x}" y="${y-fs*.82}" width="${fs*.24}" height="${fs*.88}" fill="#e3201c"/><text x="${x+fs*.42}" y="${y}" font-size="${fs}" ${b?'font-weight="bold"':''} fill="${c}" font-family="'Segoe UI',Calibri,Arial">${t}</text>`;
const stripes=(x,y,w,sw)=>['#e8302a','#f6d21c','#4fb043','#33a9de'].map((c,i)=>`<path d="M${x+i*sw*1.1} ${y} l${w} ${-w*.55}" stroke="${c}" stroke-width="${sw}"/>`).join('');
BOX.mdrive=()=>`<svg viewBox="0 0 250 200" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="mdcl"><rect width="250" height="200"/></clipPath></defs><g clip-path="url(#mdcl)"><rect width="250" height="200" fill="#121212"/>
<rect x="154" y="8" width="78" height="27" fill="#cfcfcf"/>${logo('#3a3a3a',162,11,62)}
<text x="22" y="78" font-size="38" font-weight="bold" fill="#e8e8e8" font-family="'Segoe UI',Calibri,'DejaVu Sans',Arial" textLength="208" lengthAdjust="spacingAndGlyphs">ZX Microdrive</text>
<g transform="translate(30 92) skewX(-14) rotate(-12)"><rect x="6" y="12" width="96" height="74" rx="3" fill="#202020" stroke="#eee" stroke-width="1.4"/><rect x="10" y="30" width="72" height="50" fill="#2e3036"/>${logo('#2a2a2a',30,13,62)}<text x="18" y="26" font-size="5.5" fill="#ddd" font-family="Arial">ZX Microdrive</text>
<circle cx="14" cy="80" r="1.2" fill="#c22"/><g clip-path="url(#mdc2)">${stripes(46,90,50,3.6)}</g><clipPath id="mdc2"><rect x="6" y="12" width="96" height="74" rx="3"/></clipPath></g>
${redl(146,118,'At least 85K on-line storage',6.2)}${redl(146,130,'High-speed LOAD and SAVE',6.2)}${redl(146,142,'Link up to 8 ZX Microdrives',6.2)}${redl(146,154,'Free demonstration cartridge',6.2)}
<text x="146" y="172" font-size="6.2" font-weight="bold" fill="#eee" font-family="'Segoe UI',Calibri,Arial">For use with ZX Interface 1</text><text x="146" y="180" font-size="6.2" font-weight="bold" fill="#eee" font-family="'Segoe UI',Calibri,Arial">(not included)</text>
${stripes(196,204,60,6)}</g></svg>`;
BOX.if1=()=>`<svg viewBox="0 0 300 192" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="i1cl"><rect width="300" height="192"/></clipPath><linearGradient id="i1g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c2c2c"/><stop offset="1" stop-color="#0c0c0c"/></linearGradient></defs><g clip-path="url(#i1cl)"><rect width="300" height="192" fill="#121212"/>
<rect x="196" y="8" width="88" height="28" fill="#cfcfcf"/>${logo('#3a3a3a',205,11,70)}
<text x="20" y="70" font-size="34" font-weight="bold" fill="#e8e8e8" font-family="'Segoe UI',Calibri,'DejaVu Sans',Arial" textLength="190" lengthAdjust="spacingAndGlyphs">ZX Interface 1</text>
${redl(22,88,'Drives up to 8 ZX Microdrives (not included)',5.6)}${redl(22,99,'Provides RS232 peripheral interface',5.6)}${redl(22,110,'Sets up local area network for 2-64 ZX Spectrums',5.6)}${redl(22,121,'Accepts ZX Interface 2 and ZX Printer',5.6)}${redl(22,132,'Comprehensive manual included',5.6)}
<g transform="translate(150 118)"><path d="M0 34 L18 6 L140 0 L132 30 Z" fill="url(#i1g)" stroke="#e8e8e8" stroke-width="1"/><path d="M0 34 L132 30 L132 40 L2 46 Z" fill="#0a0a0a" stroke="#e8e8e8" stroke-width="1"/>
<path d="M60 4 L104 2 L102 16 L58 18 Z" fill="#1b1b1b" stroke="#444" stroke-width=".5"/><text x="64" y="12" font-size="4.2" fill="#ddd" font-family="Arial" transform="rotate(-2 64 12)">ZX Interface 1</text>
<path d="M62 18 L102 16 L101 20 L61 22 Z" fill="#050505"/>${logo('#262626',22,10,40)}</g>
${stripes(240,196,70,6)}</g></svg>`;
// the stack: the Microdrive's box (about 160 x 128 mm) on the Interface 1's (about 275 x 176 mm), both estimated
BOX.md=()=>`<svg viewBox="0 0 300 332" xmlns="http://www.w3.org/2000/svg"><g transform="translate(62 0) scale(.7)">${BOX.mdrive().replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'')}</g><g transform="translate(0 140)">${BOX.if1().replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'')}</g><path d="M62 140 H237" stroke="#000" stroke-width="1.2" opacity=".6"/></svg>`;
BOXMM.md=[275,304,'est: Interface 1 box 275 x 176 with the Microdrive box 175 x 140 on it'];

// ZX81 seen from above, drawn on a straight-down photo (units: that photo's pixels; case 35..1563 x 9..1582)
const SINC=(c)=>`<g fill="${c}"><path d="M161 731 H254 V744 H177 V752 H254 V786 H161 V773 H238 V765 H161 Z"/><rect x="260" y="733" width="16" height="54"/><rect x="260" y="716" width="16" height="12"/><path d="M281 733 H373 V789 H357 V746 H297 V789 H281 Z"/><path d="M379 735 H470 V748 H395 V777 H470 V790 H379 Z"/><rect x="476" y="718" width="16" height="73"/><path d="M497 737 H589 V792 H497 V758 H573 V750 H497 Z M513 771 V779 H573 V771 Z" fill-rule="evenodd"/><rect x="595" y="739" width="16" height="54"/><rect x="595" y="721" width="16" height="12"/><path d="M616 740 H707 V753 H632 V795 H616 Z"/></g>`;
function zx81svg(){
 const R='#e3262a',c='c';
 const K=[{y:1029,x0:130,keys:[['1','EDIT','','',[1,0,0,0]],['2','AND','','',[0,1,0,0]],['3','THEN','','',[0,0,0,1]],['4','TO','','',[0,0,1,0]],['5','⇦','','',[1,0,1,0]],['6','⇩','','',[0,0,1,1]],['7','⇧','','',[1,1,0,0]],['8','⇨','','',[0,1,0,1]],['9','GRAPHICS','','',null],['Ø','RUBOUT','','',null]]},
  {y:1151,x0:200,keys:[['Q','""','PLOT','SIN',[0,1,1,1]],['W','OR','UNPLOT','COS',[1,0,1,1]],['E','STEP','REM','TAN',[1,1,0,1]],['R','<=','RUN','INT',[1,1,1,0]],['T','<>','RAND','RND',[1,0,0,1]],['Y','>=','RETURN','STR$',[0,1,1,0]],['U','$','IF','CHR$',null],['I','(','INPUT','CODE',null],['O',')','POKE','PEEK',null],['P','"','PRINT','TAB',null]]},
  {y:1275,x0:228,keys:[['A','STOP','NEW','ARCSIN',[c,c,c,c]],['S','LPRINT','SAVE','ARCCOS',[0,0,c,c]],['D','SLOW','DIM','ARCTAN',[c,c,0,0]],['F','FAST','FOR','SGN',[1,1,c,c]],['G','LLIST','GOTO','ABS',[c,c,1,1]],['H','**','GOSUB','SQR',[c,c,c,c]],['J','−','LOAD','VAL',null],['K','+','LIST','LEN',null],['L','=','LET','USR',null]]},
  {y:1400,x0:296,keys:[['Z',':','COPY','LN',null],['X',';','CLEAR','EXP',null],['C','?','CONT','AT',null],['V','/','CLS','',null],['B','*','SCROLL','INKEY$',null],['N','<','NEXT','NOT',null],['M','>','PAUSE','π',null],['.',',','','',null]]}];
 let s=`<svg viewBox="0 0 1600 1600" xmlns="http://www.w3.org/2000/svg" font-family="Arial,Helvetica,sans-serif">
 <defs><linearGradient id="z1lid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#232326"/><stop offset=".12" stop-color="#2b2b2f"/><stop offset=".3" stop-color="#3a3a3f"/><stop offset=".45" stop-color="#36363b"/><stop offset="1" stop-color="#2c2c30"/></linearGradient>
 <linearGradient id="z1slope" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#46464c"/><stop offset="1" stop-color="#38383d"/></linearGradient><linearGradient id="z1slope" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#242427"/><stop offset="1" stop-color="#323236"/></linearGradient><linearGradient id="z1step" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151517"/><stop offset=".5" stop-color="#222225"/><stop offset="1" stop-color="#3a3a3f"/></linearGradient><linearGradient id="z1sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141416"/><stop offset="1" stop-color="#2c2c30"/></linearGradient><linearGradient id="z1st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e1e21"/><stop offset=".6" stop-color="#29292c"/><stop offset="1" stop-color="#323236"/></linearGradient>
 <linearGradient id="z1k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f1ee"/><stop offset="1" stop-color="#dededa"/></linearGradient>
 <pattern id="z1ch" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff"/><rect width="3" height="3" fill="#222"/><rect x="3" y="3" width="3" height="3" fill="#222"/></pattern>
 <filter id="z1s" x="-5%" y="-5%" width="110%" height="112%"><feDropShadow dx="0" dy="14" stdDeviation="14" flood-opacity=".55"/></filter></defs>
 <path d="M60 9 H1538 Q1563 9 1563 34 V1555 Q1563 1582 1536 1582 H62 Q35 1582 35 1555 V34 Q35 9 60 9 Z" fill="#2c2c30" filter="url(#z1s)"/>
 <!-- the lid, then the step down to the keyboard (the dark band) -->
 <path d="M60 9 H1538 Q1563 9 1563 34 V895 H35 V34 Q35 9 60 9 Z" fill="url(#z1lid)"/>
 <!-- the back of the lid: a steeper slope up to the rear edge, with sinclair on it; a fold where it meets the lid -->
  
 <!-- the step down to the keyboard: the lid's front edge catches the light, then its shadow falls on the keyboard -->
 <path d="M35 893 H1563" stroke="#1a1a1c" stroke-width="4"/>
 <rect x="35" y="895" width="1528" height="70" fill="url(#z1step)"/>
 <!-- embossed sinclair: a light edge above and left, the case's black inside -->
 <g transform="translate(-113 -814) scale(1.291 1.2)"><g transform="translate(-1.4 -1.6)">${SINC('#55555b')}</g><g transform="translate(1.4 1.6)">${SINC('#141416')}</g>${SINC('#2e2e32')}</g>
 <text x="106" y="826" font-size="101" font-weight="bold" fill="${R}" textLength="226" lengthAdjust="spacingAndGlyphs">ZX8I</text>
 <!-- the keyboard panel, a flat membrane -->
 <path d="M95 965 H1515 Q1530 965 1530 980 V1530 Q1530 1548 1512 1548 H88 Q70 1548 70 1530 V990 Q70 965 95 965 Z" fill="#2f2f33" stroke="#1c1c1f" stroke-width="4"/>`;
 const kw=101,kh=76,P=128;
 const key=(x,y,w)=>`<rect x="${x}" y="${y}" width="${w}" height="${kh}" rx="9" fill="#ececea"/>`;
 const arrow=(cx,cy,d)=>{const r={'⇦':180,'⇩':90,'⇧':-90,'⇨':0}[d];return `<path transform="translate(${cx} ${cy}) rotate(${r})" d="M-20 -5 H2 V-12 L19 0 L2 12 V5 H-20 Z" fill="none" stroke="${R}" stroke-width="2.6" stroke-linejoin="round"/>`;};
 const gfx=(x,y,g)=>`<rect x="${x}" y="${y}" width="26" height="26" fill="#fff" stroke="#222" stroke-width="2.4"/>`+[[0,0],[13,0],[0,13],[13,13]].map(([a,b],j)=>g[j]===1?`<rect x="${x+a}" y="${y+b}" width="13" height="13" fill="#222"/>`:g[j]==='c'?`<rect x="${x+a}" y="${y+b}" width="13" height="13" fill="url(#z1ch)"/>`:'').join('');
 const hits=[],hit=(x,y,w,k)=>hits.push(`<rect class="k81" data-k="${k}" x="${x-10}" y="${y-14}" width="${w+20}" height="${kh+30}" rx="12"/>`);
 K.forEach((row,r)=>row.keys.forEach(([m,red,kwd,fn,g],i)=>{const x=row.x0+i*P,y=row.y;s+=key(x,y,kw);hit(x,y,kw,m==='Ø'?'0':m==='.'?'SYM':m);
  s+=`<text x="${x+(g||r>0?18:16)}" y="${y+60}" font-size="44" font-weight="bold" fill="#1a1a1a">${m}</text>`;
  if('⇦⇩⇧⇨'.includes(red))s+=arrow(x+kw-34,y+17,red);
  else if(red)s+=`<text x="${x+kw-9}" y="${y+(red.length>2?24:30)}" font-size="${red.length>6?17:red.length>2?20:28}" fill="${R}" text-anchor="end">${red}</text>`;
  if(g)s+=gfx(x+kw-38,y+38,g);
  if(kwd)s+=`<text x="${x+kw/2-4}" y="${y-8}" font-size="21" fill="#f2f2f2" text-anchor="middle">${kwd}</text>`;
  if(fn)s+=`<text x="${x+kw/2-4}" y="${y+kh+21}" font-size="21" fill="#f2f2f2" text-anchor="middle">${fn}</text>`;}));
 // NEW LINE (FUNCTION), SHIFT, SPACE (BREAK, £)
 s+=key(1383,1275,101)+`<text x="1433" y="1301" font-size="17" fill="${R}" text-anchor="middle">FUNCTION</text><text x="1433" y="1326" font-size="20" fill="#1a1a1a" text-anchor="middle">NEW</text><text x="1433" y="1346" font-size="20" fill="#1a1a1a" text-anchor="middle">LINE</text>`;
 s+=key(167,1400,101)+`<text x="217" y="1450" font-size="26" font-weight="bold" fill="${R}" text-anchor="middle">SHIFT</text>`;
 s+=key(1322,1400,101)+`<text x="1395" y="1428" font-size="26" fill="${R}" text-anchor="middle">£</text><text x="1372" y="1462" font-size="20" fill="#1a1a1a" text-anchor="middle">SPACE</text><text x="1366" y="1392" font-size="21" fill="#f2f2f2" text-anchor="middle">BREAK</text>`;
 hit(1383,1275,101,'ENTER');hit(167,1400,101,'CAPS');hit(1322,1400,101,'SPACE');
 return s+hits.join('')+`</svg>`;}
// The ZX 16K RAM pack, its face (on the desk it stands up in the back of the ZX81). Photo units, 1024 square.
function rampackSvg(){return `<svg viewBox="45 35 935 790" xmlns="http://www.w3.org/2000/svg" font-family="Arial,Helvetica,sans-serif">
 <defs><linearGradient id="rpk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26262a"/><stop offset="1" stop-color="#3a3a3f"/></linearGradient><filter id="rps" x="-5%" y="-5%" width="110%" height="115%"><feDropShadow dx="0" dy="12" stdDeviation="12" flood-opacity=".5"/></filter></defs>
 <rect x="55" y="45" width="915" height="770" rx="14" fill="url(#rpk)" filter="url(#rps)"/>
 <g transform="translate(-18 -318) scale(.733 .57)"><g transform="translate(-1.5 -1.4)">${SINC('#5a5a60')}</g><g transform="translate(1.5 1.4)">${SINC('#151517')}</g>${SINC('#303034')}</g>
 <text x="102" y="230" font-size="38" font-weight="bold" fill="#c8262b" textLength="258" lengthAdjust="spacingAndGlyphs">ZX I6K RAM</text>
 ${[150,870].map(x=>`<circle cx="${x}" cy="740" r="34" fill="#1f1f22" stroke="#444" stroke-width="3"/><path d="M${x-14} 740 H${x+14} M${x} 726 V754" stroke="#0c0c0d" stroke-width="7"/>`).join('')}
 <rect x="78" y="815" width="880" height="120" fill="#1b1b1e"/><rect x="160" y="825" width="790" height="135" rx="4" fill="#111"/>
 ${Array.from({length:23},(_,i)=>`<rect x="${180+i*33.5}" y="852" width="14" height="22" fill="#d9a33a"/><rect x="${180+i*33.5}" y="896" width="14" height="22" fill="#d9a33a"/>`).join('')}</svg>`;}
// The ZX Printer, from the front and a little above, with its silver paper coming out of the top. 'lines' = printed text lines
function printerSvg(lines=[]){const n=lines.length,top=96-26*n;
 return `<svg viewBox="0 ${top-6} 460 ${330-top}" xmlns="http://www.w3.org/2000/svg" font-family="Arial,Helvetica,sans-serif">
 <defs><linearGradient id="prp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b9bcc4"/><stop offset=".45" stop-color="#eef0f4"/><stop offset=".7" stop-color="#c8cbd2"/><stop offset="1" stop-color="#9ea2ab"/></linearGradient>
 <linearGradient id="prt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#36363a"/><stop offset="1" stop-color="#232326"/></linearGradient><filter id="prs" x="-5%" y="-5%" width="110%" height="115%"><feDropShadow dx="0" dy="10" stdDeviation="9" flood-opacity=".55"/></filter></defs>
 <!-- the paper: grows upward with each printed line -->
 <path d="M90 ${top} H370 L362 200 H98 Z" fill="url(#prp)"/>
 ${lines.map((t,i)=>`<text x="112" y="${112-26*(n-1-i)}" font-size="22" font-family="'Courier New',monospace" font-weight="bold" fill="#202024">${t}</text>`).join('')}
 <g filter="url(#prs)"><path d="M30 150 L60 120 H400 L430 150 V300 Q430 312 418 312 H42 Q30 312 30 300 Z" fill="#1d1d20"/><path d="M30 150 L60 120 H400 L430 150 Z" fill="url(#prt)"/></g>
 <!-- the clear tear bar over the paper slot -->
 <rect x="84" y="176" width="292" height="22" rx="3" fill="#e9eef5" opacity=".55" stroke="#9aa" stroke-width="1.5"/><rect x="88" y="198" width="284" height="8" fill="#0c0c0d"/>
 <rect x="390" y="178" width="20" height="17" rx="2" fill="#2b2b2f" stroke="#4a4a50" stroke-width="1.5"/><rect x="393" y="180" width="14" height="5" rx="1" fill="#55555b"/>
 <text x="262" y="270" font-size="17" font-weight="bold" fill="#c8262b">ZX PRINTER</text></svg>`;}
function manual81(w){ // ZX81 BASIC Programming (Steven Vickers): ring-bound, John Harris's dark blue towers, a small red sinclair, the red title low on the right
 return `<svg viewBox="0 0 301 400" width="${w}" xmlns="http://www.w3.org/2000/svg" font-family="'Helvetica Neue',Helvetica,Arial,sans-serif">
 <defs><linearGradient id="mb1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f3f86"/><stop offset=".5" stop-color="#16285c"/><stop offset="1" stop-color="#070b1c"/></linearGradient>
 <linearGradient id="mb3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b88cf"/><stop offset="1" stop-color="#1c3570"/></linearGradient>
 <radialGradient id="mb2" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f2f7ff"/><stop offset=".5" stop-color="#9cc0ee"/><stop offset="1" stop-color="#9cc0ee" stop-opacity="0"/></radialGradient></defs>
 <rect width="301" height="400" fill="url(#mb1)" filter="drop-shadow(5px 8px 7px #0009)"/>
 <path d="M18 70 L150 20 L290 30 L301 0 V150 L240 120 L170 170 L120 160 Z" fill="url(#mb3)" opacity=".8"/>
 <path d="M60 140 L150 110 L170 170 L120 250 L60 230 Z" fill="#2a4c94" opacity=".9"/><path d="M150 110 L240 120 L170 170 Z" fill="#7fa6dd" opacity=".7"/>
 <path d="M165 185 L235 150 L255 200 L215 260 L175 245 Z" fill="url(#mb2)"/><path d="M175 245 L215 260 L255 200 L301 180 V400 H230 Z" fill="#0b1430"/><path d="M120 250 L175 245 L230 400 H90 Z" fill="#0f1c42"/>
 ${Array.from({length:60},(_,i)=>`<rect x="${215+(i*29)%80}" y="${250+(i*47)%140}" width="1.6" height="1.6" fill="#7fd0ff" opacity=".75"/>`).join('')}
 <path d="M196 55 l6 -5 l2 6 Z M206 52 l5 -4 l2 6 Z" fill="#e8c34a"/>
 <g transform="translate(30 22) scale(.34 .2)">${LOGO('#e3262a')}</g>
 <text x="126" y="338" font-size="57" font-weight="bold" fill="#e3262a" textLength="140" lengthAdjust="spacingAndGlyphs">ZX8I</text><text x="126" y="370" font-size="38" font-weight="bold" fill="#e3262a" textLength="140" lengthAdjust="spacingAndGlyphs">BASIC</text><text x="126" y="384" font-size="13" font-weight="bold" fill="#e3262a" textLength="140" lengthAdjust="spacingAndGlyphs">PROGRAMMING</text>
 ${Array.from({length:17},(_,i)=>`<rect x="-4" y="${12+i*22.5}" width="16" height="8" rx="4" fill="none" stroke="#c8c8c8" stroke-width="2.5"/>`).join('')}</svg>`;}

function rampackTop(){ // 1000 x 520: top end (0..170) and the face below it, squeezed
 return `<svg viewBox="0 0 1000 520" xmlns="http://www.w3.org/2000/svg" font-family="Arial,Helvetica,sans-serif" preserveAspectRatio="none">
 <defs><linearGradient id="rtt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1c1f"/><stop offset="1" stop-color="#2c2c30"/></linearGradient><linearGradient id="rtf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3c3c41"/><stop offset="1" stop-color="#28282c"/></linearGradient>
 <filter id="rts" x="-5%" y="-10%" width="110%" height="140%"><feDropShadow dx="0" dy="18" stdDeviation="14" flood-opacity=".6"/></filter></defs>
 <g filter="url(#rts)"><rect x="10" y="0" width="980" height="175" rx="16" fill="url(#rtt)"/><rect x="10" y="168" width="980" height="352" fill="url(#rtf)"/></g>
 <path d="M20 172 H980" stroke="#55555b" stroke-width="5"/>
 <g transform="translate(40 -90) scale(.78 .42)">${SINC('#202024')}</g><g transform="translate(37 -93) scale(.78 .42)">${SINC('#4a4a50')}</g>
 <text x="70" y="290" font-size="54" font-weight="bold" fill="#c8262b" transform="scale(1 .55) translate(0 236)" textLength="300" lengthAdjust="spacingAndGlyphs">ZX I6K RAM</text>
 ${[90,910].map(x=>`<ellipse cx="${x}" cy="470" rx="34" ry="18" fill="#1f1f22" stroke="#444" stroke-width="3"/>`).join('')}</svg>`;}

// The ZX80/ZX81 desk's own kit: a cream black-and-white portable TV (no real brand), a plain cassette recorder, the rack, the manual.
function tvBW(screen,o={}){const B=o.body||['#efebdf','#ddd7c6'],C=o.col||['#e6e0cf','#d0c9b4'],G=o.grille||'#c9c1aa',K=o.knob||['#f4f1e6','#bdb6a0'],tx=o.text||'#6b6553',name=o.name||'Monovision',sub=o.sub||'12 · MONOCHROME',plate=o.plate||'#232323',pt=o.pt||'#eee'; // front view, 500 x 410: the screen takes most of the front
 return `<svg viewBox="0 0 500 410" xmlns="http://www.w3.org/2000/svg" font-family="Arial,Helvetica,sans-serif">
 <defs><linearGradient id="tvb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${B[0]}"/><stop offset="1" stop-color="${B[1]}"/></linearGradient>
 <radialGradient id="tvg" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#f4f4f1"/><stop offset=".78" stop-color="#dededa"/><stop offset="1" stop-color="#aeaea9"/></radialGradient>
 <linearGradient id="tvsh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/></linearGradient>
 <radialGradient id="knb" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="${K[0]}"/><stop offset="1" stop-color="${K[1]}"/></radialGradient>
 <filter id="tvs" x="-5%" y="-5%" width="110%" height="115%"><feDropShadow dx="0" dy="8" stdDeviation="7" flood-opacity=".5"/></filter></defs>
 <rect x="120" y="4" width="300" height="7" rx="3.5" fill="#c9c9c9" stroke="#8d8d8d"/><rect x="412" y="1" width="18" height="12" rx="3" fill="#aaa"/>
 <path d="M160 22 Q160 10 175 10 H325 Q340 10 340 22" fill="none" stroke="${o.handle||'#cfc6a6'}" stroke-width="9" stroke-linecap="round"/>
 <rect x="10" y="18" width="480" height="382" rx="16" fill="url(#tvb)" filter="url(#tvs)"/>
 <!-- screen: almost the whole front -->
 <rect x="22" y="30" width="388" height="298" rx="14" fill="#141414"/>
 <rect x="32" y="40" width="368" height="278" rx="26" fill="url(#tvg)"/>
 <foreignObject x="46" y="52" width="340" height="254"><div xmlns="http://www.w3.org/1999/xhtml" style="width:340px;height:254px;overflow:hidden">${screen||''}</div></foreignObject>
 <rect x="32" y="40" width="368" height="278" rx="26" fill="url(#tvsh)"/>
 <!-- the side column: channel and volume knobs, power button -->
 <rect x="420" y="30" width="60" height="298" rx="8" fill="${C[0]}" stroke="${C[1]}"/>
 <circle cx="450" cy="78" r="22" fill="url(#knb)" stroke="#b3ab93" stroke-width="2"/><path d="M450 60 V72" stroke="#7a7460" stroke-width="3" stroke-linecap="round"/>${[21,30,40,50,60,69].map((n,i)=>`<text x="${450+30*Math.cos((-150+i*60)*Math.PI/180)}" y="${80+30*Math.sin((-150+i*60)*Math.PI/180)}" font-size="0"></text>`).join('')}<text x="450" y="114" font-size="8" fill="${tx}" text-anchor="middle">CHANNEL</text>
 <circle cx="450" cy="160" r="18" fill="url(#knb)" stroke="#b3ab93" stroke-width="2"/><path d="M450 145 V155" stroke="#7a7460" stroke-width="3" stroke-linecap="round"/><text x="450" y="192" font-size="8" fill="${tx}" text-anchor="middle">VOLUME</text>
 <circle cx="450" cy="230" r="14" fill="url(#knb)" stroke="#b3ab93" stroke-width="2"/><text x="450" y="258" font-size="8" fill="${tx}" text-anchor="middle">BRIGHT</text>
 <rect x="434" y="280" width="32" height="18" rx="3" fill="#cfc7b0" stroke="#a9a28b"/><circle cx="450" cy="312" r="3" fill="#c22"/><text x="450" y="274" font-size="8" fill="${tx}" text-anchor="middle">POWER</text>
 <!-- speaker slots under the screen, and the name plate -->
 <g>${Array.from({length:4},(_,i)=>`<rect x="40" y="${344+i*11}" width="290" height="5" rx="2.5" fill="${G}"/>`).join('')}</g>
 <rect x="348" y="342" width="128" height="42" rx="4" fill="${plate}"/><text x="412" y="362" font-size="${o.fs||14}" font-weight="bold" font-style="italic" fill="${pt}" text-anchor="middle" font-family="${o.font||'Georgia,serif'}">${name}</text><text x="412" y="377" font-size="7.5" fill="${pt}" opacity=".75" text-anchor="middle" letter-spacing="1.5">${sub}</text>
 <rect x="50" y="398" width="60" height="8" rx="3" fill="${o.feet||'#bdb6a2'}"/><rect x="390" y="398" width="60" height="8" rx="3" fill="${o.feet||'#bdb6a2'}"/></svg>`;}
function recorder(){ // a plain portable mono cassette recorder, seen from the front and a little from above: the mechanical piano keys stand up along the front edge. 340 x 240
 const keys=[['● REC','#b8251f','#8a1a15','#fff'],['◀◀ REW','#d6d6d6','#9a9a9a','#222'],['▶ PLAY','#d6d6d6','#9a9a9a','#222'],['▶▶ FF','#d6d6d6','#9a9a9a','#222'],['■ STOP/EJ','#d6d6d6','#9a9a9a','#222'],['❚❚ PAUSE','#d6d6d6','#9a9a9a','#222']];
 return `<svg viewBox="0 0 340 240" xmlns="http://www.w3.org/2000/svg" font-family="Arial,Helvetica,sans-serif">
 <defs><linearGradient id="rct" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#46474b"/><stop offset="1" stop-color="#2d2e31"/></linearGradient><linearGradient id="rcf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#222326"/><stop offset="1" stop-color="#161618"/></linearGradient>
 <filter id="rcs" x="-5%" y="-5%" width="110%" height="120%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-opacity=".55"/></filter></defs>
 <g filter="url(#rcs)"><rect x="10" y="8" width="320" height="176" rx="10" fill="url(#rct)"/><rect x="10" y="176" width="320" height="56" rx="8" fill="url(#rcf)"/></g>
 <!-- carry handle and the cassette door with its window -->
 <rect x="110" y="2" width="120" height="10" rx="5" fill="#2a2a2c" stroke="#555"/>
 <rect x="24" y="24" width="186" height="118" rx="6" fill="#1c1d1f" stroke="#55565a" stroke-width="2"/><rect x="40" y="42" width="154" height="62" rx="4" fill="#0e0e10" stroke="#666" stroke-width="1.5"/>
 ${[82,152].map(x=>`<circle cx="${x}" cy="73" r="17" fill="#2a2a2c" stroke="#777" stroke-width="1.5"/><circle cx="${x}" cy="73" r="7" fill="#ddd"/>${[0,60,120,180,240,300].map(a=>`<rect x="${x-1}" y="66" width="2" height="4" fill="#555" transform="rotate(${a} ${x} 73)"/>`).join('')}`).join('')}
 <text x="117" y="126" font-size="8" fill="#9a9a9a" text-anchor="middle" letter-spacing="1.5">CASSETTE RECORDER</text>
 <g>${Array.from({length:9},(_,r)=>Array.from({length:8},(_,c)=>`<circle cx="${232+c*11}" cy="${32+r*11}" r="2.6" fill="#161618"/>`).join('')).join('')}</g>
 <rect x="232" y="138" width="54" height="18" rx="2" fill="#111"/><text x="259" y="152" font-size="13" font-family="monospace" fill="#eee" text-anchor="middle">000</text><circle cx="302" cy="147" r="5" fill="#111" stroke="#555"/>
 <!-- the six piano keys: each a raised bar with a lit top and a darker front, standing proud of the front edge -->
 ${keys.map(([t,top,front,tc],i)=>{const x=22+i*50;return `<path d="M${x} 158 H${x+44} L${x+46} 176 H${x-2} Z" fill="${top}" stroke="#111" stroke-width="1"/><rect x="${x-2}" y="176" width="48" height="30" rx="2" fill="${front}" stroke="#111" stroke-width="1"/><rect x="${x}" y="178" width="44" height="3" fill="#fff" opacity=".18"/><text x="${x+22}" y="170" font-size="7.5" font-weight="bold" fill="${tc}" text-anchor="middle">${t}</text><rect class="pk81" data-act="${['rec','rew','play','ff','stop','pause'][i]}" x="${x-3}" y="156" width="50" height="52"/>`;}).join('')}
 <text x="30" y="224" font-size="7" fill="#9a9a9a">MIC</text><circle cx="22" cy="221" r="4" fill="#0a0a0a"/><text x="62" y="224" font-size="7" fill="#9a9a9a">EAR</text><circle cx="54" cy="221" r="4" fill="#0a0a0a"/>
 <text x="246" y="224" font-size="7" fill="#9a9a9a">VOLUME</text><rect x="282" y="216" width="40" height="8" rx="2" fill="#0a0a0a"/><rect x="294" y="213" width="9" height="14" rx="1.5" fill="#999"/></svg>`;}
function rack(w,h){return `<svg viewBox="0 0 120 190" width="${w}" xmlns="http://www.w3.org/2000/svg" font-family="Arial"><rect x="2" y="2" width="116" height="186" rx="3" fill="#1d1d1f" stroke="#0c0c0c" stroke-width="2"/><text x="60" y="13" font-size="7" font-weight="bold" fill="#ddd" text-anchor="middle">MY TAPES</text>${Array.from({length:8},(_,i)=>`<rect x="8" y="${18+i*19}" width="104" height="16" fill="#0f0f10" stroke="#333"/>`).join('')}${['A','B','C','D'].map((t,i)=>`<rect x="${8+i*26.5}" y="172" width="24" height="12" fill="${i?'#3a3a3c':'#e8b80c'}"/><text x="${20+i*26.5}" y="181" font-size="7" fill="${i?'#ccc':'#111'}" text-anchor="middle">${t}</text>`).join('')}</svg>`;}

// ZX80 seen from above, drawn on the proportions of a straight-down photo (units: that photo's pixels, case about 1320 x 1670).
function zx80svg(){
 const O='#f39a2b',Y='#f5c533',W='#f4f4f4';
 const GF={Q:[0,1,0,1],W:[1,1,0,0],E:[0,0,0,1],R:[1,0,0,0],T:[.5,.5,.5,.5],A:[.5,.5,.5,.5],S:[0,1,1,0],D:[0,0,0,1],F:[0,1,0,1],G:[.5,.5,1,1]};
 const rows=[{y:1195,x:135,keys:'1234567890'.split(''),top:['NOT','AND','THEN','TO','⇦','⇩','⇧','⇨','HOME','RUBOUT'],tc:O},
  {y:1305,x:188,keys:'QWERTYUIOP'.split(''),top:['NEW','LOAD','SAVE','RUN','CONT','REM','IF','INPUT','PRINT',''],sym:['','','','','','"','$','(',')','*']},
  {y:1415,x:215,keys:[...'ASDFGHJKL'.split(''),'NEW|LINE'],top:['LIST','STOP','DIM','FOR','GOTO','POKE','RAND','LET','','EDIT'],sym:['','','','','','**','−','+','=','']},
  {y:1522,x:162,keys:['SHIFT',...'ZXCVBNM.'.split(''),'SPACE'],top:['','','CLEAR','CLS','GOSUB','RET','NEXT','','','BREAK'],sym:['',':',';','?','/','OR','<','>',',','£']}];
 const arrow=(cx,cy,d)=>{const r={'⇦':180,'⇩':90,'⇧':-90,'⇨':0}[d];return `<path transform="translate(${cx} ${cy}) rotate(${r})" d="M-18 -6 H2 V-13 L18 0 L2 13 V6 H-18 Z" fill="none" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`;};
 let s=`<svg viewBox="0 0 1390 1700" xmlns="http://www.w3.org/2000/svg" font-family="Arial,Helvetica,sans-serif">
 <defs><linearGradient id="z0lid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7f6f1"/><stop offset="1" stop-color="#f1efe8"/></linearGradient>
 <linearGradient id="z0bev" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2dfd6"/><stop offset="1" stop-color="#d3cfc4"/></linearGradient>
 <linearGradient id="z0vs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dcd9d1"/><stop offset="1" stop-color="#c9c5bb"/></linearGradient>
 <linearGradient id="z0k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f78f5"/><stop offset="1" stop-color="#1f5ee0"/></linearGradient>
 <filter id="z0s" x="-5%" y="-5%" width="110%" height="112%"><feDropShadow dx="0" dy="12" stdDeviation="12" flood-opacity=".5"/></filter>
 <filter id="z0l" x="-5%" y="-5%" width="110%" height="115%"><feDropShadow dx="0" dy="10" stdDeviation="8" flood-opacity=".22"/></filter>
 <filter id="z0b"><feDropShadow dx="2" dy="4" stdDeviation="3" flood-opacity=".3"/></filter></defs>
 <!-- the base plate, with its ears at the back corners -->
 <path d="M60 25 H95 V60 H1250 V25 H1310 Q1345 25 1345 60 V1660 Q1345 1690 1315 1690 H70 Q30 1690 30 1660 V60 Q30 25 60 25 Z" fill="#f4f2ea" stroke="#d8d4c6" stroke-width="3" filter="url(#z0s)"/>
 ${[[55,130],[1322,138],[52,1022],[1335,1030]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="17" fill="#fbfaf6" stroke="#d4d0c2" stroke-width="2" filter="url(#z0b)"/>`).join('')}
 <!-- the moulded lid: flat top, then the front slope that carries the INTEGRAL FUNCTIONS label -->
 <g filter="url(#z0l)"><rect x="85" y="55" width="1215" height="1050" rx="14" fill="url(#z0lid)"/><path d="M85 975 H1300 V1091 Q1300 1105 1286 1105 H99 Q85 1105 85 1091 Z" fill="url(#z0bev)"/><path d="M85 975 H1300" stroke="#e2ded3" stroke-width="3"/></g>
 <!-- the vent block: its flat top with six slots (standing a little proud of the lid's back edge), then its own smaller front slope -->
 <path d="M375 450 H1005 L1030 580 H350 Z" fill="url(#z0vs)"/><path d="M350 580 H1030" stroke="#cfcabd" stroke-width="3"/>
 <rect x="375" y="25" width="630" height="425" fill="#f8f7f3" stroke="#e4e0d6" stroke-width="2"/>
 ${[0,1,2,3,4,5].map(i=>`<rect x="415" y="${55+i*30}" width="565" height="13" fill="#1d1e2a"/>`).join('')}
 <!-- sinclair (wide, dark) and the upright ZX80, orange with a dark outline -->
 <g fill="#272834"><!-- s --><path d="M161 731 H254 V744 H177 V752 H254 V786 H161 V773 H238 V765 H161 Z"/><!-- i --><rect x="260" y="733" width="16" height="54"/><rect x="260" y="716" width="16" height="12"/><!-- n --><path d="M281 733 H373 V789 H357 V746 H297 V789 H281 Z"/><!-- c --><path d="M379 735 H470 V748 H395 V777 H470 V790 H379 Z"/><!-- l --><rect x="476" y="718" width="16" height="73"/><!-- a --><path d="M497 737 H589 V792 H497 V758 H573 V750 H497 Z M513 771 V779 H573 V771 Z" fill-rule="evenodd"/><!-- i --><rect x="595" y="739" width="16" height="54"/><rect x="595" y="721" width="16" height="12"/><!-- r --><path d="M616 740 H707 V753 H632 V795 H616 Z"/></g>
 <!-- each letter group outlined only on its outside: the X runs into the Z, the 8 is two rings --><g fill="#2a1812" stroke="#2a1812" stroke-width="6" stroke-linejoin="round"><path d="M165 812 H318 V828 H294 L191 900 H311 V916 H165 V894 L260 828 H165 Z"/><path d="M293 812 H323 L424 916 H394 Z"/><path d="M396 812 H426 L307 916 H277 Z"/></g><g fill="#f98f38"><path d="M165 812 H318 V828 H294 L191 900 H311 V916 H165 V894 L260 828 H165 Z"/><path d="M293 812 H323 L424 916 H394 Z"/><path d="M396 812 H426 L307 916 H277 Z"/></g><g fill="#2a1812" stroke="#2a1812" stroke-width="6" stroke-linejoin="round"><path fill-rule="evenodd" d="M466 817 H533 A25 25 0 0 1 558 842 V842 A25 25 0 0 1 533 867 H466 A25 25 0 0 1 441 842 V842 A25 25 0 0 1 466 817 Z M476 829 H523 A12 12 0 0 1 535 841 V849 A12 12 0 0 1 523 861 H476 A12 12 0 0 1 464 849 V841 A12 12 0 0 1 476 829 Z "/><path fill-rule="evenodd" d="M465.5 866 H535.5 A26.5 26.5 0 0 1 562 892.5 V892.5 A26.5 26.5 0 0 1 535.5 919 H465.5 A26.5 26.5 0 0 1 439 892.5 V892.5 A26.5 26.5 0 0 1 465.5 866 Z M478 872 H523 A13 13 0 0 1 536 885 V893 A13 13 0 0 1 523 906 H478 A13 13 0 0 1 465 893 V885 A13 13 0 0 1 478 872 Z "/></g><g fill="#f98f38"><path fill-rule="evenodd" d="M466 817 H533 A25 25 0 0 1 558 842 V842 A25 25 0 0 1 533 867 H466 A25 25 0 0 1 441 842 V842 A25 25 0 0 1 466 817 Z M476 829 H523 A12 12 0 0 1 535 841 V849 A12 12 0 0 1 523 861 H476 A12 12 0 0 1 464 849 V841 A12 12 0 0 1 476 829 Z "/><path fill-rule="evenodd" d="M465.5 866 H535.5 A26.5 26.5 0 0 1 562 892.5 V892.5 A26.5 26.5 0 0 1 535.5 919 H465.5 A26.5 26.5 0 0 1 439 892.5 V892.5 A26.5 26.5 0 0 1 465.5 866 Z M478 872 H523 A13 13 0 0 1 536 885 V893 A13 13 0 0 1 523 906 H478 A13 13 0 0 1 465 893 V885 A13 13 0 0 1 478 872 Z "/></g><g fill="#2a1812" stroke="#2a1812" stroke-width="6" stroke-linejoin="round"><path fill-rule="evenodd" d="M603 819 H664 A34 34 0 0 1 698 853 V888 A34 34 0 0 1 664 922 H603 A34 34 0 0 1 569 888 V853 A34 34 0 0 1 603 819 Z M619 836 H651 A18 18 0 0 1 669 854 V888 A18 18 0 0 1 651 906 H619 A18 18 0 0 1 601 888 V854 A18 18 0 0 1 619 836 Z "/></g><g fill="#f98f38"><path fill-rule="evenodd" d="M603 819 H664 A34 34 0 0 1 698 853 V888 A34 34 0 0 1 664 922 H603 A34 34 0 0 1 569 888 V853 A34 34 0 0 1 603 819 Z M619 836 H651 A18 18 0 0 1 669 854 V888 A18 18 0 0 1 651 906 H619 A18 18 0 0 1 601 888 V854 A18 18 0 0 1 619 836 Z "/></g>
 <!-- INTEGRAL FUNCTIONS -->
 <rect x="980" y="1013" width="272" height="88" fill="#101012"/><text x="1116" y="1040" font-size="17" fill="#e8e8e8" text-anchor="middle" letter-spacing="1">INTEGRAL FUNCTIONS</text>
 ${[['CHR$','PEEK','USR'],['STR$','CODE','ABS'],['TL$','RND','']].map((r,j)=>r.map((t,i)=>`<text x="${995+i*98}" y="${1062+j*17}" font-size="18" fill="#ff6a2a" letter-spacing=".5">${t}</text>`).join('')).join('')}
 <!-- the flat membrane keyboard -->
 <rect x="95" y="1148" width="1212" height="500" fill="#121217"/>
 ${[[125,1612],[1268,1616]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="12" fill="#1e1e22" stroke="#2c2c31" stroke-width="3"/>`).join('')}`;
 const hits=[];
 rows.forEach((R,ri)=>R.keys.forEach((k,i)=>{const x=R.x+i*107,y=R.y,w=86,h=72;s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="url(#z0k)"/>`;
  hits.push(`<rect class="k81" data-k="${k==='SHIFT'?'CAPS':k==='SPACE'?'SPACE':k==='NEW|LINE'?'ENTER':k==='.'?'SYM':k}" x="${x-8}" y="${y-30}" width="${w+16}" height="${h+36}" rx="12"/>`);
  if(k==='SHIFT')s+=`<text x="${x+w/2}" y="${y+44}" font-size="20" fill="${W}" text-anchor="middle">SHIFT</text>`;
  else if(k==='SPACE')s+=`<text x="${x+w/2}" y="${y+60}" font-size="19" fill="${W}" text-anchor="middle">SPACE</text><text x="${x+w/2+4}" y="${y+32}" font-size="24" fill="${W}" text-anchor="middle">£</text>`;
  else if(k.includes('|'))s+=`<text x="${x+w/2}" y="${y+33}" font-size="19" fill="${W}" text-anchor="middle">NEW</text><text x="${x+w/2}" y="${y+56}" font-size="19" fill="${W}" text-anchor="middle">LINE</text>`;
  else {s+=`<text x="${x+(ri==0?w/2:24)}" y="${y+ri==0?0:0}${''}" font-size="0"></text><text x="${ri==0?x+w/2:x+22}" y="${y+(ri==0?46:52)}" font-size="${ri==0?34:30}" fill="${W}" text-anchor="${ri==0?'middle':'start'}">${k}</text>`;
   const sy=R.sym&&R.sym[i];if(sy)s+=`<text x="${x+w-14}" y="${y+(sy.length>1&&sy!='**'?28:34)}" font-size="${sy.length>1?19:28}" fill="${Y}" text-anchor="end">${sy}</text>`;
   const g=GF[k];if(g){const gx=x+w-34,gy=y+12;s+=`<rect x="${gx}" y="${gy}" width="22" height="22" fill="${Y}"/>`+[[0,0],[11,0],[0,11],[11,11]].map(([a,b],j)=>g[j]===1?`<rect x="${gx+a}" y="${gy+b}" width="11" height="11" fill="#1d2a6a"/>`:g[j]===.5?`<rect x="${gx+a}" y="${gy+b}" width="11" height="11" fill="url(#z0ch)"/>`:'').join('');}}
  const t=R.top[i];if(t){const cx=x+w/2;if('⇦⇩⇧⇨'.includes(t))s+=arrow(cx,y-17,t);else s+=`<text x="${cx}" y="${y-10}" font-size="${ri==0?20:19}" fill="${ri==0||t=='EDIT'?O:t=='BREAK'?'#2e6cf0':W}" text-anchor="middle">${t}</text>`;}}));
 s=s.replace('</defs>','<pattern id="z0ch" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#f5c533"/><rect width="2" height="2" fill="#1d2a6a"/><rect x="2" y="2" width="2" height="2" fill="#1d2a6a"/></pattern></defs>');
 return s+hits.join('')+`</svg>`;}

// The ZX80 seen from an angle: a small 3D model (base plate, lid with its front slope, vent block with its slope),
// its top faces covered with the flat drawing, viewed by an orthographic camera. Heights in the drawing's units.
function zx80persp(fit){ // fit = [x, y, w, h] box to fill
 const th=36*Math.PI/180, el=31*Math.PI/180, c=Math.cos(th), s=Math.sin(th), se=Math.sin(el), ce=Math.cos(el);
 const Zb=34, Zl=175, Zs=80, Zv=265; // base top, lid top, lid front edge, vent block top
 const P=(x,y,z)=>[x*c-y*s, (x*s+y*c)*se - z*ce];
 // fit the model's bounding box into the box
 const pts=[[30,25,0],[1345,25,0],[30,1690,0],[1345,1690,0],[375,25,Zv],[1005,25,Zv],[1345,1690,Zb],[30,25,Zv]].map(p=>P(...p));
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),bw=Math.max(...xs)-x0,bh=Math.max(...ys)-y0;
 const k=Math.min(fit[2]/bw,fit[3]/bh),ox=fit[0]+(fit[2]-bw*k)/2-x0*k,oy=fit[1]+(fit[3]-bh*k)/2-y0*k;
 const Q=(x,y,z)=>{const p=P(x,y,z);return [ox+p[0]*k, oy+p[1]*k];};
 const poly=(pts,fill)=>`<path d="M${pts.map(p=>Q(...p).map(v=>v.toFixed(1)).join(' ')).join(' L')} Z" fill="${fill}"/>`;
 // a face of the drawing lying on the plane z = z0 + m*(y - y0), clipped to a polygon given in drawing coordinates
 let n=0;const tex=zx80svg().replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'').replace(/id="z0/g,'id="pz0').replace(/url\(#z0/g,'url(#pz0');
 const face=(clip,z0,yz=0,m=0,shade=0)=>{const zc=z0-m*yz;const a=[c*k, s*se*k], b=[-s*k, (c*se - m*ce)*k], t=[ox, oy - zc*ce*k];const id='pc'+(n++);
  return `<clipPath id="${id}"><path d="M${clip.map(p=>p.join(' ')).join(' L')} Z"/></clipPath><g transform="matrix(${a[0]} ${a[1]} ${b[0]} ${b[1]} ${t[0]} ${t[1]})"><g clip-path="url(#${id})">${n==1?tex:`<use href="#pz0tex"/>`}${shade?`<path d="M${clip.map(p=>p.join(' ')).join(' L')} Z" fill="#000" opacity="${shade}"/>`:''}</g></g>`;};
 let o=`<defs><g id="pz0tex">${tex}</g></defs>`;
 const T=(clip,z0,yz,m,shade)=>face(clip,z0,yz,m,shade).replace(n==1?'':'','');
 // base plate: its sides, then its top (with the keyboard)
 o+=poly([[1345,60,0],[1345,1690,0],[1345,1690,Zb],[1345,60,Zb]],'#c9c4b4')+poly([[30,1690,0],[1345,1690,0],[1345,1690,Zb],[30,1690,Zb]],'#d8d3c3');
 o+=face([[30,25],[1345,25],[1345,1690],[30,1690]],Zb);
 // lid: right side and front edge, top, front slope
 o+=poly([[1300,55,Zb],[1300,55,Zl],[1300,975,Zl],[1300,1105,Zs],[1300,1105,Zb]],'#d2cdbd')+poly([[85,1105,Zb],[1300,1105,Zb],[1300,1105,Zs],[85,1105,Zs]],'#e3dfd2');
 o+=face([[85,55],[1300,55],[1300,975],[85,975]],Zl);
 o+=face([[85,975],[1300,975],[1300,1105],[85,1105]],Zl,975,(Zs-Zl)/130,.05);
 // vent block: right side, top with the slots, its front slope
 o+=poly([[1005,25,Zl],[1005,25,Zv],[1005,450,Zv],[1030,580,Zl]],'#d0cbbb');
 o+=face([[375,25],[1005,25],[1005,450],[375,450]],Zv);
 o+=face([[375,450],[1005,450],[1030,580],[350,580]],Zv,450,(Zl-Zv)/130,.07);
 return o.replace(/<use href="#pz0tex"\/>/g,'<use href="#pz0tex"/>');}

function manual80(w){ // the ZX80 Operating Manual's cover (landscape): steel-blue sky, the title in white, the ZX80 seen from an angle, sinclair and the name at the foot
 return `<svg viewBox="0 0 1287 910" width="${w}" xmlns="http://www.w3.org/2000/svg" font-family="'Helvetica Neue',Helvetica,Arial,sans-serif">
 <defs><linearGradient id="mcv" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#3f6f92"/><stop offset=".55" stop-color="#8fb3cf"/><stop offset="1" stop-color="#d9e6ef"/></linearGradient><filter id="msh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#1b3550" flood-opacity=".45"/></filter></defs>
 <rect width="1287" height="910" fill="url(#mcv)"/>
 <text x="70" y="108" font-size="78" fill="#f6f6f4" textLength="1080" lengthAdjust="spacingAndGlyphs">A Course in BASIC Programming</text>
 <g filter="url(#msh)">${zx80persp([20,105,1250,800])}</g>
 <g transform="translate(78 820) scale(1.42 .72)">${LOGO('#151515')}</g>
 <text x="1170" y="808" font-size="40" fill="#151515" text-anchor="end">ZX80</text><text x="1170" y="850" font-size="40" fill="#151515" text-anchor="end">Operating</text><text x="1170" y="892" font-size="40" fill="#151515" text-anchor="end">Manual</text></svg>`;}

window.Art81 = { LOGO, BOX, BOXMM, zx81svg, rampackTop, rampackSvg, printerSvg, manual81, tvBW, recorder, zx80svg, manual80 };
})();
