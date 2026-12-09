// Shapes for the desk diagrams in the booklets (tools/desk-diagrams.js). A line diagram of a desk, in the style of the booklet's Figure 1: the items placed where they really stand on the desk (rects measured
// from the live page), drawn as simple outlines, with numbered discs.
'use strict';
const R = '#d9281d';
const f = n => +n.toFixed(1);
// each drawer draws in local coordinates 0..w, 0..h
const SHAPES = {
  shelf(w, h) { // the shelf: boxes standing on a plank
    let s = `<path d="M0 ${f(h * .86)} h${f(w)}" stroke-width="3"/>`, x = w * .02;
    for (const bw of [.1, .09, .12, .13, .1, .08, .09, .09, .1]) { s += `<rect x="${f(x)}" y="${f(h * (.5 - bw * 2.2))}" width="${f(w * bw * .86)}" height="${f(h * (.36 + bw * 2.2))}" rx="1"/>`; x += w * bw * 1.02; }
    return s;
  },
  tv(w, h, o) { // television: body, screen, and (colour sets) a button panel
    const sx = w * .06, sy = h * .06, sw = o.panel ? w * .66 : w * .88, sh = o.strip ? h * .72 : h * .88;
    let s = `<rect width="${f(w)}" height="${f(h)}" rx="${f(Math.min(w, h) * .07)}"/><rect x="${f(sx)}" y="${f(sy)}" width="${f(sw)}" height="${f(sh)}" rx="${f(Math.min(w, h) * .1)}"/>`;
    if (o.panel) {
      const px = w * .76, pw = w * .2;
      s += `<rect x="${f(px)}" y="${f(sy)}" width="${f(pw)}" height="${f(sh)}" rx="3"/>`;
      for (let i = 0; i < 3; i++) s += `<rect x="${f(px + pw * .12)}" y="${f(h * .5 + (i % 2) * 0)}" width="${f(pw * .22)}" height="${f(h * .04)}"/>`.replace(/y="[\d.]+"/, `y="${f(h * .46)}"`).replace(/x="[\d.]+"/, `x="${f(px + pw * (.08 + i * .3))}"`);
      s += `<circle cx="${f(px + pw * .3)}" cy="${f(h * .64)}" r="${f(pw * .16)}"/><circle cx="${f(px + pw * .72)}" cy="${f(h * .64)}" r="${f(pw * .16)}"/>`;
    } else if (o.strip) s += `<rect x="${f(sx)}" y="${f(h * .82)}" width="${f(sw)}" height="${f(h * .12)}" rx="2"/><circle cx="${f(w * .8)}" cy="${f(h * .88)}" r="4"/><rect x="${f(w * .84)}" y="${f(h * .86)}" width="${f(w * .08)}" height="${f(h * .05)}"/>`;
    else s += `<circle cx="${f(w * .93)}" cy="${f(h * .3)}" r="${f(w * .012 + 2)}"/><circle cx="${f(w * .93)}" cy="${f(h * .5)}" r="${f(w * .012 + 2)}"/>`;
    return s;
  },
  spectrum(w, h, o) { // a Spectrum: top band (heat sink), four rows of keys, the rainbow
    let s = `<rect width="${f(w)}" height="${f(h)}" rx="4"/><rect width="${f(w)}" height="${f(h * (o.band || .3))}"/>`;
    const y0 = h * (o.band || .3) + h * .06, step = (h - y0 - h * .06) / 4;
    for (let i = 0; i < 4; i++) s += `<path d="M${f(w * .04)} ${f(y0 + step * (i + .5))} h${f(w * (o.keysEnd || .92) - w * .04)}" stroke-dasharray="${f(w * .035)} ${f(w * .012)}"/>`;
    s += [R, '#e8b31c', '#3f9b3a', '#2a9fc4'].map((c, i) => `<path d="M${f(w * .91 - (3 - i) * w * .036)} ${f(h * .94)} l${f(w * .03)} ${f(-h * .3)}" stroke="${c}" stroke-width="${f(Math.max(2.4, w * .02))}"/>`).join('');
    return s;
  },
  zx81(w, h) { // the black wedge with its flat keyboard
    let s = `<rect width="${f(w)}" height="${f(h)}" rx="5"/>`;
    for (let i = 0; i < 4; i++) s += `<path d="M${f(w * .08)} ${f(h * (.32 + i * .16))} h${f(w * .84)}" stroke-dasharray="${f(w * .06)} ${f(w * .018)}"/>`;
    s += `<path d="M${f(w * .08)} ${f(h * .14)} h${f(w * .2)}" stroke="${R}" stroke-width="2.4"/>`;
    return s;
  },
  zx80(w, h) { return SHAPES.zx81(w, h).replace(`stroke="${R}"`, 'stroke="#2f55c8"'); },
  rack(w, h) { let s = `<rect width="${f(w)}" height="${f(h)}" rx="2"/><path d="M${f(w * .08)} ${f(h * .05)} v${f(h * .8)}" stroke-width="4"/>`; for (let i = 0; i < 8; i++) s += `<path d="M${f(w * .1)} ${f(h * (.07 + i * .1))} h${f(w * .82)}"/>`; return s; },
  deck(w, h) { return `<rect width="${f(w)}" height="${f(h)}" rx="5"/><rect x="${f(w * .09)}" y="${f(h * .1)}" width="${f(w * .64)}" height="${f(h * .42)}" rx="2"/><circle cx="${f(w * .27)}" cy="${f(h * .3)}" r="${f(h * .09)}"/><circle cx="${f(w * .55)}" cy="${f(h * .3)}" r="${f(h * .09)}"/><path d="M${f(w * .09)} ${f(h * .68)} h${f(w * .82)} M${f(w * .09)} ${f(h * .84)} h${f(w * .82)}" stroke-dasharray="10 2"/>`; },
  multiface(w, h) { return `<rect y="${f(h * .12)}" width="${f(w)}" height="${f(h * .88)}" rx="3"/><rect x="${f(w * .08)}" y="${f(h * .24)}" width="${f(w * .42)}" height="${f(h * .24)}"/><circle cx="${f(w * .78)}" cy="${f(h * .08)}" r="4" fill="${R}"/>`; },
  joystick(w, h) { return `<path d="M${f(w * .1)} ${f(h * .95)} h${f(w * .8)} v${f(-h * .18)} q${f(-w * .4)} ${f(-h * .12)} ${f(-w * .8)} 0 z"/><path d="M${f(w * .5)} ${f(h * .82)} l${f(w * .04)} ${f(-h * .5)}"/><ellipse cx="${f(w * .55)}" cy="${f(h * .27)}" rx="${f(w * .08)}" ry="${f(h * .06)}" fill="${R}"/>`; },
  manual(w, h) { return `<g transform="rotate(-5 ${f(w / 2)} ${f(h / 2)})"><rect width="${f(w)}" height="${f(h)}" rx="2"/><path d="M${f(w * .12)} ${f(h * .06)} v${f(h * .88)}" stroke-width="3"/><path d="M${f(w * .26)} ${f(h * .2)} h${f(w * .5)} M${f(w * .26)} ${f(h * .3)} h${f(w * .4)}"/></g>`; },
  printer(w, h) { return `<rect y="${f(h * .35)}" width="${f(w)}" height="${f(h * .65)}" rx="4"/><rect x="${f(w * .12)}" width="${f(w * .76)}" height="${f(h * .42)}" fill="#fff"/><path d="M${f(w * .2)} ${f(h * .1)} h${f(w * .6)} M${f(w * .2)} ${f(h * .22)} h${f(w * .5)}" stroke-dasharray="6 3"/>`; },
  glass(w, h) { const r = Math.min(w, h) * .32; return `<circle cx="${f(w * .4)}" cy="${f(h * .4)}" r="${f(r)}"/><path d="M${f(w * .4 + r * .72)} ${f(h * .4 + r * .72)} l${f(w * .3)} ${f(h * .3)}" stroke-width="4"/>`; },
  remote(w, h) { let s = `<rect width="${f(w)}" height="${f(h)}" rx="${f(w * .2)}"/>`; for (let i = 0; i < 4; i++) s += `<circle cx="${f(w * .3)}" cy="${f(h * (.15 + i * .12))}" r="${f(w * .1)}"/><circle cx="${f(w * .7)}" cy="${f(h * (.15 + i * .12))}" r="${f(w * .1)}"/>`; return s + `<rect x="${f(w * .2)}" y="${f(h * .68)}" width="${f(w * .6)}" height="${f(h * .22)}" rx="3"/>`; },
  disk(w, h) { return `<rect width="${f(w)}" height="${f(h)}" rx="3"/><rect x="${f(w * .1)}" y="${f(h * .12)}" width="${f(w * .8)}" height="${f(h * .12)}"/><rect x="${f(w * .1)}" y="${f(h * .42)}" width="${f(w * .8)}" height="${f(h * .28)}" rx="2"/><circle cx="${f(w * .8)}" cy="${f(h * .86)}" r="4" fill="${R}"/>`; },
  microdrive(w, h) { return `<rect width="${f(w)}" height="${f(h)}" rx="3"/><rect x="${f(w * .12)}" y="${f(h * .16)}" width="${f(w * .76)}" height="${f(h * .3)}" rx="2"/><path d="M${f(w * .12)} ${f(h * .66)} h${f(w * .76)}" stroke-dasharray="8 3"/>`; },
  pack(w, h) { let s = `<rect width="${f(w)}" height="${f(h)}" rx="3"/>`; for (let i = 0; i < 6; i++) s += `<path d="M${f(w * (.12 + i * .15))} ${f(h * .2)} v${f(h * .6)}"/>`; return s; },
  recorder(w, h) { return `<rect width="${f(w)}" height="${f(h)}" rx="5"/><rect x="${f(w * .12)}" y="${f(h * .12)}" width="${f(w * .56)}" height="${f(h * .4)}" rx="2"/><circle cx="${f(w * .27)}" cy="${f(h * .32)}" r="${f(h * .09)}"/><circle cx="${f(w * .53)}" cy="${f(h * .32)}" r="${f(h * .09)}"/><path d="M${f(w * .12)} ${f(h * .7)} h${f(w * .76)}" stroke-dasharray="10 2"/>`; },
};

