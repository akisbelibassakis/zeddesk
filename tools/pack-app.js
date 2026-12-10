// Copies the app's files (no docs, promo, tools, tests) into a folder the app shells bundle: node tools/pack-app.js [out]
// Default out: apps/tv/app/src/main/assets/www. The website itself needs no build and is not changed by this.
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const out = path.resolve(process.argv[2] || path.join(root, 'apps/tv/app/src/main/assets/www'));
const items = ['index.html', 'manifest.webmanifest', 'css', 'js', 'roms', 'boxart', 'fonts', 'icons', 'manual'];
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const it of items) fs.cpSync(path.join(root, it), path.join(out, it), { recursive: true });
// every file the service worker caches must be in the pack
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const missing = [...sw.matchAll(/'([^']+\.(?:js|css|png|svg|html|webmanifest))(?:\?[^']*)?'/g)].map(m => m[1]).filter(f => !fs.existsSync(path.join(out, f)));
if (missing.length) { console.error('Missing from the pack: ' + missing.join(', ')); process.exit(1); }
console.log('packed into ' + out);
