/*
 * IG Cleaner — acceso a Instagram.
 * Usa las mismas rutas internas que la web de Instagram, desde tu pestaña,
 * con tu sesión ya iniciada. Cualquier respuesta rara detiene el proceso.
 */
(function () {
  'use strict';
  const IGC = window.__IGC__;
  const C = IGC.config;

  class IGError extends Error {
    constructor(code, message, fatal) {
      super(message);
      this.code = code;
      this.fatal = !!fatal;
    }
  }
  IGC.IGError = IGError;

  // ---------- utilidades ----------
  const rand = (a, b) => a + Math.random() * (b - a);

  /** Espera ms (escalado). Se corta si ctl.stopped; se congela si ctl.paused. */
  function sleep(ms, ctl) {
    let remaining = ms * C.timeScale;
    return new Promise((resolve) => {
      let last = Date.now();
      const tick = () => {
        const now = Date.now();
        if (!(ctl && ctl.paused)) remaining -= now - last;
        last = now;
        if (ctl && ctl.stopped) return resolve(false);
        if (remaining <= 0) return resolve(true);
        setTimeout(tick, Math.min(250, Math.max(1, remaining)));
      };
      tick();
    });
  }

  IGC.util = {
    rand,
    between: ([a, b]) => rand(a, b),
    sleep,
  };

  // ---------- sesión ----------
  function cookie(name) {
    const m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return m ? decodeURIComponent(m[1]) : null;
  }

  function headers() {
    const h = Object.assign(
      {
        'X-IG-App-ID': C.appId,
        'X-Requested-With': 'XMLHttpRequest',
        Accept: '*/*',
      },
      C.extraHeaders || {}
    );
    const csrf = cookie('csrftoken');
    if (csrf) h['X-CSRFToken'] = csrf;
    try {
      const claim = sessionStorage.getItem('www-claim-v2');
      if (claim) h['X-IG-WWW-Claim'] = claim;
    } catch (e) {}
    return h;
  }

  // ---------- petición con detección de bloqueos ----------
  function setHeader(obj, k, v) {
    const lk = k.toLowerCase();
    for (const e of Object.keys(obj)) if (e.toLowerCase() === lk) delete obj[e];
    obj[k] = v;
  }

  async function request(path, { method = 'GET', body = null, headers: extra = null } = {}) {
    const opts = { method, credentials: 'include', headers: headers() };
    if (body != null) {
      opts.body = body;
      setHeader(opts.headers, 'Content-Type', 'application/x-www-form-urlencoded');
    }
    if (extra) {
      for (const k of Object.keys(extra)) {
        const lk = k.toLowerCase();
        if (lk === 'x-csrftoken') continue; // el token siempre es el actual
        const has = Object.keys(opts.headers).some((e) => e.toLowerCase() === lk);
        if (has && lk !== 'content-type') continue; // lo que ya calculamos ahora manda
        setHeader(opts.headers, k, extra[k]);
      }
    }

    let res;
    try {
      const f = IGC.rawFetch || window.fetch.bind(window);
      res = await f(path, opts);
    } catch (e) {
      throw new IGError('network', 'Error de red: ' + (e && e.message ? e.message : e), false);
    }

    let text = '';
    try {
      text = await res.text();
    } catch (e) {}
    let data = null;
    try {
      data = JSON.parse(text.replace(/^for \(;;\);/, ''));
    } catch (e) {}
    const msg = String((data && data.message) || '');

    if (res.status === 429) {
      throw new IGError(
        'rate_limit',
        'Instagram está limitando las solicitudes (429). Se detuvo todo. Espera unas horas antes de seguir.',
        true
      );
    }
    if (data && (data.spam || /feedback_required/i.test(msg) || data.feedback_title)) {
      const extra = data.feedback_message ? `: “${data.feedback_message}”` : '';
      throw new IGError(
        'blocked',
        `Instagram bloqueó la acción temporalmente${extra}. Espera al menos 24 h antes de continuar.`,
        true
      );
    }
    if (
      data &&
      (/challenge_required|checkpoint_required/i.test(msg) || data.challenge || data.checkpoint_url)
    ) {
      throw new IGError(
        'challenge',
        'Instagram pide verificar tu identidad. Abre instagram.com, completa la verificación y vuelve más tarde.',
        true
      );
    }
    if (res.status === 401 || /login_required/i.test(msg) || (data && data.require_login)) {
      throw new IGError('login', 'Tu sesión de Instagram no está activa. Vuelve a iniciar sesión.', true);
    }
    if (!data) {
      const snippet = text.replace(/\s+/g, ' ').slice(0, 120);
      const err = new IGError(
        'not_json',
        `Instagram respondió algo inesperado (HTTP ${res.status}, ${res.headers.get('content-type') || 'sin tipo'}): “${snippet}”`,
        true
      );
      err.status = res.status;
      throw err;
    }
    if (!res.ok || (data.status && data.status !== 'ok')) {
      throw new IGError('http', `Error HTTP ${res.status}${msg ? ': ' + msg : ''}`, res.status === 403);
    }
    return data;
  }

  function mapUser(u) {
    return {
      pk: String(u.pk != null ? u.pk : u.pk_id != null ? u.pk_id : u.id),
      username: u.username || '',
      full_name: u.full_name || '',
      is_verified: !!u.is_verified,
      is_private: !!u.is_private,
      pic: u.profile_pic_url || '',
    };
  }

  /** Lee una lista completa (following | followers), página a página y con pausas. */
  async function listAll(kind, uid, { onPage, ctl } = {}) {
    const out = new Map();
    let maxId = null;
    let prevMaxId = null;
    let page = 0;
    do {
      const params = new URLSearchParams({ count: String(C.pageSize) });
      if (kind === 'followers') params.set('search_surface', 'follow_list_page');
      if (maxId) params.set('max_id', maxId);

      const data = await request(C.endpoints[kind](uid) + '?' + params.toString());
      for (const u of data.users || []) {
        const m = mapUser(u);
        if (m.pk && m.pk !== 'undefined') out.set(m.pk, m);
      }
      prevMaxId = maxId;
      maxId = data.next_max_id != null ? String(data.next_max_id) : null;
      if (maxId && maxId === prevMaxId) maxId = null; // protección anti-bucle
      page++;
      if (onPage) onPage(out.size, page);
      if (ctl && ctl.stopped) throw new IGError('aborted', 'Escaneo cancelado.', true);
      if (page > 5000) break;

      if (maxId) {
        const long = page % C.scanLongPause.every === 0;
        await sleep(rand(...(long ? C.scanLongPause.ms : C.scanDelay)), ctl);
        if (ctl && ctl.stopped) throw new IGError('aborted', 'Escaneo cancelado.', true);
      }
    } while (maxId);
    return [...out.values()];
  }

  // ---------- aprender cómo hace Instagram "dejar de seguir" ----------
  const UNF = /(destroy|unfollow|unfriend)/i;
  const nums = (s) => (s || '').match(/\d{5,}/g) || [];
  const TEMPLATE_VERSION = 3;
  // Valores que cambian en cada carga de página (se toman frescos, nunca se guardan).
  const SECRET_KEYS = new Set(['fb_dtsg', 'lsd', 'jazoest']);
  // Campos que definen QUÉ operación es (se toman de la plantilla aprendida).
  const OWN_KEYS = new Set(['fb_api_req_friendly_name', 'variables', 'doc_id', 'fb_api_caller_class', 'server_timestamps']);

  function getTemplate() {
    const uid = cookie('ds_user_id');
    if (IGC.learned && IGC.learned.v === TEMPLATE_VERSION) return IGC.learned;
    if (!uid) return null;
    const t = IGC.store.get(uid, 'learned', null);
    if (t && t.v === TEMPLATE_VERSION) return (IGC.learned = t);
    if (t) IGC.store.del(uid, 'learned'); // plantilla de versión antigua (podía estar mal): se descarta
    return null;
  }

  function parseParams(body) {
    if (!body || typeof body !== 'string' || /^[\[{]/.test(body.trim())) return null;
    try { return new URLSearchParams(body); } catch (e) { return null; }
  }

  /** Saca el ID de la cuenta objetivo de una petición (NUNCA el tuyo: av, __user, etc.). */
  function extractTarget(r, known, viewer) {
    const ok = (x) => x != null && /^\d{5,}$/.test(String(x)) && String(x) !== String(viewer);
    const params = parseParams(r.body);
    if (params) {
      const vars = params.get('variables');
      if (vars) {
        try {
          const v = JSON.parse(vars);
          for (const k of ['target_user_id', 'user_id', 'userID', 'userId', 'target_id', 'id']) if (ok(v[k])) return String(v[k]);
        } catch (e) {}
        const m = vars.match(/"(?:target_user_id|user_id|userID|userId|target_id)"\s*:\s*"?(\d{5,})/);
        if (m && ok(m[1])) return m[1];
      }
      for (const k of ['target_user_id', 'user_id', 'userID', 'id']) if (ok(params.get(k))) return params.get(k);
    }
    const inPath = nums(String(r.path).split('?')[0]).filter(ok);
    if (inPath[0]) return inPath[0];
    return nums(`${r.path} ${r.body || ''}`).filter(ok).find((n) => known.has(n)) || null;
  }

  /** Busca en lo que la propia página de Instagram envió y construye una plantilla. */
  function learnNow() {
    const seen = IGC.seen || [];
    const known = IGC.getKnownPks ? IGC.getKnownPks() : new Set();
    const viewer = cookie('ds_user_id');
    for (let i = seen.length - 1; i >= 0; i--) {
      const r = seen[i];
      if (!(r.status >= 200 && r.status < 300)) continue;
      const hay = `${r.path} ${r.body || ''} ${(r.headers && r.headers['x-fb-friendly-name']) || ''}`;
      if (!UNF.test(hay)) continue;
      const target = extractTarget(r, known, viewer);
      if (!target) continue;
      // Si la respuesta dice que SIGUES, no es un "dejar de seguir" válido.
      if (r.resp && /"following"\s*:\s*true/.test(r.resp)) continue;

      const rep = (s) => (s == null ? null : s.split(target).join('IGC_TARGET_ID'));
      let body = rep(r.body);
      const params = parseParams(body);
      // Estilo GraphQL (con fb_dtsg): los tokens cambian en cada carga, así que NO se guardan; se copian frescos al enviar.
      const needsFresh = !!(params && params.has('fb_dtsg'));
      if (needsFresh) {
        for (const k of [...params.keys()]) if (SECRET_KEYS.has(k)) params.delete(k);
        body = params.toString();
      }
      const headers = Object.assign({}, r.headers || {});
      if (needsFresh) delete headers['x-fb-lsd'];
      const t = { v: TEMPLATE_VERSION, path: rep(r.path), body, headers, learnedAt: Date.now(), needsFresh };
      IGC.learned = t;
      if (viewer) IGC.store.set(viewer, 'learned', t);
      return t;
    }
    return null;
  }

  function forgetLearned() {
    IGC.learned = null;
    const uid = cookie('ds_user_id');
    if (uid) IGC.store.del(uid, 'learned');
  }

  /** Última petición POST exitosa de la propia página a la misma ruta (para credenciales frescas). */
  function freshBase(path) {
    const seen = IGC.seen || [];
    const p = String(path).split('?')[0];
    for (let i = seen.length - 1; i >= 0; i--) {
      const r = seen[i];
      if (r.status >= 200 && r.status < 300 && String(r.path).split('?')[0] === p && r.body && /fb_dtsg=/.test(r.body)) return r;
    }
    return null;
  }

  /**
   * Credenciales de la página (fb_dtsg y lsd). Orden: módulos internos de la página →
   * código incrustado en el documento → pidiendo de nuevo la página principal.
   * Se cachean unos minutos.
   */
  let tokCache = null;
  async function pageTokens() {
    if (tokCache && Date.now() - tokCache.at < 5 * 60 * 1000) return tokCache;
    const found = (dtsg, lsd, via) => (dtsg && lsd ? (tokCache = { dtsg, lsd, via, at: Date.now() }) : null);
    const RX_D = /"DTSGInitialData",\[\],\{"token":"([^"]+)"/;
    const RX_L = /"LSD",\[\],\{"token":"([^"]+)"/;
    // 1) módulos internos de la propia página
    try {
      if (typeof window.require === 'function') {
        const d = window.require('DTSGInitialData');
        const l = window.require('LSD');
        const r = found(d && d.token, l && l.token, 'require');
        if (r) return r;
      }
    } catch (e) {}
    // 2) datos incrustados en el documento
    try {
      for (const s of document.scripts) {
        const t = s.textContent;
        if (!t || t.indexOf('DTSGInitialData') < 0) continue;
        const r = found((t.match(RX_D) || [])[1], (t.match(RX_L) || [])[1], 'documento');
        if (r) return r;
      }
    } catch (e) {}
    // 3) pedir la página principal otra vez y leer sus datos
    try {
      const f = IGC.rawFetch || window.fetch.bind(window);
      const html = await (await f('/', { credentials: 'include', headers: { Accept: 'text/html' } })).text();
      const r = found((html.match(RX_D) || [])[1], (html.match(RX_L) || [])[1], 'pagina');
      if (r) return r;
    } catch (e) {}
    return null;
  }
  const jazoestOf = (dtsg) => '2' + [...dtsg].reduce((a, c) => a + c.charCodeAt(0), 0);

  async function buildLearned(t, pk) {
    let body = t.body == null ? null : t.body.split('IGC_TARGET_ID').join(pk);
    const headers = Object.assign({}, t.headers);
    if (t.needsFresh) {
      const base = freshBase(t.path);
      const mine = new URLSearchParams(body);
      if (base) {
        // Lo más fiable: copiar la última petición real de la página y cambiar solo la operación.
        const merged = new URLSearchParams(base.body);
        for (const [k, v] of mine) if (OWN_KEYS.has(k) || !merged.has(k)) merged.set(k, v);
        body = merged.toString();
        if (base.headers && base.headers['x-fb-lsd']) headers['x-fb-lsd'] = base.headers['x-fb-lsd'];
      } else {
        // La página no ha hecho peticiones recientes: tomamos los tokens directamente de ella.
        const tok = await pageTokens();
        if (!tok) {
          throw new IGError(
            'no_fresh',
            'No pude obtener las credenciales de la página de Instagram (fb_dtsg/lsd). Recarga Instagram (F5), espera unos segundos y reanuda. Si persiste, usa Ajustes → Reparar → Copiar diagnóstico.',
            true
          );
        }
        mine.set('fb_dtsg', tok.dtsg);
        mine.set('lsd', tok.lsd);
        mine.set('jazoest', jazoestOf(tok.dtsg));
        body = mine.toString();
        headers['x-fb-lsd'] = tok.lsd;
        IGC.tokenVia = tok.via;
      }
    }
    return { path: t.path.split('IGC_TARGET_ID').join(pk), body, headers };
  }

  let unfollowIdx = 0; // índice de la ruta estática que funciona

  async function candidates(pk) {
    const list = [];
    const t = getTemplate() || learnNow();
    if (t) list.push(Object.assign({ label: 'aprendida' }, await buildLearned(t, pk)));
    const variants = C.endpoints.unfollow;
    for (let k = 0; k < variants.length; k++) {
      const v = variants[(unfollowIdx + k) % variants.length](String(pk));
      list.push({ label: 'estática', idx: (unfollowIdx + k) % variants.length, path: v.path, body: new URLSearchParams(v.body).toString(), headers: null });
    }
    return list;
  }

  /** Extrae {id, following} de la respuesta de Instagram, sea REST o GraphQL. */
  function readFriendship(data) {
    const nodes = [data];
    if (data && data.data && typeof data.data === 'object') nodes.push(...Object.values(data.data));
    for (const n of nodes) {
      if (n && typeof n === 'object' && n.friendship_status) {
        return { id: n.id != null ? String(n.id) : n.pk != null ? String(n.pk) : null, following: n.friendship_status.following };
      }
    }
    return null;
  }

  /** ¿La propia respuesta confirma "ya no sigues a pk"? true / false / null (no lo dice). */
  function confirmedBy(data, pk) {
    const f = readFriendship(data);
    if (!f) return null;
    if (f.id && f.id !== String(pk)) {
      throw new IGError('wrong_target', 'Instagram aplicó el cambio a OTRA cuenta (id distinto al pedido). Se detuvo. Ve a Ajustes → Reparar → Olvidar y vuelve a aprender.', true);
    }
    return f.following === false ? true : f.following === true ? false : null;
  }

  async function unfollow(pk) {
    pk = String(pk);
    const cands = await candidates(pk);
    const tried = [];
    for (let k = 0; k < cands.length; k++) {
      const c = cands[k];
      try {
        const data = await request(c.path, { method: 'POST', body: c.body, headers: c.headers });
        if (c.idx != null) unfollowIdx = c.idx;
        if (data.errors && data.errors.length) throw new IGError('http', 'Instagram devolvió errores: ' + JSON.stringify(data.errors).slice(0, 120), false);
        const conf = confirmedBy(data, pk);
        if (conf === false) throw new IGError('not_applied', 'Instagram no aplicó el cambio.', false);
        IGC.lastUnfollow = { via: c.label, path: c.path, body: c.body, resp: JSON.stringify(data).slice(0, 240) };
        return { data, confirmed: conf === true };
      } catch (e) {
        // Solo probamos otra ruta si ésta no existe / no devuelve JSON.
        const wrongRoute = e && e.code === 'not_json' && e.status === 200;
        const missing = e && e.code === 'http' && /404/.test(e.message);
        if (!(wrongRoute || missing) || k === cands.length - 1) {
          if (wrongRoute) {
            e.message = `Ninguna ruta de “dejar de seguir” funcionó (${tried.concat(c.path.replace(/\d{5,}/g, '#')).join(', ')}). ${e.message} → Abre Ajustes → “Reparar” para que la extensión aprenda cómo lo hace Instagram.`;
          }
          throw e;
        }
        tried.push(c.path.replace(/\d{5,}/g, '#'));
      }
    }
  }

  /**
   * ¿Sigues todavía a esa cuenta? true = sí la sigues, false = ya no, null = no se pudo saber.
   * Es la única prueba válida de que "dejar de seguir" funcionó.
   */
  async function verify(pk, username) {
    await sleep(1500, null);
    const hard = ['rate_limit', 'blocked', 'challenge', 'login'];
    try {
      const d = await request(C.endpoints.show(pk));
      if (typeof d.following === 'boolean') return d.following;
    } catch (e) {
      if (hard.includes(e.code)) throw e;
    }
    if (username) {
      try {
        const d = await request(C.endpoints.profileInfo(username));
        const u = d && d.data && d.data.user;
        if (u && typeof u.followed_by_viewer === 'boolean') return u.followed_by_viewer;
      } catch (e) {
        if (hard.includes(e.code)) throw e;
      }
    }
    return null;
  }

  // ---------- volver a seguir (deshacer) ----------
  // Misma idea que "dejar de seguir": se aprende de un "seguir" hecho a mano en Instagram
  // y, si no hay nada aprendido, se prueban rutas conocidas. Todo se verifica.
  const FOL = /(friendships\/create|polarisfollowmutation|followmutation|\/follow\/)/i;
  const FOLLOW_OK = /"(following|outgoing_request)"\s*:\s*true/;

  function getFollowTemplate() {
    const uid = cookie('ds_user_id');
    if (IGC.learnedFollow && IGC.learnedFollow.v === TEMPLATE_VERSION) return IGC.learnedFollow;
    if (!uid) return null;
    const t = IGC.store.get(uid, 'learned_follow', null);
    if (t && t.v === TEMPLATE_VERSION) return (IGC.learnedFollow = t);
    if (t) IGC.store.del(uid, 'learned_follow');
    return null;
  }

  function learnFollowNow() {
    const seen = IGC.seen || [];
    const known = IGC.getKnownPks ? IGC.getKnownPks() : new Set();
    const viewer = cookie('ds_user_id');
    for (let i = seen.length - 1; i >= 0; i--) {
      const r = seen[i];
      if (!(r.status >= 200 && r.status < 300)) continue;
      const hay = `${r.path} ${r.body || ''} ${(r.headers && r.headers['x-fb-friendly-name']) || ''}`;
      if (UNF.test(hay) || !FOL.test(hay)) continue;
      // Solo vale si la respuesta confirma que SIGUES (o solicitud enviada).
      if (!(r.resp && FOLLOW_OK.test(r.resp))) continue;
      const target = extractTarget(r, known, viewer);
      if (!target) continue;

      const rep = (s) => (s == null ? null : s.split(target).join('IGC_TARGET_ID'));
      let body = rep(r.body);
      const params = parseParams(body);
      const needsFresh = !!(params && params.has('fb_dtsg'));
      if (needsFresh) {
        for (const k of [...params.keys()]) if (SECRET_KEYS.has(k)) params.delete(k);
        body = params.toString();
      }
      const headers = Object.assign({}, r.headers || {});
      if (needsFresh) delete headers['x-fb-lsd'];
      const t = { v: TEMPLATE_VERSION, path: rep(r.path), body, headers, learnedAt: Date.now(), needsFresh };
      IGC.learnedFollow = t;
      if (viewer) IGC.store.set(viewer, 'learned_follow', t);
      return t;
    }
    return null;
  }

  function forgetFollow() {
    IGC.learnedFollow = null;
    const uid = cookie('ds_user_id');
    if (uid) IGC.store.del(uid, 'learned_follow');
  }

  let followIdx = 0;

  async function followCandidates(pk) {
    const list = [];
    const t = getFollowTemplate() || learnFollowNow();
    if (t) list.push(Object.assign({ label: 'aprendida' }, await buildLearned(t, pk)));
    const variants = C.endpoints.follow;
    for (let k = 0; k < variants.length; k++) {
      const v = variants[(followIdx + k) % variants.length](String(pk));
      list.push({ label: 'estática', idx: (followIdx + k) % variants.length, path: v.path, body: new URLSearchParams(v.body).toString(), headers: null });
    }
    return list;
  }

  /** ¿La respuesta confirma que ahora sigues (o enviaste solicitud)? true / false / null. */
  function followConfirmedBy(data, pk) {
    const nodes = [data];
    if (data && data.data && typeof data.data === 'object') nodes.push(...Object.values(data.data));
    for (const n of nodes) {
      if (n && typeof n === 'object' && n.friendship_status) {
        const id = n.id != null ? String(n.id) : n.pk != null ? String(n.pk) : null;
        if (id && id !== String(pk)) {
          throw new IGError('wrong_target', 'Instagram aplicó el cambio a OTRA cuenta (id distinto al pedido). Se detuvo. Ve a Ajustes → Reparar → Olvidar y vuelve a aprender.', true);
        }
        const fs = n.friendship_status;
        if (fs.following === true || fs.outgoing_request === true) return true;
        return fs.following === false ? false : null;
      }
    }
    return null;
  }

  async function follow(pk) {
    pk = String(pk);
    const cands = await followCandidates(pk);
    const tried = [];
    for (let k = 0; k < cands.length; k++) {
      const c = cands[k];
      try {
        const data = await request(c.path, { method: 'POST', body: c.body, headers: c.headers });
        if (c.idx != null) followIdx = c.idx;
        if (data.errors && data.errors.length) throw new IGError('http', 'Instagram devolvió errores: ' + JSON.stringify(data.errors).slice(0, 120), false);
        const conf = followConfirmedBy(data, pk);
        if (conf === false) throw new IGError('not_applied', 'Instagram no aplicó el cambio.', false);
        IGC.lastFollow = { via: c.label, path: c.path, body: c.body, resp: JSON.stringify(data).slice(0, 240) };
        return { data, confirmed: conf === true };
      } catch (e) {
        const wrongRoute = e && e.code === 'not_json' && e.status === 200;
        const missing = e && e.code === 'http' && /404/.test(e.message);
        if (!(wrongRoute || missing) || k === cands.length - 1) {
          if (wrongRoute) {
            e.message = `Ninguna ruta de “volver a seguir” funcionó (${tried.concat(c.path.replace(/\d{5,}/g, '#')).join(', ')}). → Abre Ajustes → “Reparar” → “Detectar seguir”: sigue tú a una cuenta a mano una vez para que la extensión aprenda cómo.`;
          }
          throw e;
        }
        tried.push(c.path.replace(/\d{5,}/g, '#'));
      }
    }
  }

  /** 'following' | 'requested' (cuenta privada) | 'no' | null (no se pudo saber). */
  async function verifyFollow(pk, username) {
    await sleep(1500, null);
    const hard = ['rate_limit', 'blocked', 'challenge', 'login'];
    try {
      const d = await request(C.endpoints.show(pk));
      if (typeof d.following === 'boolean') return d.following ? 'following' : d.outgoing_request ? 'requested' : 'no';
    } catch (e) {
      if (hard.includes(e.code)) throw e;
    }
    if (username) {
      try {
        const d = await request(C.endpoints.profileInfo(username));
        const u = d && d.data && d.data.user;
        if (u && u.followed_by_viewer === true) return 'following';
        if (u && u.requested_by_viewer === true) return 'requested';
        if (u && u.followed_by_viewer === false) return 'no';
      } catch (e) {
        if (hard.includes(e.code)) throw e;
      }
    }
    return null;
  }

  async function profileInfo(username) {
    const d = await request(C.endpoints.profileInfo(username));
    const u = d && d.data && d.data.user;
    if (!u) throw new IGError('http', 'Perfil no encontrado.', false);
    const count = (x) => (x && typeof x.count === 'number' ? x.count : null);
    return {
      followers: count(u.edge_followed_by),
      following: count(u.edge_follow),
      posts: count(u.edge_owner_to_timeline_media),
      category: u.category_name || '',
      business: !!u.is_business_account,
      follows_viewer: !!u.follows_viewer,
    };
  }

  /**
   * Autodiagnóstico: SOLO LECTURA (2–3 consultas GET). No cambia nada en tu cuenta.
   * sample = {pk, username} de una cuenta de tu lista (para probar la verificación), o null.
   * Devuelve [{id, status: 'ok'|'warn'|'fail'|'skip', detail}].
   */
  async function selfTest(sample) {
    const out = [];
    const add = (id, status, detail, code) => out.push({ id, status, detail, code: code || null });
    const hard = ['rate_limit', 'blocked', 'challenge', 'login'];
    const uid = cookie('ds_user_id');
    const csrf = cookie('csrftoken');

    // 1) sesión
    if (uid && csrf) add('session', 'ok', 'Sesión de Instagram abierta.');
    else {
      add('session', 'fail', 'No hay una sesión de Instagram abierta en esta pestaña. Inicia sesión y recarga.');
      return out;
    }

    // 2) lectura de listas
    try {
      const d = await request(C.endpoints.following(uid) + '?count=1');
      if (Array.isArray(d.users)) add('lists', 'ok', 'Instagram responde bien al leer tus listas.');
      else add('lists', 'fail', 'Instagram respondió, pero con un formato que no reconozco. Puede haber cambiado.');
    } catch (e) {
      add('lists', 'fail', e.message, e.code);
      if (hard.includes(e.code)) {
        add('stop', 'skip', 'Se interrumpió la prueba para no insistir.');
        return out;
      }
    }

    // 3) verificación de cada acción
    if (!sample) {
      add('verify', 'skip', 'Escanea primero: hace falta una cuenta de tu lista para probar la verificación.');
    } else {
      let how = null;
      try {
        const d = await request(C.endpoints.show(sample.pk));
        if (typeof d.following === 'boolean') how = 'principal';
      } catch (e) {
        if (hard.includes(e.code)) {
          add('verify', 'fail', e.message, e.code);
          return out;
        }
      }
      if (!how && sample.username) {
        try {
          const d = await request(C.endpoints.profileInfo(sample.username));
          const u = d && d.data && d.data.user;
          if (u && typeof u.followed_by_viewer === 'boolean') how = 'respaldo';
        } catch (e) {
          if (hard.includes(e.code)) {
            add('verify', 'fail', e.message, e.code);
            return out;
          }
        }
      }
      if (how === 'principal') add('verify', 'ok', 'La comprobación tras cada acción funciona.');
      else if (how === 'respaldo') add('verify', 'warn', 'La comprobación principal no responde, pero funciona la de respaldo (más lenta).');
      else add('verify', 'fail', 'No puedo comprobar si una acción se aplicó. La primera acción se detendrá por seguridad.');
    }

    // 4) credenciales de la página
    const tpl = getTemplate();
    let tok = null;
    try {
      tok = await pageTokens();
    } catch (e) {}
    if (tok) add('tokens', 'ok', 'Credenciales de la página disponibles (vía ' + tok.via + ').');
    else if (tpl && tpl.needsFresh) add('tokens', 'fail', 'No pude obtener las credenciales de la página y las necesitas. Recarga Instagram (F5).');
    else add('tokens', 'warn', 'No pude leer las credenciales de la página (no las necesitas con las rutas actuales).');

    // 5) rutas aprendidas
    if (tpl) add('learn_unfollow', 'ok', 'Dejar de seguir: aprendido de Instagram.');
    else add('learn_unfollow', 'warn', 'Dejar de seguir: sin aprender. Se usarán rutas conocidas; si fallan, usa “Reparar”.');
    if (getFollowTemplate()) add('learn_follow', 'ok', 'Volver a seguir: aprendido de Instagram.');
    else add('learn_follow', 'warn', 'Volver a seguir: sin aprender. Se usarán rutas conocidas; si fallan, usa “Detectar seguir”.');

    // 6) observador de la página
    if (IGC.rawFetch && Array.isArray(IGC.seen)) add('sniffer', 'ok', 'El observador de la página está activo.');
    else add('sniffer', 'warn', 'El observador no está activo: recarga Instagram (F5) tras instalar o actualizar la extensión.');
    return out;
  }

  IGC.api = {
    selfTest,
    cookie,
    session: () => ({ uid: cookie('ds_user_id'), csrf: cookie('csrftoken') }),
    request,
    listAll,
    unfollow,
    verify,
    resetTokens: () => { tokCache = null; },
    learnNow,
    forgetLearned,
    getTemplate,
    follow,
    verifyFollow,
    learnFollowNow,
    getFollowTemplate,
    forgetFollow,
    profileInfo,
  };
})();
