// What is on each machine's desk, in the order of the numbers on its diagram in the booklet (tools/desk-diagrams.js):
// [selector(s) on the live desk, drawing, drawing options, title, text]. The first item of every desk is the shelf.
'use strict';
const SHELF = ['.boxes, .plank', 'shelf', {}, 'The shelf.', 'The boxes of Sinclair\'s computers, in the order they came out. Click one to unbox it; the sign at the end brings back the timeline (F12).'];
const MULTIFACE = ['.multiface', 'multiface', { at: 'tl' }, 'Multiface One.', 'The red button freezes the game and shows its menu on the screen (F4).'];
const JOYSTICK = ['#joystick', 'joystick', { at: 'tr' }, 'Joystick.', 'Click it to plug it in; F10 chooses Kempston, Sinclair, Cursor or none.'];
const MANUAL = ['#manualBook', 'manual', { at: 'tl' }, 'This manual.', 'Click it, or press F1.'];
const GLASS = ['.glass48', 'glass', { at: 'tr' }, 'Magnifying glass.', 'Click it to bring the screen up close.'];
const PRINTER = ['.printer81.p48', 'printer', { at: 'br' }, 'ZX Printer.', 'Prints on its roll of silver paper: <b>LPRINT</b>, <b>LLIST</b> and <b>COPY</b>. Click the paper to tear it off; it is saved as a picture.'];
const DATACORDER = [['#door', '.pkeys'], 'deck', { at: 'tl' }, 'Datacorder.', '<b>STOP/EJ</b> opens a tape; click the cassette to see what is on it. With no tape in, the cassette window opens the catalogue.'];
const RACK = (name, list, word) => ['#rack', 'rack', { at: 'tl' }, name + '.', 'Your ' + word + ': click one to load it, an empty place to find a game, ' + list + ' for the list, <b>A</b> to <b>D</b> for the other banks.'];
const COMPUTER = (name, o = {}) => [o.sel || '.desk', 'spectrum', o.draw || {}, name + '.', 'Type on your PC keyboard or click the keys. ' + (o.noreset ? 'There is no reset button, as on the real 48K: press F8, or choose Reset in the Multiface menu.' : 'The reset button is on the side of the computer (F8).') + (o.more || '')];
const TV = ['#tv', 'tv', { panel: true }, 'Television.', 'Double-click the picture for full screen. The number buttons choose the computer (see Channels, below); on a phone, the arrows beside the number. VOLUME, COLOUR, ZOOM and POWER.'];
const TAPES = RACK('Cassette rack', 'MY TAPES', 'tapes');

