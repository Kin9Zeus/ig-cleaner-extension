/*
 * IG Cleaner — protecciones que sobreviven a recargas:
 *  - límite diario (ventana móvil de 24 h)
 *  - enfriamiento obligatorio tras un aviso de Instagram (429 / bloqueo)
 * Se guarda en localStorage, por cuenta. Nunca guarda datos de personas.
 */
(function () {
  'use strict';
  const IGC = window.__IGC__;
  const C = IGC.config;
  const DAY = 24 * 3600 * 1000;

  function list(uid) {
    const raw = IGC.store.get(uid, 'daily', []);
    const t = Date.now();
    return (Array.isArray(raw) ? raw : []).filter((x) => typeof x === 'number' && t - x < DAY && x <= t + 60000);
  }

  function fmtWhen(ts) {
    const d = new Date(ts);
    const en = IGC.i18n && IGC.i18n.locale() === 'en';
    const loc = en ? 'en' : 'es';
    const hm = d.toLocaleTimeString(loc, en ? { hour: 'numeric', minute: '2-digit' } : { hour: '2-digit', minute: '2-digit' });
    const sameDay = d.toDateString() === new Date().toDateString();
    if (en) return sameDay ? hm : `${d.toLocaleDateString('en', { day: 'numeric', month: 'short' })} at ${hm}`;
    return sameDay ? `las ${hm}` : `el ${d.toLocaleDateString('es', { day: 'numeric', month: 'short' })} a las ${hm}`;
  }

  const LABEL = { rate_limit: 'límite de solicitudes (429)', blocked: 'bloqueo temporal de acciones' };

  IGC.guard = {
    fmtWhen,

    /** Acciones hechas en las últimas 24 h. */
    used(uid) {
      return list(uid).length;
    },
    remaining(uid, cap) {
      return Math.max(0, cap - list(uid).length);
    },
    record(uid) {
      const l = list(uid);
      l.push(Date.now());
      IGC.store.set(uid, 'daily', l);
    },
    /** Momento en que se libera un hueco del límite diario (o null). */
    nextFree(uid) {
      const l = list(uid);
      return l.length ? Math.min(...l) + DAY : null;
    },
    dailyMessage(uid, cap) {
      const nf = this.nextFree(uid);
      return `Llegaste al límite diario (${cap} acciones en 24 h).${nf ? ` Se libera un hueco ${fmtWhen(nf)}.` : ''} Lo que falta queda guardado.`;
    },

    /** Enfriamiento activo: {until, code} o null. */
    cooldown(uid) {
      const c = IGC.store.get(uid, 'cooldown', null);
      if (!c || typeof c.until !== 'number') return null;
      if (c.until <= Date.now()) {
        IGC.store.del(uid, 'cooldown');
        return null;
      }
      return c;
    },
    setCooldown(uid, code) {
      const hours = C.cooldownHours && C.cooldownHours[code];
      if (!hours) return null;
      const until = Date.now() + hours * 3600 * 1000;
      const old = IGC.store.get(uid, 'cooldown', null);
      const c = { code, at: Date.now(), until: old && old.until > until ? old.until : until };
      IGC.store.set(uid, 'cooldown', c);
      return c;
    },
    clearCooldown(uid) {
      IGC.store.del(uid, 'cooldown');
    },
    cooldownMessage(c) {
      return `Instagram te frenó (${LABEL[c.code] || 'aviso'}). Por seguridad no se puede dejar de seguir ni volver a seguir hasta ${fmtWhen(c.until)}.`;
    },
  };
})();
