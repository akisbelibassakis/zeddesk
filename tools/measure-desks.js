// Measures where everything stands on each desk (1400 x 900 window) and stores it in tools/desk-layouts.json, for tools/desk-diagrams.js.
// Needs Playwright and `node serve.js` running. Usage: node tools/measure-desks.js
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { ITEMS } = require('./desk-items.js');
(async () => {
  const b = await chromium.launch();
  const out = {};
  for (const [m, list] of Object.entries(ITEMS)) {
    const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
    await p.addInitScript(() => localStorage.setItem('zxTimelineSeen', '1'));
    await p.goto('http://localhost:8048/?machine=' + m); await p.waitForTimeout(3500);
    out[m] = [];
    for (const [sels] of list) {
      out[m].push(await p.evaluate(ss => { // the union of everything visible that the selectors name
        const rs = [].concat(ss).flatMap(s => [...document.querySelectorAll(s)]).map(e => e.getBoundingClientRect()).filter(r => r.width > 2 && r.height > 2);
        if (!rs.length) return null;
        const x0 = Math.min(...rs.map(r => r.left)), y0 = Math.min(...rs.map(r => r.top)), x1 = Math.max(...rs.map(r => r.right)), y1 = Math.max(...rs.map(r => r.bottom));
        return { x: Math.round(x0), y: Math.round(y0), w: Math.round(x1 - x0), h: Math.round(y1 - y0) };
      }, sels));
    }
    await p.close();
  }
  await b.close();
  fs.writeFileSync(path.join(__dirname, 'desk-layouts.json'), JSON.stringify(out));
  console.log('desk-layouts.json written:', Object.entries(out).map(([m, l]) => m + ' ' + l.filter(Boolean).length + '/' + l.length).join(', '));
})();
