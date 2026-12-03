// The geometry of dragging things on a desk (js/drag.js): free places and swaps. node test/drag-test.js
'use strict';
global.matchMedia = () => ({ matches: false });
const { geom } = require('../js/drag.js');
let fails = 0;
const check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) fails++; };
const box = (l, t, w, h) => ({ l, t, r: l + w, b: t + h });
const bd = { l: 0, t: 50, r: 1000, b: 600 };
// a free spot: wanted on top of another box, the nearest free place is found and touches nothing
const others = [box(100, 100, 200, 200), box(400, 100, 200, 200)];
let f = geom.nearestFree(100, 100, 150, 150, others, bd);
check(f && !others.some(o => geom.hit({ l: f.x, t: f.y, r: f.x + 100, b: f.y + 100 }, o)), 'nearest free place does not touch another box');
check(f && f.x >= bd.l && f.y >= bd.t && f.x + 100 <= bd.r && f.y + 100 <= bd.b, 'it stays inside the desk');
check(geom.nearestFree(100, 100, 5000, 5000, others, bd).x === 900, 'wanted far outside: held at the edge');
check(geom.nearestFree(900, 600, 0, 0, [box(0, 50, 1000, 100)], bd) === null, 'no room at all: null');
// a swap of two boxes side by side, different widths: they end at the two ends of the space they used
const a = box(100, 400, 300, 150), b = box(450, 400, 200, 150);
let p = geom.swapPlan(a, b, [], bd);
check(p && p.na.l === 350 && p.nb.l === 100, 'swap: a goes to the far end, b to the near end');
check(p && !geom.hit(p.na, p.nb, 0), 'swapped boxes do not overlap');
// a neighbour in the way: no swap
p = geom.swapPlan(a, b, [box(100, 300, 700, 90)], bd);
check(p && p.na.t === 400, 'a thing above is no problem');
p = geom.swapPlan(box(0, 400, 600, 150), box(650, 400, 100, 150), [box(0, 560, 1000, 40)], bd);
check(p === null || p.na.b <= 560, 'a neighbour under them stops a swap that would not fit');
// too big for the other's place
p = geom.swapPlan(box(100, 100, 100, 100), box(300, 100, 500, 450), [box(100, 210, 150, 380)], { l: 0, t: 50, r: 820, b: 600 });
check(p === null, 'a big thing and a small one that cannot change places: no swap');
console.log(fails ? fails + ' FAILED' : 'all ok');
process.exit(fails ? 1 : 0);
