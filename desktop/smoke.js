// Teste rápido do jogo já embaralhado: abre, cria carreira, passa por todas as telas e avança 12 semanas.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 820 } });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.join(__dirname, 'app', 'index.html'));
  await p.waitForTimeout(2500);
  const r = await p.evaluate(() => {
    const out = [];
    try {
      window.alert = () => {}; window.confirm = () => true;
      prefs100.pop = 'minimo'; introNew94(); start();
      const tabs = [...new Set(groupsNav96.flatMap(g => g[1]))];
      for (const t of tabs) { tab = t; render(); if (/Não foi possível desenhar/.test(document.getElementById('app').innerText)) out.push('tela com erro: ' + t); }
      for (let i = 0; i < 12; i++) { s.ap = 6; next(); }
      tab = 'Dashboard'; render();
      return { ok: out, week: s.week, tabs: tabs.length };
    } catch (e) { return { fail: String(e && e.stack || e) }; }
  });
  console.log(JSON.stringify(r));
  await b.close();
  if (r.fail || (r.ok && r.ok.length) || errs.length) { console.error('FALHOU', r, errs.slice(0, 10)); process.exit(1); }
  console.log('Teste rápido OK');
})();
