/*
 * Scripted scenes for README screenshots. Loaded by test.html only when ?demo=<scene> is present.
 *
 *   ?demo=list      scanned list, analyzed, a few accounts selected
 *   ?demo=confirm   same, with the confirmation dialog open
 *   ?demo=running   an unfollow run in progress (waiting for the next one)
 *   ?demo=changes   the Changes tab after a second scan
 *   ?demo=settings  Settings, scrolled to "Test connection" with the results
 *
 * Add &lang=en|es to pick the language and &theme=dark for the dark palette. Used by tools/shots.py.
 */
(function () {
  'use strict';
  const q = new URLSearchParams(location.search);
  const scene = q.get('demo');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  // Marks the scene as finished: a magenta 6x6 square in the page's top-left corner (outside the cropped panel).
  // tools/shots.py looks for it and retries the capture if it is missing.
  const ready = () => {
    document.title = 'ready';
    const m = document.createElement('div');
    m.style.cssText = 'position:fixed;left:0;top:0;width:6px;height:6px;background:#f0f;z-index:2147483647';
    document.body.append(m);
  };

  window.addEventListener('load', async () => {
   try {
    const IGC = window.__IGC__;
    const S = IGC.ui.state;
    const sr = document.getElementById('igc-host').shadowRoot;
    const $$ = (sel) => [...sr.querySelectorAll(sel)];
    const T = (s) => IGC.i18n.t(s);
    // Buttons are looked up by their Spanish text; a few that carry a number are matched by prefix in both languages.
    const ALIAS = { 'Sugeridas': 'Suggested', 'Dejar de seguir (': 'Unfollow (' };
    const btn = (es) => $$('button').find((b) => {
      const t = b.textContent.trim();
      return t.startsWith(T(es)) || t.startsWith(es) || (ALIAS[es] && t.startsWith(ALIAS[es]));
    });
    const tab = (es) => $$('.tab').find((t) => t.textContent.startsWith(T(es)));

    IGC.ui.toggle();
    if (q.get('theme') === 'dark') {
      // same palette as the extension's prefers-color-scheme: dark block
      sr.querySelector('.wrap').style.cssText = '--bg:#17181c;--bg2:#1f2026;--bg3:#2a2c33;--fg:#f1f2f4;--fg2:#a9aeb8;--fg3:#7d828c;--line:#2e3038;--sel:#2b1d26;--ok:#4cc38a;--warn:#f0a845;--err:#ff6b6b;--shadow:0 12px 40px rgba(0,0,0,.5)';
      document.body.style.cssText = 'background:#101114;color:#ddd';
    }
    await wait(200);
    btn('Escanear ahora').click();
    while (!(S.scan && !S.scanning)) await wait(100);

    if (scene === 'changes') {
      // lose three followers and gain two, then scan again
      const m = window.__mock;
      m.followers.splice(2, 3);
      const fresh = m.following.filter((u) => !m.followers.includes(u) && !u.is_verified).slice(0, 2);
      fresh.forEach((u) => m.followers.push(u));
      btn('Actualizar').click();
      await wait(300);
      while (S.scanning) await wait(100);
      tab('Cambios').click();
      ready();
      return;
    }

    if (scene === 'settings') {
      tab('Ajustes').click();
      await wait(150);
      btn('Probar ahora').click();
      while (!(S.selfTest && S.selfTest.results)) await wait(100);
      await wait(200);
      const sec = $$('.sec').find((s) => s.querySelector('h4') && s.querySelector('h4').textContent === T('Probar conexión'));
      const body = $$('.body')[0];
      body.scrollTop = sec.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop;
      ready();
      return;
    }

    // list / confirm / running: look at the list first
    document.documentElement.dataset.step = 'scanned';
    btn('Analizar vista').click();
    while (S.analyzing) await wait(100);
    await wait(200);
    document.documentElement.dataset.step = 'analyzed';
    $$('.body')[0].scrollTop = 0;

    // The list is sorted "suggested first", so the top rows are the natural picks.
    const rows = $$('.row .cb');
    const picks = scene === 'list' ? [0, 1, 3, 4] : Array.from({ length: scene === 'running' ? 12 : 5 }, (_, i) => i);
    picks.forEach((i) => rows[i] && rows[i].click());
    await wait(100);

    document.documentElement.dataset.step = 'selected:' + S.selected.size;
    if (scene === 'confirm' || scene === 'running') {
      btn('Dejar de seguir (').click();
      await wait(150);
      document.documentElement.dataset.step += '|dlg:' + $$('.dlg').length;
      setTimeout(() => { document.documentElement.dataset.later = 'dlg:' + $$('.dlg').length + ' sel:' + S.selected.size; }, 8000);
    }
    if (scene === 'running') {
      $$('.dlg button').find((b) => b.textContent.trim() === T('Empezar')).click();
      // first few go fast; then switch to real time so the "next in…" countdown is visible
      while (!(S.runner && S.runner.done >= 4)) await wait(50);
      IGC.config.timeScale = 1;
      await wait(400);
    }
    ready();
   } catch (e) {
    console.error('DEMO-ERROR ' + (e && e.stack || e));
   }
  });
})();
