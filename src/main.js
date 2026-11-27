/* IG Cleaner — arranque. */
(function () {
  'use strict';
  const IGC = window.__IGC__;
  if (!IGC || IGC.booted) return;
  IGC.booted = true;
  IGC.version = '1.3.0';

  function boot() {
    if (document.getElementById('igc-host')) return;
    IGC.ui.mount();
  }

  if (document.body) boot();
  else document.addEventListener('DOMContentLoaded', boot, { once: true });
})();