// items: [{ type, x, y, w, h, n, panel?, band?, at?: 'c'|'tl'|'tr'|'bl'|'br' }] in page pixels; returns an <svg> string
function deskSvg(items, label, W = 460) {
  const x0 = Math.min(...items.map(i => i.x)), y0 = Math.min(...items.map(i => i.y));
  const x1 = Math.max(...items.map(i => i.x + i.w)), y1 = Math.max(...items.map(i => i.y + i.h));
  const M = W < 200 ? 10 : 22, k = (W - 2 * M) / (x1 - x0), H = Math.round((y1 - y0) * k + 2 * M);
  let shapes = '', discs = '';
  for (const it of items) {
    const x = M + (it.x - x0) * k, y = M + (it.y - y0) * k, w = it.w * k, h = it.h * k;
    shapes += `<g transform="translate(${f(x)} ${f(y)})">${SHAPES[it.type](w, h, it)}</g>`;
    const at = it.at || 'c', r = W < 200 ? Math.max(6, Math.min(7.5, Math.min(w, h) * .25)) : Math.max(9, Math.min(12, Math.min(w, h) * .25));
    const cx = at === 'c' ? x + w / 2 : at.endsWith('r') ? x + w : x, cy = at === 'c' ? y + h / 2 : at.startsWith('b') ? y + h : y;
    discs += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="#111"/><text x="${f(cx)}" y="${f(cy + (W < 200 ? 3 : 4))}" fill="#fff">${it.n}</text>`;
  }
  return `<svg class="figure" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}"><g fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round">${shapes}</g><g font-family="Arial, sans-serif" font-size="${W < 200 ? 8.5 : 11}" font-weight="bold" text-anchor="middle">${discs}</g></svg>`;
}
module.exports = { deskSvg };
