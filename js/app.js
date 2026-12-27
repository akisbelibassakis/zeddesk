// Hooks for the app shells (the Android TV app in apps/tv). The website never calls them.
'use strict';
// The shell's Back button: closes what is open, one thing at a time. true = handled; false = the app may exit.
window.zdBack = () => {
  if (Tv.on) return Tv.back(); // the television version has more to close (js/tv.js)
  const m = document.getElementById('manual');
  if (m && m.open) { m.close(); return true; }
  if (typeof screenMenu !== 'undefined' && screenMenu) { if (screenMenu === catalogue) closeCatalogue(); else closeScreenMenu(); return true; }
  if (!Timeline.el.hidden) { // the opening screen: a way back only once a machine has been chosen before
    let seen = false; try { seen = !!localStorage.getItem('zxTimelineSeen'); } catch (e) { /* no storage */ }
    if (seen) { Timeline.close(); return true; }
  }
  return false;
};
