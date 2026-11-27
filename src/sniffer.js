/*
 * IG Cleaner — observador.
 * Se ejecuta antes que el código de Instagram y se limita a ANOTAR las
 * peticiones POST que hace la propia página (ruta, cuerpo, estado y unas
 * pocas cabeceras no sensibles). Sirve para aprender cómo hace Instagram
 * "dejar de seguir" cuando lo pulsas tú a mano, y copiar ese mismo formato.
 * No modifica ni bloquea ninguna petición. No guarda cookies ni tokens.
 */
(function () {
  'use strict';
  const IGC = (window.__IGC__ = window.__IGC__ || {});
  if (IGC.seen) return;
  const seen = (IGC.seen = []);

  const SKIP = /(\/ajax\/bz|\/logging|falco|\/ajax\/qm|\/rsrc\.php|\/qe\/|\/web\/__mid|\/ajax\/webstorage)/i;
  const KEEP = new Set([
    'x-ig-app-id', 'x-asbd-id', 'x-instagram-ajax', 'x-ig-www-claim', 'x-fb-lsd',
    'x-web-session-id', 'x-fb-friendly-name', 'x-bloks-version-id', 'content-type',
  ]);

  function pick(h) {
    const out = {};
    const put = (k, v) => {
      const lk = String(k).toLowerCase();
      if (KEEP.has(lk)) out[lk] = String(v);
    };
    try {
      if (!h) return out;
      if (typeof h.forEach === 'function' && !Array.isArray(h)) h.forEach((v, k) => put(k, v));
      else if (Array.isArray(h)) h.forEach(([k, v]) => put(k, v));
      else Object.keys(h).forEach((k) => put(k, h[k]));
    } catch (e) {}
    return out;
  }

  function bodyStr(b) {
    if (b == null) return null;
    if (typeof b === 'string') return b.slice(0, 6000);
    if (typeof URLSearchParams !== 'undefined' && b instanceof URLSearchParams) return b.toString().slice(0, 6000);
    return null; // FormData/Blob: no se puede copiar como texto
  }

  function add(rec) {
    seen.push(rec);
    if (seen.length > 80) seen.splice(0, seen.length - 80);
  }

  // ---- fetch ----
  const origFetch = window.fetch;
  IGC.rawFetch = origFetch.bind(window); // lo usa la extensión para no ensuciar el registro
  window.fetch = function (input, init) {
    let rec = null;
    try {
      const method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
      if (method === 'POST') {
        const url = new URL(typeof input === 'string' ? input : input.url || String(input), location.href);
        if (url.origin === location.origin && !SKIP.test(url.pathname)) {
          rec = {
            t: Date.now(), method, path: url.pathname + url.search,
            body: bodyStr(init && init.body),
            headers: pick((init && init.headers) || (input && input.headers)),
            status: null,
          };
          add(rec);
        }
      }
    } catch (e) {}
    const p = origFetch.apply(this, arguments);
    if (rec) {
      p.then(
        (r) => {
          rec.status = r.status;
          try { r.clone().text().then((t) => { rec.resp = t.slice(0, 300); }, () => {}); } catch (e) {}
        },
        () => { rec.status = 0; }
      );
    }
    return p;
  };

  // ---- XMLHttpRequest ----
  const XO = XMLHttpRequest.prototype.open;
  const XS = XMLHttpRequest.prototype.send;
  const XH = XMLHttpRequest.prototype.setRequestHeader;
  XMLHttpRequest.prototype.open = function (m, u) {
    this.__igc = { m: String(m).toUpperCase(), u: String(u), h: {} };
    return XO.apply(this, arguments);
  };
  XMLHttpRequest.prototype.setRequestHeader = function (k, v) {
    if (this.__igc) this.__igc.h[k] = v;
    return XH.apply(this, arguments);
  };
  XMLHttpRequest.prototype.send = function (b) {
    const c = this.__igc;
    if (c && c.m === 'POST') {
      try {
        const url = new URL(c.u, location.href);
        if (url.origin === location.origin && !SKIP.test(url.pathname)) {
          const rec = { t: Date.now(), method: 'POST', path: url.pathname + url.search, body: bodyStr(b), headers: pick(c.h), status: null };
          add(rec);
          this.addEventListener('loadend', () => {
            rec.status = this.status;
            try { rec.resp = String(this.responseText).slice(0, 300); } catch (e) {}
          });
        }
      } catch (e) {}
    }
    return XS.apply(this, arguments);
  };
})();
