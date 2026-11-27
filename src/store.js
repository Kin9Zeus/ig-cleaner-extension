/*
 * IG Cleaner — almacenamiento local.
 * Se guarda en localStorage de instagram.com, separado por cuenta (ds_user_id),
 * así varias personas o cuentas en el mismo navegador no se mezclan.
 * Nada sale de tu navegador.
 */
(function () {
  'use strict';
  const IGC = window.__IGC__;
  const PREFIX = 'igc:';
  const key = (uid, k) => `${PREFIX}${uid}:${k}`;

  IGC.store = {
    get(uid, k, def) {
      try {
        const v = localStorage.getItem(key(uid, k));
        return v == null ? def : JSON.parse(v);
      } catch (e) {
        return def;
      }
    },
    set(uid, k, v) {
      try {
        localStorage.setItem(key(uid, k), JSON.stringify(v));
        return true;
      } catch (e) {
        console.warn('[IG Cleaner] No se pudo guardar', k, e);
        return false;
      }
    },
    del(uid, k) {
      try {
        localStorage.removeItem(key(uid, k));
      } catch (e) {}
    },
    clearAll(uid) {
      const p = `${PREFIX}${uid}:`;
      Object.keys(localStorage)
        .filter((x) => x.startsWith(p))
        .forEach((x) => localStorage.removeItem(x));
    },
  };
})();