const ITEMS = {
  '48': [SHELF, MULTIFACE, TV, JOYSTICK, MANUAL, COMPUTER('ZX Spectrum 48K', { noreset: true }), DATACORDER, PRINTER, TAPES, GLASS],
  'plus': [SHELF, MULTIFACE, TV, JOYSTICK, MANUAL, COMPUTER('ZX Spectrum+'), DATACORDER, PRINTER, TAPES, GLASS],
  '128': [SHELF, MULTIFACE, TV, JOYSTICK, MANUAL, COMPUTER('ZX Spectrum 128'), DATACORDER, PRINTER, TAPES, GLASS],
  'plus2': [SHELF, MULTIFACE,
    ['#tv', 'tv', { panel: true }, 'Television.', 'The Spectrovision Colour 21. Double-click the picture for full screen; VOLUME, COLOUR, ZOOM and POWER. The remote chooses the computer.'],
    JOYSTICK, MANUAL, COMPUTER('ZX Spectrum +2', { sel: '#spectrumPlus2', draw: { band: .28, keysEnd: .56 } }),
    ['.deckslot', 'deck', { at: 'tl' }, 'Datacorder.', 'Built into the computer, on the right. <b>STOP/EJ</b> opens a tape; click the cassette to see what is on it. With no tape in, the cassette window opens the catalogue.'],
    ['.remote48', 'remote', { at: 'tr' }, 'Remote control.', 'Its keys work power, the channels 1 to 9 (see Channels, below), volume and full screen.'],
    TAPES, GLASS],
  'plus3': [SHELF, MULTIFACE,
    ['#tv', 'tv', { strip: true }, 'Monitor.', 'The Datavision RGB 14. Double-click the picture for full screen; VOLUME, ZOOM and POWER are on it. SOURCE steps from one computer to the next (see Channels, below).'],
    JOYSTICK, MANUAL, COMPUTER('ZX Spectrum +3', { sel: '#spectrumPlus2', draw: { band: .28, keysEnd: .56 } }),
    ['#diskPanel', 'disk', { at: 'tl' }, 'Disk drive.', 'Under the FLOPPY DISC DRIVE panel on the right: a click takes the disk out, or with none in lists your disks.'],
    RACK('Disk rack', 'MY DISKS', 'disks'), GLASS],
  'if1': [SHELF, MULTIFACE, TV, JOYSTICK, MANUAL, COMPUTER('ZX Spectrum 48K', { sel: '#spectrum48', noreset: true, more: ' It stands on the ZX Interface 1.' }),
    ['#microdrive', 'microdrive', { at: 'tl' }, 'Microdrive.', 'Beside the computer on its ribbon cable: a click takes the cartridge out, or with none in lists your cartridges.'],
    PRINTER, RACK('Cartridge rack', 'CARTRIDGES', 'cartridges'), GLASS],
  'zx81': [SHELF,
    ['.tv81', 'tv', { panel: false }, 'Television.', 'A black-and-white portable, the <b>Monovision 12</b>, as many ZX81s were plugged into. Double-click the picture to fill the screen. Its CHANNEL knob chooses the computer (see Channels, below).'],
    ['.zx81.mach', 'zx81', {}, 'ZX81.', 'Click its keys, or type on your own keyboard (chapter 3). <b>F8</b> starts it again.'],
    ['.pack81', 'pack', { at: 'tl' }, 'RAM pack.', 'The 16K RAM pack in the back. Click it to take it out or put it back.'],
    ['.printer81', 'printer', { at: 'tr' }, 'ZX Printer.', 'Prints on its roll of silver paper: <b>LPRINT</b>, <b>LLIST</b> and <b>COPY</b>. Click the paper to tear it off; it is saved as a picture.'],
    ['.manual81', 'manual', { at: 'tl' }, 'This booklet.', 'Click it, or press F1.'],
    ['.rackwrap81', 'rack', { at: 'tl' }, 'Tape rack.', 'Your ZX81 tapes: 32 places in four banks, <b>A</b> to <b>D</b>. Click a tape to load it, an empty place to look for one, the label for the list.'],
    ['.rec81', 'recorder', { at: 'tl' }, 'Recorder.', '<b>STOP/EJ</b> opens a program from your computer, <b>REW</b> winds the tape back, <b>PAUSE</b> holds the tape: a LOAD waits until you press it again.'],
    ['.zoom81', 'glass', { at: 'tr' }, 'Magnifying glass.', 'Brings the television and the computer up close.']],
  'zx80': [SHELF,
    ['.tv81', 'tv', { panel: false }, 'Television.', 'The <b>Monovision 12</b>, a black-and-white portable. Double-click the picture to fill the screen. Its CHANNEL knob chooses the computer (see Channels, below).'],
    ['.zx80m.mach', 'zx80', {}, 'ZX80.', 'Click its keys, or type on your own keyboard (chapter 3). <b>F8</b> starts it again.'],
    ['.manual80', 'manual', { at: 'tl' }, 'The manual.', 'The <i>ZX80 Operating Manual</i>\'s cover: click it, or press F1, for this booklet.'],
    ['.rackwrap81', 'rack', { at: 'tl' }, 'Tape rack.', 'Your ZX80 tapes: 32 places in four banks, <b>A</b> to <b>D</b>. Click a tape to load it, the label for the list.'],
    ['.rec81', 'recorder', { at: 'tl' }, 'Recorder.', '<b>STOP/EJ</b> opens a program from your computer, <b>REW</b> winds the tape back, <b>PAUSE</b> holds the tape: a LOAD waits until you press it again.'],
    ['.zoom81', 'glass', { at: 'tr' }, 'Magnifying glass.', 'Brings the television and the computer up close.']],
};
module.exports = { ITEMS };
