/*
 * IG Cleaner — interfaz.
 * Panel lateral dentro de instagram.com, aislado en Shadow DOM para que
 * Instagram no lo rompa ni él rompa Instagram. Sin innerHTML (compatible con
 * políticas Trusted Types).
 */
(function () {
  'use strict';
  const IGC = window.__IGC__;
  const C = IGC.config;
  const store = IGC.store;
  const api = IGC.api;
  // Si por algún motivo i18n.js no se cargó, la interfaz sigue funcionando en español.
  if (!IGC.i18n) IGC.i18n = { t: (s) => s, lang: () => 'es', locale: () => 'es', pref: () => 'es', setPref() {}, missing: new Set() };

  // ======================================================================
  // Estilos
  // ======================================================================
  const CSS = `
:host { all: initial; }
* { box-sizing: border-box; }
.wrap {
  --bg: #ffffff; --bg2: #f6f7f9; --bg3: #eceef2; --fg: #14161a; --fg2: #5b616e; --fg3: #8b919c;
  --line: #e3e6eb; --accent: #d62976; --accent2: #962fbf; --ok: #138a4b; --warn: #b26a00; --err: #c62828;
  --sel: #fdf0f6; --shadow: 0 12px 40px rgba(16,18,24,.18), 0 2px 8px rgba(16,18,24,.08);
  font: 14px/1.4 system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  color: var(--fg);
}
@media (prefers-color-scheme: dark) {
  .wrap { --bg:#17181c; --bg2:#1f2026; --bg3:#2a2c33; --fg:#f1f2f4; --fg2:#a9aeb8; --fg3:#7d828c;
    --line:#2e3038; --sel:#2b1d26; --ok:#4cc38a; --warn:#f0a845; --err:#ff6b6b;
    --shadow: 0 12px 40px rgba(0,0,0,.5); }
}
button { font: inherit; color: inherit; cursor: pointer; }
button:disabled { cursor: not-allowed; opacity: .5; }
a { color: inherit; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

.fab {
  position: fixed; right: 20px; bottom: 20px; z-index: 2147483646;
  display: flex; align-items: center; gap: 8px; padding: 11px 16px 11px 13px;
  border: 0; border-radius: 999px; color: #fff; font-weight: 600; font-size: 14px;
  background: linear-gradient(135deg, #feda75 -20%, #fa7e1e 15%, #d62976 50%, #962fbf 85%);
  box-shadow: 0 6px 20px rgba(214,41,118,.35);
}
.fab:hover { filter: brightness(1.05); transform: translateY(-1px); }
.fab .dot { width: 8px; height: 8px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 3px rgba(255,255,255,.35); }
.fab.busy .dot { animation: pulse 1.2s infinite; }
@keyframes pulse { 50% { opacity: .3; } }

.panel {
  position: fixed; top: 12px; right: 12px; bottom: 12px; width: min(460px, calc(100vw - 24px));
  z-index: 2147483647; display: flex; flex-direction: column; overflow: hidden;
  background: var(--bg); border: 1px solid var(--line); border-radius: 16px; box-shadow: var(--shadow);
}
.panel[hidden] { display: none; }

.hd { display: flex; align-items: center; gap: 10px; padding: 14px 16px 10px; }
.logo { width: 30px; height: 30px; border-radius: 9px; flex: none;
  background: linear-gradient(135deg, #fa7e1e, #d62976 55%, #962fbf); }
.ttl { flex: 1; min-width: 0; }
.ttl b { display: block; font-size: 15px; }
.ttl b a.by { font-size: 11px; font-weight: 600; color: var(--fg3); text-decoration: none; margin-left: 6px; }
.ttl b a.by:hover { color: var(--accent); text-decoration: underline; }
.logo-img { display: block; width: 34px; height: 34px; border-radius: 10px; flex: none; }
.brand { display: flex; gap: 12px; align-items: center; }
.brand .dv { width: 48px; height: 48px; border-radius: 12px; flex: none; display: block; background: #0b0c10; }
.brand .bl { font-weight: 600; font-size: 13.5px; }
.brand a { color: inherit; }
.brand a.url { color: var(--accent); font-size: 12.5px; font-weight: 600; text-decoration: none; display: inline-block; margin-top: 1px; }
.brand a.url:hover { text-decoration: underline; }
.ttl span { color: var(--fg2); font-size: 12px; }
.x { border: 0; background: transparent; width: 32px; height: 32px; border-radius: 8px; font-size: 20px; line-height: 1; color: var(--fg2); }
.x:hover { background: var(--bg2); }

.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; padding: 0 16px; }
.stat { background: var(--bg2); border-radius: 10px; padding: 8px 10px; }
.stat b { display: block; font-size: 18px; font-variant-numeric: tabular-nums; }
.stat span { font-size: 11px; color: var(--fg2); }
.stat.hl b { color: var(--accent); }

.scanbar { display: flex; align-items: center; gap: 10px; padding: 10px 16px; }
.scanbar .meta { flex: 1; font-size: 12px; color: var(--fg2); min-width: 0; }
.spin { width: 14px; height: 14px; border-radius: 50%; border: 2px solid var(--line); border-top-color: var(--accent); animation: rot .8s linear infinite; flex: none; }
@keyframes rot { to { transform: rotate(360deg); } }

.btn { border: 1px solid var(--line); background: var(--bg); border-radius: 9px; padding: 7px 12px; font-weight: 600; font-size: 13px; white-space: nowrap; }
.btn:hover:not(:disabled) { background: var(--bg2); }
.btn.pri { border: 0; color: #fff; background: linear-gradient(135deg, var(--accent), var(--accent2)); }
.btn.pri:hover:not(:disabled) { filter: brightness(1.06); background: linear-gradient(135deg, var(--accent), var(--accent2)); }
.btn.danger { border: 0; color: #fff; background: var(--err); }
.btn.ghost { border-color: transparent; background: transparent; color: var(--fg2); }
.btn.ghost:hover:not(:disabled) { background: var(--bg2); color: var(--fg); }
.btn.sm { padding: 4px 9px; font-size: 12px; border-radius: 7px; }
.btn.big { padding: 10px 16px; font-size: 14px; }

.banner { margin: 0 16px 8px; padding: 10px 12px; border-radius: 10px; font-size: 13px; display: flex; gap: 10px; align-items: center; }
.banner.info { background: var(--bg2); }
.banner.err { background: color-mix(in srgb, var(--err) 12%, var(--bg)); color: var(--err); }
.banner.warn { background: color-mix(in srgb, var(--warn) 14%, var(--bg)); }
.banner .grow { flex: 1; }

.tabs { display: flex; gap: 0; padding: 0 8px; border-bottom: 1px solid var(--line); overflow-x: auto; scrollbar-width: none; }
.tab { border: 0; background: transparent; padding: 9px 7px 10px; font-size: 12.5px; font-weight: 600; color: var(--fg2); border-bottom: 2px solid transparent; margin-bottom: -1px; white-space: nowrap; flex: none; }
.tab:hover { color: var(--fg); }
.tab.on { color: var(--fg); border-bottom-color: var(--accent); }
.tab .n { font-weight: 500; color: var(--fg3); margin-left: 3px; font-variant-numeric: tabular-nums; }

.body { flex: 1; overflow: auto; min-height: 0; }
.filters { position: sticky; top: 0; z-index: 2; background: var(--bg); padding: 10px 16px 8px; border-bottom: 1px solid var(--line); display: grid; gap: 8px; }
.search { width: 100%; padding: 8px 11px; border: 1px solid var(--line); border-radius: 9px; background: var(--bg2); color: var(--fg); font: inherit; }
.search:focus { outline: none; border-color: var(--accent); background: var(--bg); }
.frow { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.chip { border: 1px solid var(--line); background: var(--bg); border-radius: 999px; padding: 4px 10px; font-size: 12px; color: var(--fg2); }
.chip.on { border-color: var(--accent); color: var(--accent); background: var(--sel); }
.selbar { display: flex; align-items: center; gap: 4px; font-size: 12px; color: var(--fg2); flex-wrap: wrap; }
.selbar .grow { flex: 1; min-width: 110px; }

.row { display: flex; align-items: center; gap: 10px; padding: 8px 16px; border-bottom: 1px solid var(--line); cursor: pointer; }
.row:hover { background: var(--bg2); }
.row.sel { background: var(--sel); }
.row.gone { opacity: .45; }
.cb { width: 17px; height: 17px; accent-color: var(--accent); flex: none; cursor: pointer; margin: 0; }
.av { position: relative; width: 40px; height: 40px; border-radius: 50%; flex: none; overflow: hidden; display: grid; place-items: center; background: var(--bg3); color: var(--fg2); font-weight: 700; font-size: 15px; }
.av img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.who { flex: 1; min-width: 0; }
.l1 { display: flex; align-items: center; gap: 5px; min-width: 0; }
.uname { font-weight: 600; text-decoration: none; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.uname:hover { text-decoration: underline; }
.fname { color: var(--fg2); font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.inf { font-size: 11.5px; color: var(--fg3); margin-top: 1px; }
.inf.pub { color: var(--warn); }
.inf.good { color: var(--ok); }
.pill { font-size: 10.5px; padding: 1px 6px; border-radius: 999px; background: var(--bg3); color: var(--fg2); flex: none; }
.tst { display: flex; gap: 8px; padding: 5px 0; font-size: 12.5px; }
.tst .ti { width: 16px; font-weight: 700; flex: none; text-align: center; }
.tst.ok .ti { color: var(--ok); } .tst.warn .ti { color: var(--warn); } .tst.fail .ti { color: var(--err); } .tst.skip .ti { color: var(--fg3); }
.tst b { display: block; }
.tst .td { color: var(--fg2); }
.pill.sug { background: color-mix(in srgb, var(--ok) 16%, var(--bg)); color: var(--ok); }
.pill.ghost { background: color-mix(in srgb, var(--warn) 18%, var(--bg)); color: var(--warn); }
.pill.lost { background: color-mix(in srgb, var(--err) 14%, var(--bg)); color: var(--err); }
.pill.gain { background: color-mix(in srgb, var(--ok) 16%, var(--bg)); color: var(--ok); }
.vbadge { flex: none; width: 14px; height: 14px; }
.acts { display: flex; gap: 4px; flex: none; }

.empty { padding: 40px 28px; text-align: center; color: var(--fg2); }
.empty b { display: block; color: var(--fg); font-size: 15px; margin-bottom: 6px; }
.empty .btn { margin-top: 14px; }

.ft { border-top: 1px solid var(--line); padding: 12px 16px; display: flex; align-items: center; gap: 8px; background: var(--bg); }
.ft .grow { flex: 1; font-size: 12.5px; color: var(--fg2); }
.ft .grow b { color: var(--fg); }

.run { border-top: 1px solid var(--line); padding: 12px 16px 14px; background: var(--bg); display: grid; gap: 8px; }
.run .top { display: flex; align-items: baseline; gap: 8px; }
.run .top b { font-size: 15px; flex: 1; }
.run .top span { color: var(--fg2); font-size: 12px; font-variant-numeric: tabular-nums; }
.bar { height: 6px; background: var(--bg3); border-radius: 99px; overflow: hidden; }
.bar i { display: block; height: 100%; background: linear-gradient(90deg, var(--accent), var(--accent2)); transition: width .3s; }
.run .now { font-size: 13px; color: var(--fg2); font-variant-numeric: tabular-nums; }
.run .now b { color: var(--fg); }
.run .btns { display: flex; gap: 8px; }
.log { max-height: 110px; overflow: auto; font-size: 12px; background: var(--bg2); border-radius: 8px; padding: 6px 9px; display: grid; gap: 2px; }
.log .ok { color: var(--ok); } .log .warn { color: var(--warn); } .log .error { color: var(--err); font-weight: 600; }
.note { font-size: 11.5px; color: var(--fg3); }

.sec { padding: 14px 16px; border-bottom: 1px solid var(--line); }
.sec h4 { margin: 0 0 8px; font-size: 13px; }
.sec p { margin: 0 0 8px; color: var(--fg2); font-size: 12.5px; }
.opt { display: flex; gap: 10px; padding: 10px; border: 1px solid var(--line); border-radius: 10px; margin-bottom: 6px; cursor: pointer; }
.opt.on { border-color: var(--accent); background: var(--sel); }
.opt input { accent-color: var(--accent); margin-top: 2px; }
.opt b { display: block; font-size: 13px; }
.opt span { font-size: 12px; color: var(--fg2); }
.field { display: flex; align-items: center; gap: 8px; font-size: 13px; }
.field input[type=number] { width: 90px; padding: 6px 8px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg2); color: var(--fg); font: inherit; }
.hist-date { font-size: 11.5px; color: var(--fg3); white-space: nowrap; }

.modal { position: fixed; inset: 0; z-index: 2147483647; background: rgba(10,12,16,.45); display: grid; place-items: center; padding: 20px; }
.dlg { background: var(--bg); color: var(--fg); border-radius: 14px; box-shadow: var(--shadow); width: min(420px, 100%); padding: 20px; display: grid; gap: 12px; }
.dlg h3 { margin: 0; font-size: 17px; }
.dlg p { margin: 0; color: var(--fg2); font-size: 13.5px; }
.dlg ul { margin: 0; padding-left: 18px; color: var(--fg2); font-size: 13px; display: grid; gap: 3px; }
.dlg .btns { display: flex; justify-content: flex-end; gap: 8px; margin-top: 4px; flex-wrap: wrap; }

.toast { position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); z-index: 2147483647; background: #14161a; color: #fff; padding: 10px 16px; border-radius: 10px; font-size: 13px; box-shadow: var(--shadow); max-width: 90vw; }
`;

  // ======================================================================
  // Utilidades DOM y formato
  // ======================================================================
  const T = (s) => IGC.i18n.t(s);
  const TATTR = new Set(['title', 'placeholder', 'aria-label', 'alt']);
  // Texto de usuarios (nombres, categorías…): NUNCA se traduce.
  const raw = (s) => document.createTextNode(String(s == null ? '' : s));

  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    if (props) {
      for (const [k, v] of Object.entries(props)) {
        if (v == null || v === false) continue;
        if (k === 'class') el.className = v;
        else if (k === 'style') el.style.cssText = v;
        else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
        else if (typeof v === 'boolean' || typeof v === 'number') {
          if (k in el) el[k] = v;
          else el.setAttribute(k, String(v));
        } else el.setAttribute(k, TATTR.has(k) && typeof v === 'string' ? T(v) : v);
      }
    }
    for (const kid of kids.flat(Infinity)) {
      if (kid == null || kid === false || kid === true) continue;
      el.append(kid.nodeType ? kid : T(String(kid)));
    }
    return el;
  }

  function verifiedBadge() {
    const NS = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('class', 'vbadge');
    s.setAttribute('aria-label', T('Verificada'));
    const c = document.createElementNS(NS, 'path');
    c.setAttribute('fill', '#0095f6');
    c.setAttribute('d', 'M12 1.5l2.6 1.9 3.2-.2 1 3.1 2.6 1.9-1 3.1 1 3.1-2.6 1.9-1 3.1-3.2-.2L12 22.5l-2.6-1.9-3.2.2-1-3.1L2.6 15.8l1-3.1-1-3.1 2.6-1.9 1-3.1 3.2.2z');
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('fill', 'none');
    p.setAttribute('stroke', '#fff');
    p.setAttribute('stroke-width', '2.2');
    p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('stroke-linejoin', 'round');
    p.setAttribute('d', 'M7.8 12.3l2.8 2.8 5.6-5.8');
    s.append(c, p);
    return s;
  }

  const SITE = 'https://www.devleck.com';
  /** Imagen de marca incrustada; si la página la bloqueara, queda un recuadro de respaldo. */
  function brandImg(key, cls, fallbackCls) {
    const src = IGC.assets && IGC.assets[key];
    const fb = () => h('div', { class: fallbackCls });
    if (!src) return fb();
    const img = h('img', { class: cls, src, alt: '', decoding: 'async' });
    img.addEventListener('error', () => img.replaceWith(fb()));
    return img;
  }

  let nf, cf;
  function initFmt() {
    const loc = IGC.i18n.locale();
    nf = new Intl.NumberFormat(loc);
    cf = new Intl.NumberFormat(loc, { notation: 'compact', maximumFractionDigits: 1 });
  }
  initFmt();
  const fmtNum = (n) => (n == null ? '—' : nf.format(n));
  const fmtCompact = (n) => (n == null ? '—' : cf.format(n));
  function fmtDur(ms) {
    const s = Math.max(0, Math.round(ms / 1000));
    const hh = Math.floor(s / 3600);
    const mm = Math.floor((s % 3600) / 60);
    const ss = s % 60;
    if (hh) return `${hh} h ${mm} min`;
    if (mm) return `${mm} min ${String(ss).padStart(2, '0')} s`;
    return `${ss} s`;
  }
  const fmtDate = (t) => new Date(t).toLocaleString(IGC.i18n.locale(), { dateStyle: 'short', timeStyle: 'short' });
  const avg = ([a, b]) => (a + b) / 2;
  const profileUrl = (u) => `https://www.instagram.com/${encodeURIComponent(u)}/`;

  function download(name, text, type) {
    const blob = new Blob([text], { type });
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: name, style: 'display:none' });
    document.body.append(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
      a.remove();
    }, 1500);
  }

  function toCSV(list) {
    const esc = (v) => {
      const s = String(v == null ? '' : v);
      return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const head = ['usuario', 'nombre', 'id', 'perfil', 'verificada', 'privada', 'fecha'].map(T);
    const rows = list.map((u) =>
      [u.username, u.full_name, u.pk, profileUrl(u.username), u.is_verified ? T('sí') : 'no', u.is_private ? T('sí') : 'no', u.at ? new Date(u.at).toISOString() : ''].map(esc).join(',')
    );
    return '﻿' + [head.join(','), ...rows].join('\n');
  }

  // ======================================================================
  // Estado
  // ======================================================================
  const S = {
    uid: null,
    open: false,
    tab: 'list',
    scan: null, // {at, followingCount, followersCount, nonFollowers:[]}
    scanning: false,
    scanCtl: null,
    scanMsg: '',
    scanError: null,
    filters: { q: '', hideVerified: true, type: 'all', sort: 'sug' },
    selected: new Set(),
    histSel: new Set(), // seleccionadas en el Historial (para volver a seguir)
    whitelist: {}, // pk -> {username, full_name, at}
    history: [],
    changes: [], // quién te dejó de seguir / empezó a seguir entre escaneos
    analyzing: null, // {done, total, ctl} mientras corre "Analizar vista"
    selfTest: null, // {running, at, results} del autodiagnóstico
    settings: { preset: C.defaultPreset, cap: null, hideVerified: true, dailyCap: null, autoProtect: 0 },
    runner: null,
    runLog: [],
    info: {}, // pk -> info | {error}
    queue: null,
  };

  let shadow, panel, fab, els = {};
  let tickTimer = null;
  let lastInfoAt = 0;

  function load() {
    S.uid = api.session().uid;
    if (!S.uid) return;
    S.whitelist = store.get(S.uid, 'whitelist', {});
    S.history = store.get(S.uid, 'history', []);
    S.settings = Object.assign({ preset: C.defaultPreset, cap: null, hideVerified: true, dailyCap: null, autoProtect: 0 }, store.get(S.uid, 'settings', {}));
    S.filters.hideVerified = S.settings.hideVerified !== false;
    S.scan = store.get(S.uid, 'scan', null);
    S.changes = store.get(S.uid, 'changes', []);
    if (!Array.isArray(S.changes)) S.changes = [];
    S.info = {};
    const cached = store.get(S.uid, 'info', {});
    const maxAge = 30 * 24 * 3600 * 1000;
    for (const [pk, v] of Object.entries(cached && typeof cached === 'object' ? cached : {})) {
      if (v && typeof v.at === 'number' && Date.now() - v.at < maxAge) S.info[pk] = v;
    }
    loadQueue();
  }
  function persistInfo() {
    const out = {};
    for (const [pk, v] of Object.entries(S.info)) if (v && !v.loading && !v.error) out[pk] = v;
    store.set(S.uid, 'info', out);
  }
  function loadQueue() {
    const q = store.get(S.uid, 'queue', null);
    S.queue = q && Array.isArray(q.items) && q.items.length ? q : null;
  }
  const saveSettings = () => store.set(S.uid, 'settings', S.settings);
  const saveWhitelist = () => store.set(S.uid, 'whitelist', S.whitelist);

  const CUSTOM_DEFAULT = { minS: 4, maxS: 8, pauseEvery: 30, pauseMin: 1, cap: 300 };
  function customPreset() {
    const c = Object.assign({}, CUSTOM_DEFAULT, S.settings.custom || {});
    const minS = Math.max(1, +c.minS || 1);
    const maxS = Math.max(minS, +c.maxS || minS);
    return {
      label: 'Personalizada',
      delay: [minS * 1000, maxS * 1000],
      pauseEvery: Math.max(1, +c.pauseEvery || 30),
      pauseMs: [Math.max(0, +c.pauseMin) * 60000, Math.max(0, +c.pauseMin) * 60000 * 1.5],
      cap: Math.max(1, +c.cap || 300),
    };
  }

  function presetBase(key) {
    const k = key === 'custom' || key === 'ct' ? 'custom' : key && C.presets[key] ? key : S.settings.preset;
    if (k === 'custom') {
      const cp = customPreset();
      if (S.settings.cap) cp.cap = S.settings.cap;
      return cp;
    }
    const p = Object.assign({}, C.presets[k] || C.presets[C.defaultPreset]);
    if (S.settings.cap) p.cap = S.settings.cap;
    return p;
  }

  const dailyCapNow = () => Math.min(C.dailyCapMax, Math.max(1, parseInt(S.settings.dailyCap, 10) || C.dailyCap));

  function currentPreset(key) {
    const p = presetBase(key);
    p.dailyCap = dailyCapNow();
    return p;
  }

  const running = () => !!(S.runner && S.runner.state === 'running');

  /** ¿Se pueden hacer acciones ahora? Si no, avisa y devuelve false. */
  function guardOk() {
    if (S.analyzing) {
      toast('Espera a que termine el análisis de la vista (o cancélalo).');
      return false;
    }
    const cd = IGC.guard.cooldown(S.uid);
    if (cd) {
      toast(IGC.guard.cooldownMessage(cd), 9000);
      renderBanners();
      return false;
    }
    if (IGC.guard.remaining(S.uid, dailyCapNow()) <= 0) {
      toast(IGC.guard.dailyMessage(S.uid, dailyCapNow()), 9000);
      return false;
    }
    return true;
  }

  function candidates() {
    if (!S.scan) return [];
    return S.scan.nonFollowers.filter((u) => !S.whitelist[u.pk]);
  }

  // ---- cuentas que te seguían antes y ya no (según la pestaña Cambios) ----
  let lostMemo = { ref: null, len: -1, set: new Set() };
  function lostSet() {
    if (lostMemo.ref !== S.changes || lostMemo.len !== S.changes.length) {
      lostMemo = { ref: S.changes, len: S.changes.length, set: new Set(S.changes.filter((c) => c.type === 'lost').map((c) => c.pk)) };
    }
    return lostMemo.set;
  }
  const isLost = (u) => lostSet().has(u.pk);
  const lostCount = () => (S.scan ? S.scan.nonFollowers.filter((u) => !S.whitelist[u.pk] && isLost(u)).length : 0);

  // ---- sugerencias: qué cuentas parecen "personas comunes" ----
  const SUG_MIN = 30;
  // Foto por defecto de Instagram (silueta gris).
  const noPhoto = (u) => !u.pic || /44884218_345707102882519_2446069589734326272/.test(u.pic);
  const infoOk = (pk) => {
    const i = S.info[pk];
    return i && !i.loading && !i.error ? i : null;
  };
  function suggestScore(u) {
    let s = 0;
    if (u.is_verified) s -= 100;
    if (isLost(u)) s += 20; // te seguía y dejó de hacerlo: lo más probable es que fuera a propósito
    if (u.is_private) s += 30;
    if (noPhoto(u)) s += 15;
    if (!u.full_name) s += 5;
    const i = infoOk(u.pk);
    if (i) {
      if (i.followers != null) {
        if (i.followers >= C.publicFigureFollowers) s -= 80;
        else if (i.followers >= 2000) s -= 25;
        else if (i.followers < 300) s += 30;
      }
      if (i.posts === 0) s += 25;
    }
    return s;
  }
  // Cuenta "fantasma": sin publicaciones y (sin foto o casi sin seguidores). Requiere haber consultado Info.
  function isGhost(u) {
    const i = infoOk(u.pk);
    return !!(i && i.posts === 0 && (noPhoto(u) || (i.followers != null && i.followers < 50)));
  }

  function visible() {
    const f = S.filters;
    const q = f.q.trim().toLowerCase().replace(/^@/, '');
    let list = candidates().filter((u) => {
      if (f.hideVerified && u.is_verified) return false;
      if (f.type === 'private' && !u.is_private) return false;
      if (f.type === 'public' && u.is_private) return false;
      if (f.type === 'ghost' && !isGhost(u)) return false;
      if (f.type === 'lost' && !isLost(u)) return false;
      if (q && !(u.username.toLowerCase().includes(q) || u.full_name.toLowerCase().includes(q))) return false;
      return true;
    });
    if (f.sort === 'az') list = list.slice().sort((a, b) => a.username.localeCompare(b.username));
    else if (f.sort === 'sug') {
      // Más probable "persona común" primero; a igualdad, el orden de Instagram.
      list = list.map((u, i) => [u, i, suggestScore(u)]).sort((a, b) => b[2] - a[2] || a[1] - b[1]).map((x) => x[0]);
    }
    return list;
  }

  const isSuggested = (u) => !u.is_verified && suggestScore(u) >= SUG_MIN;

  function selectedItems() {
    return candidates().filter((u) => S.selected.has(u.pk));
  }

  function estimate(n, p) {
    const count = Math.min(n, p.cap);
    const pauses = Math.floor(Math.max(0, count - 1) / p.pauseEvery);
    return Math.max(0, count - 1 - pauses) * avg(p.delay) + pauses * avg(p.pauseMs);
  }

  // ======================================================================
  // Montaje
  // ======================================================================
  function mount() {
    const host = h('div', { id: 'igc-host' });
    document.documentElement.append(host);
    shadow = host.attachShadow({ mode: 'open' });
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(CSS);
      shadow.adoptedStyleSheets = [sheet];
    } catch (e) {
      const st = document.createElement('style');
      st.textContent = CSS;
      shadow.append(st);
    }
    const wrap = h('div', { class: 'wrap' });
    shadow.append(wrap);
    els.wrap = wrap;

    fab = h('button', { class: 'fab', title: 'Ver quién no te sigue', onclick: toggle }, h('span', { class: 'dot' }), 'No me siguen');
    panel = h('div', { class: 'panel', hidden: true, role: 'dialog', 'aria-label': 'IG Cleaner' });
    wrap.append(fab, panel);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && S.open && !shadow.querySelector('.modal')) toggle();
    });
  }

  function renderFab() {
    if (!fab) return;
    fab.title = T('Ver quién no te sigue');
    fab.replaceChildren(h('span', { class: 'dot' }), T('No me siguen'));
  }

  function toggle() {
    S.open = !S.open;
    if (S.open) {
      if (!S.uid) load();
      render();
    }
    panel.hidden = !S.open;
    fab.hidden = S.open;
  }

  // ======================================================================
  // Render
  // ======================================================================
  function render() {
    panel.replaceChildren();
    panel.append(
      h('div', { class: 'hd' },
        brandImg('logo', 'logo-img', 'logo'),
        h('div', { class: 'ttl' },
          h('b', null, 'IG Cleaner', h('a', { class: 'by', href: SITE, target: '_blank', rel: 'noopener', title: 'Abrir devleck.com' }, 'por Devleck')),
          h('span', null, 'Deja de seguir a quien no te sigue')),
        h('button', { class: 'x', title: 'Cerrar (Esc)', 'aria-label': 'Cerrar', onclick: toggle }, '×')
      )
    );

    if (!S.uid) {
      panel.append(
        h('div', { class: 'empty' },
          h('b', null, 'No hay una sesión de Instagram abierta'),
          'Inicia sesión en instagram.com en esta pestaña y vuelve a abrir el panel.',
          h('div', null, h('button', { class: 'btn', onclick: () => { load(); render(); } }, 'Reintentar'))
        )
      );
      return;
    }

    els.stats = h('div', { class: 'stats' });
    els.scanbar = h('div', { class: 'scanbar' });
    els.banners = h('div');
    els.tabs = h('div', { class: 'tabs', role: 'tablist' });
    els.body = h('div', { class: 'body' });
    els.foot = h('div');
    panel.append(els.stats, els.scanbar, els.banners, els.tabs, els.body, els.foot);

    renderStats();
    renderScanBar();
    renderBanners();
    renderTabs();
    renderBody();
    renderFoot();
  }

  function renderStats() {
    if (!els.stats) return;
    const sc = S.scan;
    els.stats.replaceChildren(
      h('div', { class: 'stat' }, h('b', null, sc ? fmtNum(sc.followingCount) : '—'), h('span', null, 'Sigues')),
      h('div', { class: 'stat' }, h('b', null, sc ? fmtNum(sc.followersCount) : '—'), h('span', null, 'Te siguen')),
      h('div', { class: 'stat hl' }, h('b', null, sc ? fmtNum(candidates().length) : '—'), h('span', null, 'No te siguen'))
    );
  }

  function renderScanBar() {
    if (!els.scanbar) return;
    if (S.scanning) {
      els.scanbar.replaceChildren(
        h('div', { class: 'spin' }),
        h('div', { class: 'meta' }, S.scanMsg || 'Leyendo…'),
        h('button', { class: 'btn sm', onclick: () => S.scanCtl && (S.scanCtl.stopped = true) }, 'Cancelar')
      );
      return;
    }
    const meta = S.scan ? `Último escaneo: ${fmtDate(S.scan.at)}` : 'Aún no has escaneado esta cuenta.';
    els.scanbar.replaceChildren(
      h('div', { class: 'meta' }, meta),
      h('button', { class: 'btn ' + (S.scan ? '' : 'pri'), disabled: running(), onclick: scan, title: 'Solo lee tus listas; no cambia nada' }, S.scan ? 'Actualizar' : 'Escanear')
    );
  }

  function renderBanners() {
    if (!els.banners) return;
    const out = [];
    if (S.scanError) {
      out.push(
        h('div', { class: 'banner err' },
          h('div', { class: 'grow' }, S.scanError),
          h('button', { class: 'btn sm ghost', onclick: () => { S.scanError = null; renderBanners(); } }, 'OK')
        )
      );
    }
    const cd = S.uid ? IGC.guard.cooldown(S.uid) : null;
    if (cd) {
      out.push(h('div', { class: 'banner err' }, h('div', { class: 'grow' }, IGC.guard.cooldownMessage(cd))));
    }
    if (S.queue && !S.runner) {
      const n = S.queue.items.length;
      out.push(
        h('div', { class: 'banner warn' },
          h('div', { class: 'grow' }, `Quedaron ${n} ${n === 1 ? 'cuenta pendiente' : 'cuentas pendientes'} de una sesión anterior.`),
          h('button', { class: 'btn sm pri', onclick: resumeQueue }, 'Reanudar'),
          h('button', { class: 'btn sm ghost', onclick: () => { store.del(S.uid, 'queue'); S.queue = null; renderBanners(); } }, 'Descartar')
        )
      );
    }
    els.banners.replaceChildren(...out);
  }

  function renderTabs() {
    if (!els.tabs) return;
    const tabs = [
      ['list', 'No te siguen', S.scan ? candidates().length : null],
      ['protected', 'Protegidas', Object.keys(S.whitelist).length],
      ['history', 'Historial', S.history.length],
      ['changes', 'Cambios', S.changes.length],
      ['settings', 'Ajustes', null],
    ];
    els.tabs.replaceChildren(
      ...tabs.map(([id, label, n]) =>
        h('button', { class: 'tab' + (S.tab === id ? ' on' : ''), role: 'tab', 'aria-selected': S.tab === id ? 'true' : 'false', onclick: () => { S.tab = id; renderTabs(); renderBody(); renderFoot(); } },
          label, n != null ? h('span', { class: 'n' }, fmtNum(n)) : null)
      )
    );
  }

  function renderBody() {
    if (!els.body) return;
    els.body.scrollTop = 0;
    if (S.tab === 'list') return renderListTab();
    if (S.tab === 'protected') return renderProtectedTab();
    if (S.tab === 'history') return renderHistoryTab();
    if (S.tab === 'changes') return renderChangesTab();
    return renderSettingsTab();
  }

  // ---------- pestaña: No te siguen ----------
  function renderListTab() {
    if (!S.scan) {
      els.body.replaceChildren(
        h('div', { class: 'empty' },
          h('b', null, 'Empieza escaneando tu cuenta'),
          'Se leen las listas de seguidos y seguidores para encontrar a quién sigues que no te sigue. Solo lectura: no cambia nada.',
          h('div', null, h('button', { class: 'btn pri big', disabled: S.scanning, onclick: scan }, S.scanning ? 'Escaneando…' : 'Escanear ahora'))
        )
      );
      return;
    }
    const f = S.filters;
    const chip = (label, on, fn, title) => h('button', { class: 'chip' + (on ? ' on' : ''), onclick: fn, title }, label);

    const search = h('input', {
      class: 'search', type: 'search', placeholder: 'Buscar por usuario o nombre…', value: f.q,
      oninput: (e) => { f.q = e.target.value; renderRows(); },
    });
    els.selbar = h('div', { class: 'selbar' });
    const filters = h('div', { class: 'filters' },
      search,
      h('div', { class: 'frow' },
        chip('Ocultar verificadas', f.hideVerified, () => { f.hideVerified = !f.hideVerified; S.settings.hideVerified = f.hideVerified; saveSettings(); renderListTab(); }, 'Las cuentas verificadas suelen ser famosos o marcas'),
        chip('Todas', f.type === 'all', () => { f.type = 'all'; renderListTab(); }),
        chip('Privadas', f.type === 'private', () => { f.type = 'private'; renderListTab(); }, 'Normalmente personas comunes'),
        chip('Públicas', f.type === 'public', () => { f.type = 'public'; renderListTab(); }),
        chip('Fantasmas', f.type === 'ghost', () => { f.type = 'ghost'; renderListTab(); }, 'Sin publicaciones y sin foto o casi sin seguidores. Se detectan con “Analizar vista”.'),
        lostCount() ? chip(`Me dejaron (${lostCount()})`, f.type === 'lost', () => { f.type = 'lost'; renderListTab(); }, 'Cuentas que te seguían en un escaneo anterior y ya no. Lo más probable es que fuera a propósito.') : null,
        chip(f.sort === 'az' ? 'Orden: A–Z' : f.sort === 'ig' ? 'Orden: recientes' : 'Orden: sugeridas', false,
          () => { f.sort = f.sort === 'sug' ? 'ig' : f.sort === 'ig' ? 'az' : 'sug'; renderListTab(); },
          'Cambiar orden: sugeridas (personas comunes primero) → recientes → A–Z')
      ),
      els.selbar
    );
    els.rows = h('div');
    els.body.replaceChildren(filters, els.rows);
    renderRows();
  }

  function renderRows() {
    if (!els.rows) return;
    const list = visible();
    els.visible = list;
    const allSel = list.length > 0 && list.every((u) => S.selected.has(u.pk));
    const sugs = list.filter(isSuggested);
    const an = S.analyzing;
    els.selInfo = h('span', { class: 'grow' }, an ? `Analizando… ${an.done}/${an.total}` : `${fmtNum(list.length)} ${list.length === 1 ? 'cuenta' : 'cuentas'} en la vista`);
    els.selbar.replaceChildren(
      els.selInfo,
      h('button', { class: 'btn sm ghost', title: 'Consulta el perfil de las cuentas de la vista (hasta ' + C.analyzeMax + ' por vez) para afinar las sugerencias y detectar fantasmas',
        disabled: (!an && (!list.length || running())), onclick: analyzeView }, an ? 'Cancelar análisis' : 'Analizar vista'),
      h('button', { class: 'btn sm ghost', title: 'Marca las cuentas que parecen personas comunes (privadas, pocos seguidores, fantasmas…). Tú decides antes de confirmar.',
        disabled: !sugs.length || running(), onclick: () => { sugs.forEach((u) => S.selected.add(u.pk)); renderRows(); renderFoot(); toast(`Seleccionadas ${sugs.length} sugeridas. Revísalas antes de confirmar.`); } }, `Sugeridas (${sugs.length})`),
      h('button', { class: 'btn sm ghost', disabled: !list.length || running(), onclick: () => { list.forEach((u) => (allSel ? S.selected.delete(u.pk) : S.selected.add(u.pk))); renderRows(); renderFoot(); } }, allSel ? 'Quitar de la vista' : 'Seleccionar la vista'),
      h('button', { class: 'btn sm ghost', disabled: !S.selected.size || running(), onclick: () => { S.selected.clear(); renderRows(); renderFoot(); } }, 'Ninguna')
    );
    if (!list.length) {
      const nothing = candidates().length === 0;
      els.rows.replaceChildren(
        h('div', { class: 'empty' },
          h('b', null, nothing ? '¡Todo limpio!' : 'Nada con estos filtros'),
          nothing ? 'Todas las cuentas que sigues te siguen (o están protegidas).' : 'Prueba a quitar filtros o cambiar la búsqueda.')
      );
      return;
    }
    const frag = document.createDocumentFragment();
    for (const u of list) frag.append(rowEl(u));
    els.rows.replaceChildren(frag);
  }

  function avatar(u) {
    const wrap = h('div', { class: 'av', 'aria-hidden': 'true' }, (u.username[0] || '?').toUpperCase());
    if (u.pic) {
      const img = h('img', { src: u.pic, loading: 'lazy', alt: '', decoding: 'async' });
      img.addEventListener('error', () => img.remove());
      wrap.append(img);
    }
    return wrap;
  }

  function infoLine(info) {
    if (!info) return null;
    if (info.loading) return h('div', { class: 'inf' }, 'Consultando…');
    if (info.error) return h('div', { class: 'inf' }, info.error);
    const parts = [`${fmtCompact(info.followers)} seguidores`, `${fmtCompact(info.following)} seguidos`];
    if (info.category) parts.push(info.category);
    let cls = 'inf';
    if (info.follows_viewer) {
      parts.push('¡Ahora te sigue!');
      cls += ' good';
    } else if (info.followers != null && info.followers >= C.publicFigureFollowers) {
      parts.push('posible figura pública');
      cls += ' pub';
    }
    return h('div', { class: cls }, parts.join(' · '));
  }

  function rowEl(u) {
    const checked = S.selected.has(u.pk);
    const cb = h('input', { type: 'checkbox', class: 'cb', checked, disabled: running(), 'aria-label': `Seleccionar @${u.username}` });
    const infoSlot = h('div', null, infoLine(S.info[u.pk]));
    const row = h('div', { class: 'row' + (checked ? ' sel' : ''), 'data-pk': u.pk },
      cb,
      avatar(u),
      h('div', { class: 'who' },
        h('div', { class: 'l1' },
          h('a', { class: 'uname', href: profileUrl(u.username), target: '_blank', rel: 'noopener' }, '@' + u.username),
          u.is_verified ? verifiedBadge() : null,
          u.is_private ? h('span', { class: 'pill' }, 'Privada') : null,
          isLost(u) ? h('span', { class: 'pill lost', title: 'Te seguía en un escaneo anterior y ya no' }, 'Te dejó de seguir') : null,
          isGhost(u) ? h('span', { class: 'pill ghost', title: 'Sin publicaciones y sin foto o casi sin seguidores' }, 'Fantasma')
            : isSuggested(u) ? h('span', { class: 'pill sug', title: 'Parece una persona común' }, 'Sugerida') : null
        ),
        h('div', { class: 'fname' }, raw(u.full_name || ' ')),
        infoSlot
      ),
      h('div', { class: 'acts' },
        h('button', { class: 'btn sm ghost', title: 'Ver cuántos seguidores tiene (1 consulta)', disabled: !!S.info[u.pk] && !S.info[u.pk].error, onclick: (e) => loadInfo(u, infoSlot, e.currentTarget) }, 'Info'),
        h('button', { class: 'btn sm', title: 'Proteger: nunca aparecerá para dejar de seguir', onclick: () => protect(u) }, 'Proteger')
      )
    );
    cb.addEventListener('change', () => {
      if (cb.checked) S.selected.add(u.pk);
      else S.selected.delete(u.pk);
      row.classList.toggle('sel', cb.checked);
      renderFoot();
    });
    row.addEventListener('click', (e) => {
      if (running()) return;
      const path = e.composedPath();
      if (path.some((n) => n.tagName === 'A' || n.tagName === 'BUTTON' || n.tagName === 'INPUT')) return;
      cb.checked = !cb.checked;
      cb.dispatchEvent(new Event('change'));
    });
    return row;
  }

  async function loadInfo(u, slot, btn) {
    btn.disabled = true;
    S.info[u.pk] = { loading: true };
    slot.replaceChildren(infoLine(S.info[u.pk]));
    const wait = lastInfoAt + C.infoMinGap - Date.now();
    lastInfoAt = Math.max(Date.now(), lastInfoAt + C.infoMinGap);
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    try {
      const info = await api.profileInfo(u.username);
      info.at = Date.now();
      S.info[u.pk] = info;
      persistInfo();
      if (autoProtectIfFamous(u)) {
        toast(`@${u.username} tiene ${fmtCompact(info.followers)} seguidores: se protegió automáticamente.`, 5000);
        refreshCounts();
        renderRows();
        renderFoot();
        return;
      }
    } catch (e) {
      S.info[u.pk] = { error: e.message };
      btn.disabled = false;
      if (e.code === 'rate_limit' || e.code === 'blocked') {
        IGC.guard.setCooldown(S.uid, e.code);
        renderBanners();
      }
      if (e.fatal) toast(e.message, 7000);
    }
    slot.replaceChildren(infoLine(S.info[u.pk]));
  }

  function addProtected(u) {
    S.whitelist[u.pk] = { username: u.username, full_name: u.full_name, pic: u.pic, is_verified: u.is_verified, at: Date.now() };
    S.selected.delete(u.pk);
    saveWhitelist();
  }

  function protect(u) {
    addProtected(u);
    toast(`@${u.username} protegida. No volverá a aparecer.`);
    refreshCounts();
    renderRows();
    renderFoot();
  }

  /** Auto-protección: cuentas con más de N seguidores (solo si ya consultamos su Info). */
  function autoProtectIfFamous(u) {
    const t = parseInt(S.settings.autoProtect, 10) || 0;
    const i = infoOk(u.pk);
    if (!t || !i || i.followers == null || i.followers < t || S.whitelist[u.pk]) return false;
    addProtected(u);
    return true;
  }

  /** Consulta el perfil de las cuentas de la vista, de una en una y con pausas. */
  async function analyzeView() {
    if (S.analyzing) {
      S.analyzing.ctl.stopped = true;
      return;
    }
    if (running() || S.scanning) return;
    const cd = IGC.guard.cooldown(S.uid);
    if (cd) {
      toast(`Instagram te frenó hace poco: mejor no consultar perfiles hasta ${IGC.guard.fmtWhen(cd.until)}.`, 8000);
      return;
    }
    const view = els.visible && els.visible.length ? els.visible : visible();
    const targets = view.filter((u) => !infoOk(u.pk)).slice(0, C.analyzeMax);
    if (!targets.length) {
      toast('Todas las cuentas de la vista ya están analizadas.');
      return;
    }
    const ctl = { stopped: false };
    S.analyzing = { done: 0, total: targets.length, ctl };
    renderRows();
    let protectedN = 0;
    let err = null;
    for (const u of targets) {
      if (ctl.stopped) break;
      await IGC.util.sleep(C.infoMinGap + Math.random() * 1500, ctl);
      if (ctl.stopped) break;
      lastInfoAt = Date.now();
      try {
        const info = await api.profileInfo(u.username);
        info.at = Date.now();
        S.info[u.pk] = info;
        if (autoProtectIfFamous(u)) protectedN++;
      } catch (e) {
        if (e.fatal) {
          err = e;
          if (e.code === 'rate_limit' || e.code === 'blocked') IGC.guard.setCooldown(S.uid, e.code);
          break;
        }
        S.info[u.pk] = { error: e.message };
      }
      S.analyzing.done++;
      if (els.selInfo && els.selInfo.isConnected) els.selInfo.textContent = T(`Analizando… ${S.analyzing.done}/${S.analyzing.total}`);
    }
    const done = S.analyzing.done;
    S.analyzing = null;
    persistInfo();
    if (protectedN) saveWhitelist();
    refreshCounts();
    renderBanners();
    if (S.tab === 'list') renderRows();
    renderFoot();
    if (err) toast(err.message, 9000);
    else toast(`Analizadas ${done} cuentas.${protectedN ? ` ${protectedN} protegidas automáticamente por tener muchos seguidores.` : ''}`, 5000);
  }

  /** Aplica la auto-protección a lo que ya se consultó antes (al cambiar el umbral). */
  function applyAutoProtectCached() {
    let n = 0;
    for (const u of candidates()) if (autoProtectIfFamous(u)) n++;
    if (n) {
      saveWhitelist();
      refreshCounts();
    }
    return n;
  }

  function refreshCounts() {
    renderStats();
    renderTabs();
  }

  // ---------- pestaña: Protegidas ----------
  function renderProtectedTab() {
    const entries = Object.entries(S.whitelist).sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
    const fileIn = h('input', { type: 'file', accept: 'application/json,.json', style: 'display:none' });
    fileIn.addEventListener('change', async () => {
      const file = fileIn.files && fileIn.files[0];
      if (!file) return;
      try {
        const data = JSON.parse(await file.text());
        let n = 0;
        for (const [pk, v] of Object.entries(data && typeof data === 'object' ? data : {})) {
          if (/^\d+$/.test(pk) && v && typeof v.username === 'string') {
            S.whitelist[pk] = { username: v.username, full_name: String(v.full_name || ''), at: Date.now() };
            n++;
          }
        }
        saveWhitelist();
        toast(`Importadas ${n} cuentas protegidas.`);
        refreshCounts();
        renderBody();
      } catch (e) {
        toast('Ese archivo no es una lista válida.');
      }
    });
    const head = h('div', { class: 'sec' },
      h('p', null, 'Estas cuentas nunca aparecen en la lista para dejar de seguir, aunque no te sigan. Ideal para famosos, marcas o amigos.'),
      h('div', { class: 'frow' },
        h('button', { class: 'btn sm', disabled: !entries.length, onclick: () => download(`ig-cleaner-protegidas-${S.uid}.json`, JSON.stringify(S.whitelist, null, 1), 'application/json') }, 'Exportar'),
        h('button', { class: 'btn sm', onclick: () => fileIn.click() }, 'Importar'),
        fileIn
      )
    );
    if (!entries.length) {
      els.body.replaceChildren(head, h('div', { class: 'empty' }, h('b', null, 'Ninguna cuenta protegida'), 'Usa “Proteger” en la lista para añadirlas.'));
      return;
    }
    els.body.replaceChildren(
      head,
      ...entries.map(([pk, v]) =>
        h('div', { class: 'row', style: 'cursor:default' },
          avatar({ username: v.username, pic: v.pic }),
          h('div', { class: 'who' },
            h('div', { class: 'l1' }, h('a', { class: 'uname', href: profileUrl(v.username), target: '_blank', rel: 'noopener' }, '@' + v.username), v.is_verified ? verifiedBadge() : null),
            h('div', { class: 'fname' }, raw(v.full_name || ' '))
          ),
          h('button', { class: 'btn sm', onclick: () => { delete S.whitelist[pk]; saveWhitelist(); refreshCounts(); renderBody(); } }, 'Quitar')
        )
      )
    );
  }

  // ---------- pestaña: Historial ----------
  function renderHistoryTab() {
    const shown = S.history.slice(0, 1000);
    const sel = S.history.filter((v) => S.histSel.has(v.pk));
    const allSel = shown.length > 0 && shown.every((v) => S.histSel.has(v.pk));
    const head = h('div', { class: 'sec' },
      h('p', null, 'Cuentas que dejaste de seguir con esta herramienta. Si te arrepientes, márcalas y pulsa “Volver a seguir”: se vuelven a seguir con las mismas pausas y límites, y quedan protegidas para que no reaparezcan en la lista.'),
      h('div', { class: 'frow' },
        h('button', { class: 'btn sm pri', disabled: !sel.length || running(), onclick: () => refollow(sel) }, sel.length ? `Volver a seguir (${sel.length})` : 'Volver a seguir'),
        h('button', { class: 'btn sm', disabled: !shown.length || running(), onclick: () => { shown.forEach((v) => (allSel ? S.histSel.delete(v.pk) : S.histSel.add(v.pk))); rerenderHistory(); } }, allSel ? 'Quitar marcas' : 'Marcar todas'),
        h('button', { class: 'btn sm', disabled: !S.history.length, onclick: () => download(`ig-cleaner-historial-${S.uid}.csv`, toCSV(S.history), 'text/csv;charset=utf-8') }, 'Exportar CSV'),
        h('button', { class: 'btn sm ghost', disabled: !S.history.length, onclick: async () => {
          if (await confirmDlg('¿Borrar el historial?', [h('p', null, 'Solo se borra este registro local. No cambia nada en Instagram.')], 'Borrar historial', 'danger')) {
            S.history = []; store.set(S.uid, 'history', []); refreshCounts(); renderBody();
          }
        } }, 'Borrar historial')
      )
    );
    if (!S.history.length) {
      els.body.replaceChildren(head, h('div', { class: 'empty' }, h('b', null, 'Sin historial todavía')));
      return;
    }
    els.body.replaceChildren(
      head,
      ...shown.map((v) => {
        const cb = h('input', { type: 'checkbox', class: 'cb', checked: S.histSel.has(v.pk), disabled: running(), 'aria-label': `Marcar @${v.username}` });
        cb.addEventListener('change', () => {
          if (cb.checked) S.histSel.add(v.pk);
          else S.histSel.delete(v.pk);
          rerenderHistory();
        });
        return h('div', { class: 'row' + (S.histSel.has(v.pk) ? ' sel' : ''), style: 'cursor:default' },
          cb,
          avatar({ username: v.username, pic: v.pic }),
          h('div', { class: 'who' },
            h('div', { class: 'l1' }, h('a', { class: 'uname', href: profileUrl(v.username), target: '_blank', rel: 'noopener' }, '@' + v.username)),
            h('div', { class: 'fname' }, raw(v.full_name || ' ')),
            h('div', { class: 'hist-date' }, fmtDate(v.at))
          ),
          h('button', { class: 'btn sm', disabled: running(), title: 'Volver a seguir a esta cuenta', onclick: () => refollow([v]) }, 'Volver a seguir')
        );
      })
    );
  }

  function rerenderHistory() {
    if (!els.body || S.tab !== 'history') return;
    const st = els.body.scrollTop;
    renderHistoryTab();
    els.body.scrollTop = st;
  }

  // ---------- pestaña: Cambios (quién te dejó de seguir / te empezó a seguir) ----------
  function renderChangesTab() {
    const stillMine = new Set(S.scan ? S.scan.nonFollowers.map((u) => u.pk) : []);
    const head = h('div', { class: 'sec' },
      h('p', null, 'Cada escaneo se compara con el anterior. Quien aparece como “te dejó de seguir” pudo dejar de seguirte, bloquearte o desactivar su cuenta: no hay forma de distinguirlo.'),
      h('div', { class: 'frow' },
        h('button', { class: 'btn sm ghost', disabled: !S.changes.length, onclick: async () => {
          if (await confirmDlg('¿Borrar la lista de cambios?', [h('p', null, 'Solo se borra este registro local. El próximo escaneo vuelve a compararse con el anterior.')], 'Borrar', 'danger')) {
            S.changes = []; store.set(S.uid, 'changes', []); refreshCounts(); renderBody();
          }
        } }, 'Borrar lista')
      )
    );
    if (!S.changes.length) {
      els.body.replaceChildren(head, h('div', { class: 'empty' },
        h('b', null, 'Sin cambios registrados'),
        'Escanea ahora y otra vez más adelante: aquí verás quién te dejó de seguir y quién te empezó a seguir entre escaneos.'));
      return;
    }
    els.body.replaceChildren(
      head,
      ...S.changes.slice(0, 500).map((c) =>
        h('div', { class: 'row', style: 'cursor:default' },
          avatar({ username: c.username, pic: c.pic }),
          h('div', { class: 'who' },
            h('div', { class: 'l1' },
              h('a', { class: 'uname', href: profileUrl(c.username), target: '_blank', rel: 'noopener' }, '@' + c.username),
              c.type === 'lost' ? h('span', { class: 'pill lost' }, 'Te dejó de seguir') : h('span', { class: 'pill gain' }, 'Te empezó a seguir'),
              c.type === 'lost' && stillMine.has(c.pk) ? h('span', { class: 'pill' }, 'Aún la sigues') : null
            ),
            h('div', { class: 'fname' }, raw(c.full_name || ' '))
          ),
          h('span', { class: 'hist-date' }, fmtDate(c.at))
        )
      )
    );
  }

  /** Compara los seguidores actuales con el escaneo anterior y guarda los cambios. */
  function recordChanges(followers) {
    const prev = store.get(S.uid, 'snap', null);
    const out = { lost: 0, gained: 0, skipped: false, first: !prev };
    if (prev && Array.isArray(prev.f)) {
      const now = new Map(followers.map((u) => [u.pk, u]));
      const before = new Map(prev.f.map((x) => [x[0], x]));
      const lost = prev.f.filter((x) => !now.has(x[0]));
      const gained = followers.filter((u) => !before.has(u.pk));
      // Un escaneo incompleto parecería una "pérdida masiva": mejor no registrar nada que inventar cambios.
      if (prev.f.length >= 20 && lost.length > prev.f.length * 0.25) {
        out.skipped = true;
      } else if (lost.length || gained.length) {
        const at = Date.now();
        const entries = [
          ...lost.map((x) => ({ type: 'lost', pk: x[0], username: x[1], full_name: x[2] || '', pic: '', at })),
          ...gained.map((u) => ({ type: 'gained', pk: u.pk, username: u.username, full_name: u.full_name, pic: u.pic, at })),
        ];
        S.changes = entries.concat(S.changes).slice(0, 1000);
        store.set(S.uid, 'changes', S.changes);
        out.lost = lost.length;
        out.gained = gained.length;
      }
    }
    store.set(S.uid, 'snap', { at: Date.now(), f: followers.map((u) => [u.pk, u.username, u.full_name]) });
    return out;
  }

  // ---------- pestaña: Ajustes ----------
  function renderSettingsTab() {
    const opts = Object.entries(C.presets).map(([key, p]) => {
      const on = S.settings.preset === key;
      const desc = `Una cada ${Math.round(p.delay[0] / 1000)}–${Math.round(p.delay[1] / 1000)} s · descanso de ${Math.round(p.pauseMs[0] / 60000)}–${Math.round(p.pauseMs[1] / 60000)} min cada ${p.pauseEvery} · máx. ${p.cap} por sesión`;
      return h('label', { class: 'opt' + (on ? ' on' : '') },
        h('input', { type: 'radio', name: 'preset', checked: on, disabled: running(), onchange: () => { S.settings.preset = key; saveSettings(); renderBody(); } }),
        h('div', null, h('b', null, p.label), h('span', null, p.hint), h('br'), h('span', null, desc))
      );
    });
    // Velocidad personalizada
    const cOn = S.settings.preset === 'custom';
    const cv = Object.assign({}, CUSTOM_DEFAULT, S.settings.custom || {});
    const num = (k, w) => {
      const i = h('input', { type: 'number', min: '0', style: `width:${w || 64}px`, value: String(cv[k]), disabled: running() });
      i.addEventListener('change', () => {
        S.settings.custom = Object.assign({}, cv, S.settings.custom || {}, { [k]: Math.max(0, parseFloat(i.value) || 0) });
        S.settings.preset = 'custom';
        saveSettings();
        renderBody();
      });
      return i;
    };
    opts.push(
      h('label', { class: 'opt' + (cOn ? ' on' : '') },
        h('input', { type: 'radio', name: 'preset', checked: cOn, disabled: running(), onchange: () => { S.settings.preset = 'custom'; saveSettings(); renderBody(); } }),
        h('div', null,
          h('b', null, 'Personalizada'),
          h('span', null, 'Tú decides. Más rápido = más riesgo de bloqueo temporal.'),
          h('div', { class: 'field', style: 'margin-top:8px;flex-wrap:wrap' },
            'Una cada', num('minS', 52), 'a', num('maxS', 52), 's · descanso de', num('pauseMin', 52), 'min cada', num('pauseEvery', 52))
        )
      )
    );
    const capBase = S.settings.preset === 'custom' ? customPreset().cap : C.presets[S.settings.preset].cap;
    const capIn = h('input', { type: 'number', min: '1', max: '1000', placeholder: String(capBase), value: S.settings.cap ? String(S.settings.cap) : '' });
    capIn.addEventListener('change', () => {
      const v = parseInt(capIn.value, 10);
      S.settings.cap = v > 0 ? Math.min(v, 1000) : null;
      saveSettings();
      toast(S.settings.cap ? `Límite por sesión: ${S.settings.cap}` : 'Se usa el límite de la velocidad elegida.');
    });

    // Límite diario (se recuerda aunque recargues) y enfriamiento tras un aviso
    const dcIn = h('input', { type: 'number', min: '1', max: String(C.dailyCapMax), placeholder: String(C.dailyCap), value: S.settings.dailyCap ? String(S.settings.dailyCap) : '' });
    dcIn.addEventListener('change', () => {
      const v = parseInt(dcIn.value, 10);
      S.settings.dailyCap = v > 0 ? Math.min(v, C.dailyCapMax) : null;
      saveSettings();
      toast(`Límite diario: ${dailyCapNow()} acciones cada 24 h.`);
      renderBody();
    });
    const cdNow = IGC.guard.cooldown(S.uid);
    const usedNow = IGC.guard.used(S.uid);
    // Auto-protección por seguidores
    const apIn = h('input', { type: 'number', min: '0', step: '1000', placeholder: 'Desactivado', value: S.settings.autoProtect ? String(S.settings.autoProtect) : '' });
    apIn.addEventListener('change', () => {
      const v = parseInt(apIn.value, 10);
      S.settings.autoProtect = v > 0 ? v : 0;
      saveSettings();
      const n = S.settings.autoProtect ? applyAutoProtectCached() : 0;
      toast(S.settings.autoProtect ? `Se protegerán las cuentas con ${fmtNum(S.settings.autoProtect)}+ seguidores.${n ? ` ${n} protegidas ahora.` : ''}` : 'Auto-protección desactivada.');
      renderBody();
    });

    const pref = IGC.i18n.pref();
    const langChip = (id, label) => h('button', { class: 'chip' + (pref === id ? ' on' : ''), onclick: () => {
      IGC.i18n.setPref(id);
      initFmt();
      renderFab();
      render();
    } }, label);

    els.body.replaceChildren(
      h('div', { class: 'sec' },
        h('h4', null, 'Idioma / Language'),
        h('div', { class: 'frow' }, langChip('auto', 'Auto'), langChip('es', 'Español'), langChip('en', 'English'))
      ),
      h('div', { class: 'sec' }, h('h4', null, 'Velocidad'), h('p', null, 'Instagram frena a quien deja de seguir muy rápido. Más lento = más seguro.'), ...opts),
      h('div', { class: 'sec' },
        h('h4', null, 'Límite por sesión'),
        h('div', { class: 'field' }, capIn, h('span', { class: 'note' }, 'Vacío = el de la velocidad elegida.'))
      ),
      h('div', { class: 'sec' },
        h('h4', null, 'Límite diario'),
        h('p', null, `Hoy llevas ${usedNow} de ${dailyCapNow()} acciones en las últimas 24 h (cuenta cada “dejar de seguir” y cada “volver a seguir”). Se recuerda aunque cierres o recargues Instagram.`),
        h('div', { class: 'field' }, dcIn, h('span', { class: 'note' }, `Vacío = ${C.dailyCap}. Máximo ${C.dailyCapMax}.`)),
        cdNow
          ? h('div', { class: 'banner err', style: 'margin:10px 0 0' },
              h('div', { class: 'grow' }, IGC.guard.cooldownMessage(cdNow)),
              h('button', { class: 'btn sm', onclick: async () => {
                if (await confirmDlg('¿Quitar el enfriamiento?', [h('p', null, 'Instagram te frenó hace poco. Seguir antes de que pase el tiempo aumenta el riesgo de un bloqueo más largo. Solo hazlo si estás seguro.')], 'Quitar enfriamiento', 'danger')) {
                  IGC.guard.clearCooldown(S.uid); renderBanners(); renderBody();
                }
              } }, 'Quitar'))
          : h('p', { class: 'note', style: 'margin-top:8px' }, 'Si Instagram responde con un límite (429) o un bloqueo, las acciones se detienen y no se pueden reanudar hasta pasadas 12–24 h.')
      ),
      h('div', { class: 'sec' },
        h('h4', null, 'Proteger famosas automáticamente'),
        h('p', null, 'Las cuentas con más seguidores que este número se protegen solas cuando se consulta su perfil (con “Info” o “Analizar vista”). Puedes quitarlas de Protegidas cuando quieras.'),
        h('div', { class: 'field' }, apIn, h('span', { class: 'note' }, 'seguidores (p. ej. 50000)'))
      ),
      selfTestSection(),
      repairSection(),
      h('div', { class: 'sec' },
        h('h4', null, 'Privacidad'),
        h('p', null, 'Funciona dentro de esta pestaña con tu sesión ya abierta. No pide contraseña, no usa servidores externos y todo se guarda solo en este navegador.')
      ),
      h('div', { class: 'sec' },
        h('h4', null, 'Datos'),
        h('button', { class: 'btn sm', disabled: running(), onclick: async () => {
          if (await confirmDlg('¿Borrar todos los datos de esta cuenta?', [h('p', null, 'Se borran el escaneo, las cuentas protegidas, el historial, la cola y los ajustes guardados en este navegador. No cambia nada en Instagram.')], 'Borrar todo', 'danger')) {
            // El contador diario y el enfriamiento son protecciones de seguridad: se conservan.
            const keepDaily = store.get(S.uid, 'daily', []);
            const keepCd = store.get(S.uid, 'cooldown', null);
            store.clearAll(S.uid);
            store.set(S.uid, 'daily', keepDaily);
            if (keepCd) store.set(S.uid, 'cooldown', keepCd);
            Object.assign(S, { scan: null, whitelist: {}, history: [], queue: null, info: {}, runner: null, runLog: [] });
            S.selected.clear();
            S.settings = { preset: C.defaultPreset, cap: null, hideVerified: true, dailyCap: null, autoProtect: 0 };
            S.changes = [];
            S.histSel.clear();
            S.tab = 'list';
            render();
          }
        } }, 'Borrar datos guardados')
      ),
      h('div', { class: 'sec' },
        h('h4', null, 'Acerca de'),
        h('div', { class: 'brand' },
          h('a', { href: SITE, target: '_blank', rel: 'noopener', title: 'Abrir devleck.com' }, brandImg('devleck', 'dv', 'dv')),
          h('div', null,
            h('div', { class: 'bl' }, 'Desarrollada por ', h('a', { href: SITE, target: '_blank', rel: 'noopener' }, 'Devleck')),
            h('a', { class: 'url', href: SITE, target: '_blank', rel: 'noopener' }, 'www.devleck.com'),
            h('div', { class: 'note' }, `Versión ${IGC.version || ''}`)
          )
        ),
        h('p', { class: 'note', style: 'margin-top:10px' }, 'Hecha para dejar de seguir sin prisas y bajo tu control.')
      )
    );
  }

  // ---------- diagnóstico (sin datos sensibles) ----------
  function maskBody(s) {
    if (s == null) return '(sin cuerpo)';
    return s
      .split('&')
      .map((kv) => {
        const i = kv.indexOf('=');
        const k = i < 0 ? kv : kv.slice(0, i);
        let v = i < 0 ? '' : kv.slice(i + 1);
        try { v = decodeURIComponent(v.replace(/\+/g, ' ')); } catch (e) {}
        if (/(dtsg|lsd|token|jazoest|csrf|claim|sig|session|cookie|password)/i.test(k)) v = '[oculto]';
        v = v.replace(/\d{5,}/g, '#').slice(0, 160);
        return `${k}=${v}`;
      })
      .join('&');
  }
  const maskPath = (p) => String(p || '').replace(/\d{5,}/g, '#');
  const maskResp = (p) => String(p || '').replace(/\d{5,}/g, '#').replace(/"(username|full_name|profile_pic_url)":"[^"]*"/g, '"$1":"…"').slice(0, 240);

  function buildDiagnostic() {
    const t = api.getTemplate();
    const L = [];
    L.push('IG Cleaner — diagnóstico', `Versión: ${IGC.version || '?'}  ·  ${new Date().toISOString()}`, '');
    L.push('Plantilla aprendida: ' + (t ? '' : 'ninguna'));
    if (t) L.push(`  ruta:   ${maskPath(t.path)}`, `  cuerpo: ${maskBody(t.body)}`, `  cabeceras: ${Object.keys(t.headers || {}).join(', ')}`);
    const lu = IGC.lastUnfollow;
    L.push('', 'Último "dejar de seguir" hecho por la extensión: ' + (lu ? '' : 'ninguno'));
    if (lu) L.push(`  vía:    ${lu.via}`, `  ruta:   ${maskPath(lu.path)}`, `  cuerpo: ${maskBody(lu.body)}`, `  respuesta: ${maskResp(lu.resp)}`);
    L.push('', 'Últimas peticiones POST que hizo la página de Instagram:');
    const seen = (IGC.seen || []).slice(-12);
    if (!seen.length) L.push('  (ninguna)');
    for (const r of seen) {
      L.push(`  [${r.status == null ? '…' : r.status}] ${maskPath(r.path)}`, `      cuerpo: ${maskBody(r.body)}`, `      respuesta: ${maskResp(r.resp)}`);
    }
    return L.join('\n');
  }

  async function copyDiagnostic() {
    const text = buildDiagnostic();
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch (e) {
      try {
        const ta = h('textarea', { style: 'position:fixed;left:-9999px' });
        ta.value = text;
        document.body.append(ta);
        ta.select();
        ok = document.execCommand('copy');
        ta.remove();
      } catch (e2) {}
    }
    if (ok) toast('Diagnóstico copiado. Pégalo en el chat (no incluye cookies, tokens ni nombres).', 6000);
    else {
      download('ig-cleaner-diagnostico.txt', text, 'text/plain');
      toast('No pude copiar; se descargó un archivo ig-cleaner-diagnostico.txt', 6000);
    }
  }

  // ---------- autodiagnóstico (solo lectura) ----------
  const TEST_LABEL = {
    session: 'Sesión', lists: 'Lectura de listas', verify: 'Verificación de acciones', tokens: 'Credenciales de la página',
    learn_unfollow: 'Dejar de seguir', learn_follow: 'Volver a seguir', sniffer: 'Observador de la página', stop: 'Prueba',
  };

  function rerenderSettings() {
    if (!els.body || S.tab !== 'settings') return;
    const st = els.body.scrollTop;
    renderSettingsTab();
    els.body.scrollTop = st;
  }

  async function runSelfTest() {
    if (S.selfTest && S.selfTest.running) return;
    if (running() || S.scanning || S.analyzing) {
      toast('Espera a que termine lo que está en curso.');
      return;
    }
    S.selfTest = { running: true, results: null };
    rerenderSettings();
    const first = S.scan && S.scan.nonFollowers[0];
    let results;
    try {
      results = await api.selfTest(first ? { pk: first.pk, username: first.username } : null);
    } catch (e) {
      results = [{ id: 'lists', status: 'fail', detail: e.message, code: e.code }];
    }
    for (const r of results) if (r.code === 'rate_limit' || r.code === 'blocked') IGC.guard.setCooldown(S.uid, r.code);
    S.selfTest = { running: false, at: Date.now(), results };
    renderBanners();
    rerenderSettings();
  }

  function selfTestSection() {
    const st = S.selfTest;
    const icon = { ok: '✓', warn: '!', fail: '✗', skip: '–' };
    const res = st && st.results;
    let summary = null;
    if (res) {
      const fails = res.filter((r) => r.status === 'fail').length;
      const warns = res.filter((r) => r.status === 'warn').length;
      summary = fails
        ? h('div', { class: 'banner err', style: 'margin:8px 0' }, h('div', { class: 'grow' }, `${fails} ${fails === 1 ? 'problema' : 'problemas'}: las acciones podrían fallar. Revisa abajo y usa “Reparar” si hace falta.`))
        : warns
          ? h('div', { class: 'banner warn', style: 'margin:8px 0' }, h('div', { class: 'grow' }, 'Todo lo esencial funciona; hay avisos menores abajo.'))
          : h('div', { class: 'banner info', style: 'margin:8px 0' }, h('div', { class: 'grow' }, 'Todo funciona correctamente.'));
    }
    return h('div', { class: 'sec' },
      h('h4', null, 'Probar conexión'),
      h('p', null, 'Comprueba, sin cambiar nada en tu cuenta (solo 2–3 lecturas), que Instagram responde como espera la extensión. Úsalo si algo falla o antes de una tanda grande.'),
      h('div', { class: 'frow' },
        h('button', { class: 'btn sm pri', disabled: !!(st && st.running) || running(), onclick: runSelfTest }, st && st.running ? 'Probando…' : 'Probar ahora'),
        st && st.at ? h('span', { class: 'note' }, `Última prueba: ${fmtDate(st.at)}`) : null
      ),
      summary,
      res ? h('div', null, ...res.map((r) => h('div', { class: 'tst ' + r.status },
        h('span', { class: 'ti' }, icon[r.status] || '·'),
        h('div', null, h('b', null, TEST_LABEL[r.id] || r.id), h('span', { class: 'td' }, r.detail))))) : null
    );
  }

  // ---------- reparar "dejar de seguir" ----------
  function repairSection() {
    const t = api.getTemplate();
    const seen = (IGC.seen || []).slice(-10).reverse();
    const status = t
      ? h('div', { class: 'banner info', style: 'margin:0 0 8px' },
          h('div', { class: 'grow' }, 'Aprendido ✓  ', h('code', null, t.path.replace('IGC_TARGET_ID', '#').slice(0, 70))),
          h('button', { class: 'btn sm ghost', onclick: () => { api.forgetLearned(); renderBody(); } }, 'Olvidar'))
      : h('div', { class: 'banner warn', style: 'margin:0 0 8px' }, 'Aún no se ha aprendido. Se usan rutas conocidas (pueden estar desactualizadas).');
    return h('div', { class: 'sec' },
      h('h4', null, 'Reparar “Dejar de seguir”'),
      h('p', null, 'Si Instagram cambió algo y el proceso falla con un error “inesperado”, la extensión puede copiar cómo lo hace Instagram en tu navegador:'),
      status,
      h('ol', { style: 'margin:0 0 8px;padding-left:18px;color:var(--fg2);font-size:12.5px;display:grid;gap:2px' },
        h('li', null, 'Recarga esta página de Instagram (F5) si acabas de instalar o actualizar la extensión.'),
        h('li', null, 'Entra al perfil de una cuenta que sí quieras dejar de seguir y pulsa tú el botón “Siguiendo → Dejar de seguir” de Instagram.'),
        h('li', null, 'Vuelve aquí y pulsa “Detectar”.')
      ),
      h('div', { class: 'frow', style: 'margin-bottom:8px' },
        h('button', { class: 'btn sm pri', onclick: () => {
          const r = api.learnNow();
          toast(r ? 'Aprendido. Ya puedes reintentar.' : 'No vi ningún “dejar de seguir” hecho a mano en esta pestaña. Recarga con F5, hazlo de nuevo y vuelve a pulsar.', 6000);
          renderBody();
        } }, 'Detectar'),
        h('button', { class: 'btn sm', onclick: () => renderBody() }, 'Actualizar vista'),
        h('button', { class: 'btn sm', onclick: copyDiagnostic }, 'Copiar diagnóstico')
      ),
      followRepair(),
      h('p', { class: 'note' }, 'Últimas peticiones de Instagram vistas (solo ruta y estado):'),
      h('div', { class: 'log', style: 'max-height:130px' },
        ...(seen.length ? seen.map((r) => h('div', null, `${r.status == null ? '…' : r.status}  ${r.path.replace(/\d{5,}/g, '#').slice(0, 80)}`)) : [h('div', null, '(ninguna todavía)')]))
    );
  }

  // ---------- reparar "volver a seguir" ----------
  function followRepair() {
    const t = api.getFollowTemplate();
    return h('div', { style: 'margin-bottom:10px' },
      h('p', { class: 'note' }, '“Volver a seguir” (Historial) funciona igual. Si falla con un error “inesperado”: sigue tú a una cuenta a mano en Instagram y pulsa “Detectar seguir”.'),
      h('div', { class: 'frow' },
        h('span', { class: 'note' }, t ? 'Seguir: aprendido ✓' : 'Seguir: sin aprender (se prueban rutas conocidas)'),
        h('button', { class: 'btn sm', onclick: () => {
          const r = api.learnFollowNow();
          toast(r ? 'Aprendido cómo seguir. Ya puedes reintentar.' : 'No vi ningún “seguir” hecho a mano en esta pestaña. Recarga con F5, sigue a una cuenta tú mismo y vuelve a pulsar.', 6000);
          renderBody();
        } }, 'Detectar seguir'),
        t ? h('button', { class: 'btn sm ghost', onclick: () => { api.forgetFollow(); renderBody(); } }, 'Olvidar') : null
      )
    );
  }

  // ---------- pie: selección / ejecución ----------
  function renderFoot() {
    if (!els.foot) return;
    if (S.runner) return renderRun();
    if (S.tab !== 'list' || !S.scan) {
      els.foot.replaceChildren();
      return;
    }
    const sel = selectedItems();
    const n = sel.length;
    els.foot.replaceChildren(
      h('div', { class: 'ft' },
        h('div', { class: 'grow' }, h('b', null, fmtNum(n)), n === 1 ? ' seleccionada' : ' seleccionadas',
          h('div', { class: 'note' }, `Hoy: ${IGC.guard.used(S.uid)}/${dailyCapNow()} acciones (24 h)`)),
        h('button', { class: 'btn', disabled: !n, title: 'Descarga la selección en CSV', onclick: () => download(`ig-cleaner-seleccion-${S.uid}.csv`, toCSV(sel), 'text/csv;charset=utf-8') }, 'Exportar'),
        h('button', { class: 'btn pri', disabled: !n || S.scanning, onclick: confirmAndRun }, n ? `Dejar de seguir (${fmtNum(n)})` : 'Dejar de seguir')
      )
    );
  }

  function renderRun() {
    const r = S.runner;
    if (!r || !els.foot) return;
    const finished = r.state === 'finished';
    const processed = r.done + r.failed;
    const pct = r.total ? Math.round((processed / r.total) * 100) : 0;

    let now;
    if (finished) {
      const left = r.items.length;
      now = h('div', { class: 'now' },
        h('b', null, `Listo: ${r.done} ${r.done === 1 ? 'cuenta' : 'cuentas'}`),
        r.failed ? ` · ${r.failed} con error` : '',
        left ? (r.kind === 'follow' ? ` · ${left} sin procesar (siguen en el Historial)` : ` · ${left} pendientes guardadas`) : ''
      );
    } else if (r.ctl.paused) {
      now = h('div', { class: 'now' }, h('b', null, 'En pausa'), r.waitUntil ? ` · siguiente en ${fmtDur(r.waitUntil - (r.pausedAt || Date.now()))}` : '');
    } else if (r.current) {
      now = h('div', { class: 'now' }, r.kind === 'follow' ? 'Siguiendo de nuevo a ' : 'Dejando de seguir a ', h('b', null, '@' + r.current.username), '…');
    } else if (r.waitUntil) {
      now = h('div', { class: 'now' }, r.longPause ? 'Descanso de seguridad · ' : 'Siguiente en ', h('b', null, fmtDur(r.waitUntil - Date.now())));
    } else {
      now = h('div', { class: 'now' }, 'Preparando…');
    }

    const btns = finished
      ? [h('button', { class: 'btn pri', onclick: closeRun }, 'Cerrar')]
      : [
          r.ctl.paused
            ? h('button', { class: 'btn pri', onclick: () => r.resume() }, 'Reanudar')
            : h('button', { class: 'btn', onclick: () => r.pause() }, 'Pausar'),
          h('button', { class: 'btn ghost', onclick: () => r.stop() }, 'Detener'),
        ];

    els.foot.replaceChildren(
      h('div', { class: 'run' },
        h('div', { class: 'top' }, h('b', null, finished ? 'Proceso terminado' : r.kind === 'follow' ? 'Volviendo a seguir' : 'Dejando de seguir'), h('span', null, `${processed} / ${r.total}`)),
        h('div', { class: 'bar' }, h('i', { style: `width:${pct}%` })),
        now,
        r.reason && finished ? h('div', { class: 'banner ' + (r.items.length ? 'warn' : 'info'), style: 'margin:0' }, h('div', { class: 'grow' }, r.reason),
          /Ninguna ruta|inesperado|NO se aplicó|No pude comprobar/.test(r.reason) ? h('button', { class: 'btn sm pri', onclick: () => { closeRun(); S.tab = 'settings'; renderTabs(); renderBody(); renderFoot(); } }, 'Reparar') : null) : null,
        S.runLog.length ? h('div', { class: 'log' }, ...S.runLog.slice(-40).map((l) => h('div', { class: l.type }, l.msg))) : null,
        h('div', { class: 'btns' }, ...btns),
        !finished ? h('div', { class: 'note' }, 'Mantén esta pestaña abierta. Puedes seguir usando Instagram en otra pestaña.') : null
      )
    );
    const log = els.foot.querySelector('.log');
    if (log) log.scrollTop = log.scrollHeight;
    fab.classList.toggle('busy', !finished);
  }

  function closeRun() {
    S.runner = null;
    S.runLog = [];
    loadQueue();
    fab.classList.remove('busy');
    render();
  }

  // ======================================================================
  // Acciones
  // ======================================================================
  async function scan() {
    if (S.scanning || running()) return;
    if (S.analyzing) {
      toast('Espera a que termine el análisis de la vista (o cancélalo).');
      return;
    }
    S.scanning = true;
    S.scanError = null;
    S.scanCtl = { stopped: false };
    S.scanMsg = 'Leyendo a quién sigues…';
    render();
    try {
      const following = await api.listAll('following', S.uid, {
        ctl: S.scanCtl,
        onPage: (n) => { S.scanMsg = `Leyendo a quién sigues… ${fmtNum(n)}`; renderScanBar(); },
      });
      S.scanMsg = 'Leyendo tus seguidores…';
      renderScanBar();
      await IGC.util.sleep(IGC.util.between(C.scanDelay), S.scanCtl);
      const followers = await api.listAll('followers', S.uid, {
        ctl: S.scanCtl,
        onPage: (n) => { S.scanMsg = `Leyendo tus seguidores… ${fmtNum(n)}`; renderScanBar(); },
      });
      const fset = new Set(followers.map((u) => u.pk));
      const nonFollowers = following.filter((u) => !fset.has(u.pk));
      // Corrige el historial: si una cuenta figura como "dejada de seguir" pero sigue en tu lista, no se aplicó.
      const followingSet = new Set(following.map((u) => u.pk));
      const before = S.history.length;
      S.history = S.history.filter((h) => !followingSet.has(h.pk));
      const fixed = before - S.history.length;
      if (fixed) store.set(S.uid, 'history', S.history);
      S.scan = { at: Date.now(), followingCount: following.length, followersCount: followers.length, nonFollowers };
      if (!store.set(S.uid, 'scan', S.scan)) toast('No se pudo guardar el escaneo en el navegador; funciona igual mientras no recargues.');
      const ids = new Set(nonFollowers.map((u) => u.pk));
      for (const pk of [...S.selected]) if (!ids.has(pk)) S.selected.delete(pk);
      // Info consultada antes: se conserva (sirve para sugerencias), salvo lo que ya no aplica.
      const keepIds = new Set(nonFollowers.map((u) => u.pk));
      for (const pk of Object.keys(S.info)) {
        const v = S.info[pk];
        if (!keepIds.has(pk) || !v || v.loading || v.error) delete S.info[pk];
        else v.follows_viewer = false; // si siguen en "no me siguen", ahora mismo no te siguen
      }
      persistInfo();
      // Cambios respecto al escaneo anterior (a prueba de fallos: nunca debe romper el escaneo).
      let ch = { lost: 0, gained: 0, skipped: false, first: false };
      try {
        ch = recordChanges(followers);
      } catch (err) {
        console.warn('[IG Cleaner] no se pudieron registrar los cambios', err);
      }
      const chTxt = ch.skipped
        ? ' El número de seguidores cambió demasiado respecto al escaneo anterior: no registré cambios por si la lectura salió incompleta.'
        : ch.lost || ch.gained
          ? ` Cambios: ${ch.lost} te dejaron de seguir, ${ch.gained} nuevos seguidores (pestaña Cambios).`
          : '';
      toast(
        (fixed
          ? `Listo. Ojo: ${fixed} cuentas del historial NO se habían dejado de seguir en realidad; se quitaron del historial y vuelven a la lista.`
          : `Listo: ${fmtNum(candidates().length)} cuentas no te siguen.`) + chTxt,
        fixed || chTxt ? 9000 : 3500
      );
    } catch (e) {
      if (e.code === 'rate_limit' || e.code === 'blocked') IGC.guard.setCooldown(S.uid, e.code);
      S.scanError = e.code === 'aborted' ? null : e.message;
      if (e.code === 'aborted') toast('Escaneo cancelado.');
    } finally {
      S.scanning = false;
      S.scanCtl = null;
      render();
    }
  }

  async function confirmAndRun() {
    const items = selectedItems();
    if (!items.length) return;
    if (!guardOk()) return;
    const p = currentPreset();
    const n = items.length;
    const rem = IGC.guard.remaining(S.uid, p.dailyCap);
    const now = Math.min(n, p.cap, rem);
    const verified = items.filter((u) => u.is_verified).length;
    const ok = await confirmDlg(
      `¿Dejar de seguir a ${fmtNum(n)} ${n === 1 ? 'cuenta' : 'cuentas'}?`,
      [
        h('ul', null,
          h('li', null, `Velocidad: ${p.label.toLowerCase()} (una cada ${Math.round(p.delay[0] / 1000)}–${Math.round(p.delay[1] / 1000)} s).`),
          h('li', null, `Tiempo estimado: ~${fmtDur(estimate(now, p))}${n > now ? ` para las primeras ${now}` : ''}.`),
          n > now ? h('li', null, `Por seguridad se harán ${now} ahora (te quedan ${rem} de ${p.dailyCap} hoy; límite de sesión ${p.cap}); las otras ${n - now} quedan guardadas para después.`) : null,
          verified ? h('li', null, h('b', null, `${verified} ${verified === 1 ? 'es verificada' : 'son verificadas'}`), ' (posibles famosos).') : null,
          h('li', null, 'Se detiene sola si Instagram da cualquier aviso.')
        ),
        h('p', null, 'Instagram no avisa a esas personas. Puedes pausar o detener en cualquier momento.'),
      ],
      'Empezar',
      'pri',
      [h('button', { class: 'btn ghost', onclick: () => download(`ig-cleaner-seleccion-${S.uid}.csv`, toCSV(items), 'text/csv;charset=utf-8') }, 'Exportar lista antes')]
    );
    if (!ok) return;
    startRun(items, S.settings.preset);
  }

  function resumeQueue() {
    if (!S.queue || running()) return;
    if (!guardOk()) return;
    const items = S.queue.items;
    startRun(items, S.queue.presetKey);
  }

  // ---------- volver a seguir (deshacer) ----------
  async function refollow(items) {
    if (!items.length || running()) return;
    if (!guardOk()) return;
    const p = currentPreset();
    const n = items.length;
    const rem = IGC.guard.remaining(S.uid, p.dailyCap);
    const now = Math.min(n, p.cap, rem);
    const ok = await confirmDlg(
      `¿Volver a seguir a ${fmtNum(n)} ${n === 1 ? 'cuenta' : 'cuentas'}?`,
      [
        h('ul', null,
          h('li', null, `Velocidad: ${p.label.toLowerCase()} (una cada ${Math.round(p.delay[0] / 1000)}–${Math.round(p.delay[1] / 1000)} s). Tiempo estimado: ~${fmtDur(estimate(now, p))}.`),
          n > now ? h('li', null, `Por seguridad se harán ${now} ahora; las demás siguen en el Historial.`) : null,
          h('li', null, 'Quedarán protegidas: no volverán a aparecer en “No te siguen”.'),
          h('li', null, 'Si alguna es privada, se envía una solicitud de seguimiento.'),
          h('li', null, 'Se detiene sola si Instagram da cualquier aviso.')
        ),
      ],
      'Volver a seguir',
      'pri'
    );
    if (!ok) return;
    startFollowRun(items);
  }

  function startFollowRun(items) {
    const p = currentPreset();
    S.runLog = [];
    const r = new IGC.FollowRunner(S.uid, items, p, S.settings.preset, {
      onSuccess(u) {
        S.history = S.history.filter((x) => x.pk !== u.pk);
        store.set(S.uid, 'history', S.history);
        S.histSel.delete(u.pk);
        if (!S.whitelist[u.pk]) {
          S.whitelist[u.pk] = { username: u.username, full_name: u.full_name, pic: u.pic, is_verified: false, at: Date.now() };
          saveWhitelist();
        }
        if (S.scan) {
          S.scan.followingCount += 1;
          store.set(S.uid, 'scan', S.scan);
        }
        log('ok', `✓ @${u.username} (la sigues otra vez; protegida)`);
        refreshCounts();
        if (S.tab === 'history') rerenderHistory();
      },
      onFail(u, e) {
        log('warn', `✗ @${u.username}: ${e.message}`);
      },
      onLog: log,
      onUpdate() {
        renderRun();
      },
      onDone() {
        window.removeEventListener('beforeunload', beforeUnload);
        clearInterval(tickTimer);
        tickTimer = null;
        loadQueue();
        renderRun();
        renderScanBar();
        if (S.tab === 'history') rerenderHistory();
        if (!S.open) toast(`IG Cleaner terminó: ${r.done} cuentas seguidas otra vez.`, 6000);
      },
    });
    S.runner = r;
    window.addEventListener('beforeunload', beforeUnload);
    clearInterval(tickTimer);
    tickTimer = setInterval(() => S.runner && S.runner.state === 'running' && renderRun(), 1000);
    renderScanBar();
    renderBanners();
    if (S.tab === 'history') rerenderHistory();
    r.run();
  }

  function log(type, msg) {
    S.runLog.push({ type, msg });
    if (S.runLog.length > 300) S.runLog.splice(0, S.runLog.length - 300);
  }

  function beforeUnload(e) {
    e.preventDefault();
    e.returnValue = '';
  }

  function startRun(items, presetKey) {
    const p = currentPreset(presetKey);
    S.runLog = [];
    S.queue = null;
    const r = new IGC.Runner(S.uid, items, p, presetKey, {
      onSuccess(u) {
        S.history.unshift({ pk: u.pk, username: u.username, full_name: u.full_name, pic: u.pic, at: Date.now() });
        if (S.history.length > 5000) S.history.length = 5000;
        store.set(S.uid, 'history', S.history);
        if (S.scan) {
          S.scan.nonFollowers = S.scan.nonFollowers.filter((x) => x.pk !== u.pk);
          S.scan.followingCount = Math.max(0, S.scan.followingCount - 1);
          store.set(S.uid, 'scan', S.scan);
        }
        S.selected.delete(u.pk);
        log('ok', `✓ @${u.username}`);
        refreshCounts();
        if (S.tab === 'list') renderRows();
        else if (S.tab === 'history') renderBody();
      },
      onFail(u, e) {
        log('warn', `✗ @${u.username}: ${e.message}`);
      },
      onLog: log,
      onUpdate() {
        renderRun();
      },
      onDone() {
        window.removeEventListener('beforeunload', beforeUnload);
        clearInterval(tickTimer);
        tickTimer = null;
        loadQueue();
        renderRun();
        renderScanBar();
        if (S.tab === 'list') renderRows();
        if (!S.open) toast(`IG Cleaner terminó: ${r.done} cuentas.`, 6000);
      },
    });
    S.runner = r;
    window.addEventListener('beforeunload', beforeUnload);
    clearInterval(tickTimer);
    tickTimer = setInterval(() => S.runner && S.runner.state === 'running' && renderRun(), 1000);
    renderScanBar();
    renderBanners();
    if (S.tab === 'list') renderRows();
    r.run();
  }

  // ======================================================================
  // Diálogos y avisos
  // ======================================================================
  function confirmDlg(title, bodyNodes, okLabel, okClass, extraBtns) {
    return new Promise((resolve) => {
      const close = (v) => {
        layer.remove();
        resolve(v);
      };
      const okBtn = h('button', { class: 'btn ' + (okClass || 'pri'), onclick: () => close(true) }, okLabel || 'Aceptar');
      const layer = h('div', { class: 'modal', onclick: (e) => { if (e.target === layer) close(false); } },
        h('div', { class: 'dlg', role: 'alertdialog', 'aria-modal': 'true' },
          h('h3', null, title),
          ...bodyNodes,
          h('div', { class: 'btns' }, ...(extraBtns || []), h('button', { class: 'btn', onclick: () => close(false) }, 'Cancelar'), okBtn)
        )
      );
      layer.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          close(false);
        }
      });
      els.wrap.append(layer);
      okBtn.focus();
    });
  }

  let toastTimer = null;
  function toast(msg, ms) {
    const old = shadow.querySelector('.toast');
    if (old) old.remove();
    const t = h('div', { class: 'toast', role: 'status' }, msg);
    els.wrap.append(t);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.remove(), ms || 3500);
  }

  // IDs que conocemos, para reconocer a quién dejaste de seguir a mano.
  IGC.getKnownPks = () => {
    const s = new Set();
    if (S.scan) S.scan.nonFollowers.forEach((u) => s.add(u.pk));
    S.history.forEach((u) => s.add(u.pk));
    return s;
  };

  IGC.ui = { mount, toggle, state: S };
})();
