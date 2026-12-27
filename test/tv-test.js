// The remote control (js/tv.js), driven in a real browser. Needs Playwright and `node serve.js`: node test/tv-test.js [folder for screenshots]
'use strict';
const { chromium } = require('playwright');
const shots = process.argv[2], URL0 = 'http://localhost:8048/';
let fails = 0;
const check = (name, ok, got) => { if (!ok) fails++; console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ': ' + JSON.stringify(got))); };
(async () => {
  const b = await chromium.launch(), errors = [];
  const open = async (q, seen = true, ua) => {
    const c = await b.newContext({ viewport: { width: 1280, height: 720 }, ...(ua ? { userAgent: ua } : {}) }), p = await c.newPage();
    p.on('pageerror', e => errors.push(e.message));
    if (seen) await p.addInitScript(() => localStorage.setItem('zxTimelineSeen', '1'));
    await p.goto(URL0 + q); await p.waitForTimeout(1500);
    p.hit = async (...keys) => { for (const k of keys) { await p.evaluate(k => k === 'BACK' ? zdBack() : zdRemote(k, true, 0), k); await p.waitForTimeout(90); if (k !== 'BACK') await p.evaluate(k => zdRemote(k, false, 0), k); await p.waitForTimeout(90); } };
    p.at = () => p.evaluate(() => { const s = Tv.state(), e = s.cur; return { ...s, cur: e && (e.id || (e.className.baseVal ?? e.className)), text: e && (e.dataset.k || e.textContent.trim().slice(0, 20)) }; });
    p.shot = n => shots && p.screenshot({ path: shots + '/' + n + '.png' });
    return p;
  };
  // the website: nothing of this
  let p = await open('');
  check('website: off', await p.evaluate(() => !Tv.on && !window.zdRemote && !document.querySelector('.tvring') && document.querySelector('meta[name=viewport]').content.startsWith('width=device-width')));
  // the first start: the opening screen, then a computer
  p = await open('?tv', false);
  await p.hit('RIGHT', 'LEFT'); await p.shot('1-opening'); await p.hit('OK'); await p.waitForTimeout(800);
  check('opening screen: OK takes the 48K', await p.evaluate(() => Timeline.el.hidden && model === '48'));
  // every thing on every desk can be reached with the arrows from the television's picture
  for (const m of ['48', 'if1', 'plus', '128', 'plus2', 'plus3', 'zx81', 'zx80']) {
    p = await open('?tv&machine=' + m);
    await p.hit('RIGHT'); // shows the ring
    const r = await p.evaluate(() => Tv.reach());
    check(m + ': all things reached (' + r.all.length + ')', !r.missing.length && r.all.length > 6, r);
    await p.shot('desk-' + m);
  }
  // play: up close, arrows and OK are cursor keys and ENTER, or the joystick; BACK comes out
  p = await open('?tv&machine=48');
  await p.hit('RIGHT'); check('the ring starts on the picture', (await p.at()).cur === 'crt', await p.at());
  await p.hit('OK'); await p.waitForTimeout(1500);
  check('play: up close', (await p.at()).playing && await p.evaluate(() => document.body.classList.contains('d48z')));
  await p.shot('2-play');
  const keysWhile = k => p.evaluate(async k => { zdRemote(k, true, 0); await new Promise(r => setTimeout(r, 60)); const m = [...M().keys], j = zx.kempston; zdRemote(k, false, 0); await new Promise(r => setTimeout(r, 150)); return { m, j, after: [...M().keys], ja: zx.kempston }; }, k);
  let r = await keysWhile('LEFT'); check('play: LEFT = CAPS + 5, then let go', !(r.m[0] & 1) && !(r.m[3] & 16) && r.after.every(x => x === 255), r);
  await p.evaluate(() => setJoy('kempston'));
  r = await keysWhile('OK'); check('play: OK = fire', r.j === 16 && r.ja === 0, r);
  r = await keysWhile('UP'); check('play: UP = joystick up', r.j === 8 && r.ja === 0, r);
  await p.evaluate(() => { zdRemote('OK', true, 0); }); await p.waitForTimeout(900);
  check('play: OK held is fire, not the menu', !(await p.at()).card); await p.evaluate(() => zdRemote('OK', false, 0));
  await p.hit('BACK'); await p.waitForTimeout(1500);
  check('BACK: the whole desk again', !(await p.at()).playing && await p.evaluate(() => !document.body.classList.contains('d48z')));
  // the menu: OK held down
  await p.evaluate(() => zdRemote('OK', true, 0)); await p.waitForTimeout(700); await p.evaluate(() => zdRemote('OK', false, 0));
  check('OK held: the menu', (await p.at()).card && !(await p.at()).playing, await p.at()); await p.shot('3-menu');
  await p.hit('BACK'); check('BACK closes the menu', !(await p.at()).card);
  await p.hit('MENU'); check('MENU opens it', (await p.at()).card);
  // typing on the computer
  await p.evaluate(() => { setJoy(false); [...document.querySelectorAll('.tvlist button')].find(x => /^Type/.test(x.textContent)).click(); });
  await p.hit('RIGHT'); check('typing: inside the keyboard', (await p.at()).inside === 'The keyboard', await p.at()); await p.shot('4-keys');
  await p.evaluate(() => Tv.go('P')); r = await keysWhile('OK'); check('typing: OK presses P', !(r.m[5] & 1) && r.after.every(x => x === 255), r);
  await p.hit('BACK'); check('BACK: out of the keyboard', !(await p.at()).inside);
  // the catalogue
  await p.evaluate(() => openCatalogue()); await p.hit('OK'); check('catalogue: OK goes to the keys', (await p.at()).typing, await p.at());
  await p.evaluate(() => Tv.go('J')); await p.hit('OK'); check('catalogue: a letter typed', await p.evaluate(() => catalogue.query.toLowerCase() === 'j'), await p.evaluate(() => catalogue.query));
  await p.shot('5-catalogue'); await p.hit('BACK'); check('BACK: from the keys to the list', !(await p.at()).typing && await p.evaluate(() => !!screenMenu));
  await p.hit('BACK', 'BACK', 'BACK'); check('BACK closes the catalogue', await p.evaluate(() => !screenMenu));
  // the manual
  p = await open('?tv&machine=48'); await p.evaluate(() => document.getElementById('manualBook').click()); await p.waitForTimeout(500);
  let a = await p.evaluate(() => pageNo); await p.hit('RIGHT'); await p.hit('RIGHT'); check('manual: RIGHT turns the page', await p.evaluate(() => pageNo) > a, a);
  await p.hit('OK'); await p.hit('DOWN'); await p.shot('6-manual'); check('manual: OK shows the ring', await p.evaluate(() => document.querySelector('.tvring').parentNode.id === 'manual' && !document.querySelector('.tvring').hidden));
  await p.hit('BACK', 'BACK'); check('BACK closes the manual', await p.evaluate(() => !document.getElementById('manual').open));
  // leaving
  check('BACK on the desk: asks', await p.evaluate(() => zdBack()) === true && (await p.at()).card); await p.shot('7-leave');
  check('BACK again: leaves', await p.evaluate(() => zdBack()) === false);
  // a keyboard: its arrows stay the Spectrum's; Ctrl + Enter gives it the ring
  p = await open('?tv&machine=48'); await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(80);
  check('keyboard: arrows go to the Spectrum', await p.evaluate(() => !(M().keys[3] & 16) && !Tv.state().active)); await p.keyboard.up('ArrowLeft');
  await p.keyboard.press('Control+Enter'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(100);
  check('keyboard: Ctrl + Enter moves the ring', (await p.at()).active && (await p.at()).cur !== 'crt', await p.at());
  await p.keyboard.press('Escape'); check('keyboard: Esc gives the arrows back', !(await p.at()).active);
  // the app itself
  p = await open('?machine=48', true, 'Mozilla/5.0 (Linux; Android 12; TV) AppleWebKit/537.36 Chrome/120.0 Safari/537.36 ZeddeskTV');
  check('app: on, page 1280 wide', await p.evaluate(() => Tv.on && document.querySelector('meta[name=viewport]').content.startsWith('width=1280,')));
  await p.hit('MENU'); await p.evaluate(() => [...document.querySelectorAll('.tvlist button')].find(x => /^About/.test(x.textContent)).click()); await p.waitForTimeout(1300);
  check('app: about this television', await p.evaluate(() => /Page 1280 x 720/.test(document.querySelector('.tvhelp').textContent)), await p.evaluate(() => document.querySelector('.tvhelp').textContent)); await p.shot('8-about');
  check('no errors on the page', !errors.length, errors);
  await b.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
