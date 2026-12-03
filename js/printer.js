// The ZX Printer's paper, shared by the ZX81 desk and the 48K desk: the silver paper comes out of the printer's slot line
// by line at the printer's own speed (50 characters a second: 32 to a line of 8 rows of dots, so 12.5 rows a second, as
// Sinclair's leaflet gives it); the last 64 rows stand up out of the slot and the paper before them curls over backwards,
// as in the leaflet's photograph. A click on the paper tears it off: a picture of all that has come out.
'use strict';

const Printer = (() => {
  const SHOW_ROWS = 64, ROW_MS = 80, SILVER = [200, 203, 210], INKP = [38, 38, 46];
  function drawRows(ctx, rows) {
    const img = ctx.createImageData(256, rows.length), d = img.data;
    rows.forEach((row, y) => {
      for (let x = 0; x < 256; x++) {
        const on = row[x >> 3] & (0x80 >> (x & 7)), c = on ? INKP : SILVER, o = (y * 256 + x) * 4;
        d[o] = c[0] + (on ? 0 : (x * 7 + y * 13) % 9); d[o + 1] = c[1] + (on ? 0 : (x * 5 + y * 3) % 7); d[o + 2] = c[2]; d[o + 3] = 255;
      }
    });
    ctx.putImageData(img, 0, 0);
  }
  // host: the element holding the printer's drawing; the paper is put in it
  function attach(host) {
    const paperRows = [], pending = [];
    const paperWrap = document.createElement('div');
    paperWrap.className = 'paperwrap81'; paperWrap.hidden = true;
    paperWrap.dataset.tip = 'The printout: click to tear it off (saves a picture)';
    const curl = document.createElement('div');
    curl.className = 'curl81';
    const paper = document.createElement('canvas');
    paper.className = 'paper81';
    paper.width = 256; paper.height = 1;
    paperWrap.append(curl, paper);
    host.appendChild(paperWrap);
    const pctx = paper.getContext('2d');
    function showPaper() {
      const rows = paperRows.slice(-SHOW_ROWS);
      paperWrap.hidden = !rows.length;
      if (!rows.length) return;
      paper.height = rows.length;
      drawRows(pctx, rows);
      paperWrap.classList.toggle('long', paperRows.length > SHOW_ROWS);
    }
    let feeding = 0;
    function feed() { // one row of dots out of the slot
      paperRows.push(pending.shift());
      showPaper();
      if (!pending.length) { clearInterval(feeding); feeding = 0; }
    }
    function print(row) {
      pending.push(row);
      if (!feeding) feeding = setInterval(feed, ROW_MS);
    }
    paperWrap.onclick = e => {
      e.stopPropagation();
      if (!paperRows.length) return;
      const c = document.createElement('canvas');
      c.width = 256; c.height = paperRows.length;
      drawRows(c.getContext('2d'), paperRows);
      const big = document.createElement('canvas'); // twice the size, square dots, as the printout looked
      big.width = 512 + 32; big.height = paperRows.length * 2 + 32;
      const b = big.getContext('2d');
      b.fillStyle = 'rgb(200,203,210)'; b.fillRect(0, 0, big.width, big.height);
      b.imageSmoothingEnabled = false; b.drawImage(c, 16, 16, 512, paperRows.length * 2);
      big.toBlob(blob => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = 'zx-printer.png'; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      });
      paperRows.length = 0; showPaper();
      status('Torn off: saved as a picture');
    };
    host.onclick = () => status(paperRows.length ? 'Click the paper to tear it off' : 'ZX Printer: LPRINT, LLIST or COPY prints on it');
    return { print, count: () => paperRows.length };
  }
  return { attach };
})();
