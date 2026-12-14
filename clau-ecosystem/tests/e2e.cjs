// Testes ponta a ponta: node tests/e2e.cjs dist/clau-ecosystem.html capturas
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
const file = 'file://' + path.resolve(process.argv[2] || 'dist/clau-ecosystem.html');
const shots = process.argv[3] || 'capturas'; fs.mkdirSync(shots, { recursive: true });
const results = []; const ok = (name, cond, info = '') => { results.push({ name, pass: !!cond, info: String(info) }); console.log((cond ? 'PASS ' : 'FAIL ') + name + (info ? ' · ' + info : '')); };
const VIEWS = ['ecosystem', 'connections', 'journey', 'business', 'focus', 'knowledge', 'evidence'];
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 1360, height: 900 }, acceptDownloads: true });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errs.push(m.text()); });
  await p.goto(file); await p.waitForTimeout(400);
  ok('três pilares + fundação na vista inicial', await p.locator('.pillar').count() === 3 && await p.locator('.found').count() === 1);
  ok('legenda existente vs futuro com 4 estados', await p.locator('[data-real]').count() === 4);
  ok('contador 0 validadas visível', (await p.textContent('.kpis')).includes('ofertas validadas com compra real'));
  await p.screenshot({ path: `${shots}/d-ecosystem.png`, fullPage: false });
  for (const v of VIEWS) { await p.click(`.tabs [data-view=${v}]`); await p.waitForTimeout(250); ok(`vista ${v} renderiza`, (await p.locator('#view').innerHTML()).length > 500, (await p.evaluate(() => location.hash))); await p.screenshot({ path: `${shots}/d-${v}.png`, fullPage: v !== 'knowledge' }); }
  // drill
  await p.click('.tabs [data-view=ecosystem]'); await p.click('.pillar >> nth=1 >> .open');
  ok('drill em Consulting mostra módulos', (await p.locator('.tile').count()) >= 10, await p.locator('.tile').count());
  await p.click('[data-tile="cons-operate"]'); ok('drill até componente (Operate)', (await p.textContent('.crumbs')).includes('Operate') && (await p.textContent('#view')).includes('Talent mapping'));
  await p.screenshot({ path: `${shots}/d-drill-operate.png` });
  await p.click('[data-tile="cons-op-talent"]'); ok('ficha abre em componente folha', await p.isVisible('#drawer'));
  const txt = await p.textContent('#dcontent');
  ok('ficha tem todos os campos', ['Propósito', 'Público', 'Oportunidades', 'Ofertas', 'Dependências', 'Maturidade', 'Hipótese de receita', 'Responsáveis', 'Próximos passos'].every(s => txt.includes(s)));
  // editar
  await p.click('[data-edit]'); await p.fill('#e-name', 'Talent mapping e recrutamento'); await p.fill('#e-next', 'Entrevistar 3 gestores'); await p.selectOption('#e-horizon', 'proximo');
  await p.fill('#e-depadd', 'Rede de especialistas e parceiros'); await p.dispatchEvent('#e-depadd', 'change');
  await p.click('#e-evadd'); await p.fill('#e-ev .evrow:last-child input >> nth=0', 'Teste de evidência');
  await p.click('#ef button[type=submit]'); await p.waitForTimeout(150);
  const n1 = await p.evaluate(() => __eco.M.nodes.find(n => n.id === 'cons-op-talent'));
  ok('edição grava nome, horizonte, passos, dependência e evidência', n1.name === 'Talent mapping e recrutamento' && n1.horizon === 'proximo' && n1.next[0] === 'Entrevistar 3 gestores' && n1.dependencies.includes('net-specialists') && n1.evidence.length === 1, JSON.stringify(n1).slice(0, 120));
  ok('estado «Edições locais» aparece', (await p.textContent('#status')).includes('Edições locais'));
  // reorganizar
  await p.selectOption('#mvp', 'cons-experience'); await p.waitForTimeout(100);
  ok('mover para outro pai', await p.evaluate(() => __eco.M.nodes.find(n => n.id === 'cons-op-talent').parent === 'cons-experience'));
  await p.click('[data-order="-1"]'); ok('reordenar irmãos', await p.evaluate(() => { const s = __eco.M.nodes.filter(n => n.parent === 'cons-experience').sort((a, b) => a.order - b.order); return s.findIndex(n => n.id === 'cons-op-talent') === s.length - 2; }));
  // ligar
  await p.click('#dcontent [data-newlink]'); await p.selectOption('#k-to', 'ed-hospitality'); await p.selectOption('#k-kind', 'alimenta'); await p.fill('#k-label', 'teste'); await p.click('#mbox button[type=submit]');
  ok('nova ligação criada', await p.evaluate(() => __eco.M.links.some(l => l.from === 'cons-op-talent' && l.to === 'ed-hospitality' && l.kind === 'alimenta')));
  await p.keyboard.press('Escape'); await p.waitForTimeout(100); ok('Esc fecha a ficha', !(await p.isVisible('#drawer')));
  // nova área
  await p.click('#newnode'); await p.fill('#n-name', 'Clau Academy'); await p.selectOption('#n-parent', ''); await p.selectOption('#n-type', 'pillar'); await p.click('#mbox button[type=submit]'); await p.waitForTimeout(150);
  ok('nova área/pilar criada com ID estável', await p.evaluate(() => __eco.M.nodes.some(n => n.id === 'p-clau-academy' && !n.parent)));
  await p.keyboard.press('Escape');
  // undo
  await p.click('#undo'); ok('desfazer remove a nova área', await p.evaluate(() => !__eco.M.nodes.some(n => n.id === 'p-clau-academy')));
  // prioridade
  await p.click('.tabs [data-view=focus]'); const before = await p.evaluate(() => __eco.M.nodes.find(n => n.id === 'cons-brand').priority);
  await p.click('.fc[data-drag="cons-brand"] [data-v="3"]'); ok('estrela muda prioridade', await p.evaluate(() => __eco.M.nodes.find(n => n.id === 'cons-brand').priority) === (before === 3 ? 0 : 3));
  await p.selectOption('[data-move="cons-brand"]', 'agora'); ok('mover de horizonte', await p.evaluate(() => __eco.M.nodes.find(n => n.id === 'cons-brand').horizon === 'agora'));
  await p.dragAndDrop('.fc[data-drag="cons-grow"]', '[data-col="proximo"]'); ok('arrastar entre colunas', await p.evaluate(() => __eco.M.nodes.find(n => n.id === 'cons-grow').horizon === 'proximo'));
  // conexões
  await p.click('.tabs [data-view=connections]'); await p.waitForTimeout(200);
  const nPaths = await p.locator('#graph path.lk').count(); ok('grafo desenha ligações', nPaths > 15, nPaths);
  await p.click('#graph .gn[data-g="plat-reports"]'); ok('selecionar área isola ligações', await p.locator('#graph path.lk.hi').count() > 0);
  await p.click('[data-kind="suporta"]'); ok('mostrar suporte da Intelligence', await p.locator('#graph path.lk').count() > nPaths);
  // conhecimento: alternar suporte
  await p.click('.tabs [data-view=knowledge]'); const k0 = await p.evaluate(() => __eco.M.links.filter(l => l.kind === 'suporta').length);
  await p.click('[data-sup="ag-live|ed-openings"]'); ok('matriz liga suporte', await p.evaluate(() => __eco.M.links.filter(l => l.kind === 'suporta').length) === k0 + 1);
  await p.click('[data-kcol="cons-validate"]'); ok('resumo de suporte por área', (await p.textContent('#view')).includes('Validate é suportada por'));
  // evidências: experimento
  await p.click('.tabs [data-view=evidence]'); await p.click('[data-newexp]'); await p.fill('#x-name', 'Teste novo'); await p.fill('#x-h', 'h'); await p.click('#mbox button[type=submit]');
  ok('novo experimento', await p.evaluate(() => __eco.M.experiments.some(x => x.name === 'Teste novo')));
  // jornada
  await p.click('.tabs [data-view=journey]'); await p.click('[data-path="p-consult"]'); ok('caminho pela consultoria', (await p.textContent('.stages')).includes('Find'));
  // persistência
  await p.reload(); await p.waitForTimeout(300); ok('persistência após recarregar', await p.evaluate(() => __eco.M.nodes.find(n => n.id === 'cons-op-talent').name === 'Talent mapping e recrutamento'));
  ok('hash restaura vista', (await p.getAttribute('.tabs [aria-selected=true]', 'data-view')) === 'journey');
  // exports
  const md = await p.evaluate(() => __eco.toMarkdown()); fs.writeFileSync(`${shots}/../exemplo-export.md`, md);
  ok('markdown tem pilares, ligações, jornada, modelo, experimentos', ['## Mapa do ecossistema', 'Clau Platform', 'Clau Consulting', 'Clau Editorial', 'Clau Intelligence', '## Ligações', '## Jornada', '## Modelo de negócio', '## Experimentos'].every(s => md.includes(s)));
  const js = await p.evaluate(() => __eco.exportJson()); const parsed = JSON.parse(js);
  ok('JSON exporta schema e todos os nós', parsed.meta.schema === 'clau.ecosystem/1' && parsed.nodes.length >= 154 && parsed.log.length > 0, parsed.nodes.length);
  await p.click('#expbtn'); const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 3000 }).catch(() => null), p.click('[data-exp=json]')]);
  ok('botão Exportar JSON gera download', !!dl);
  await p.keyboard.press('Escape');
  // importar
  const mod = JSON.parse(js); mod.nodes.find(n => n.id === 'editorial').name = 'Clau Editorial (importado)'; fs.writeFileSync('/tmp/imp.json', JSON.stringify(mod));
  await p.setInputFiles('#impfile', '/tmp/imp.json'); await p.waitForTimeout(200);
  ok('importar JSON', await p.evaluate(() => __eco.M.nodes.find(n => n.id === 'editorial').name === 'Clau Editorial (importado)'));
  fs.writeFileSync('/tmp/bad.json', '{"a":1}'); await p.setInputFiles('#impfile', '/tmp/bad.json'); await p.waitForTimeout(150);
  ok('rejeita JSON fora do schema', (await p.textContent('#toast')).includes('schema'));
  // restaurar
  await p.click('#expbtn'); await p.click('[data-exp=reset]'); await p.click('#mbox button[type=submit]'); await p.waitForTimeout(150);
  ok('restaurar versão publicada', await p.evaluate(() => __eco.M.nodes.find(n => n.id === 'editorial').name === 'Clau Editorial'));
  // busca
  await p.click('.tabs [data-view=ecosystem]'); await p.keyboard.press('/'); await p.keyboard.type('traspaso'); await p.waitForTimeout(100);
  ok('busca global', await p.locator('#sres button').count() > 2);
  await p.keyboard.press('Enter'); ok('Enter abre o primeiro resultado', await p.isVisible('#drawer'));
  await p.keyboard.press('Escape');
  // árvore
  await p.click('[data-tree="1"]'); await p.click('[data-treeall="1"]'); ok('árvore completa expande tudo', await p.locator('.tree details[open]').count() > 30);
  // filtro de estado
  await p.click('[data-tree="0"]'); await p.click('[data-real="possibilidade"]'); ok('filtro de estado esmaece possibilidades', await p.locator('.pillar .dim').count() > 0);
  await p.click('[data-real="possibilidade"]');
  // publicar: simulado com artifact falso
  const p2 = await ctx.newPage(); let published = null;
  await p2.exposeFunction('__pub', h => { published = h; });
  await p2.addInitScript(() => { window.claude = { use: n => Promise.resolve(n === 'artifact' ? { publish: h => window.__pub(h) } : null) }; });
  await p2.goto(file); await p2.waitForTimeout(300);
  ok('botão Publicar aparece com a capability', await p2.isVisible('#publish'));
  await p2.click('.tabs [data-view=focus]'); await p2.click('.fc[data-drag="cons-brand"] [data-v="2"]'); await p2.click('#publish'); await p2.waitForTimeout(300);
  const seedOk = published && (() => { const m = published.match(/<script type="application\/json" id="seed"[^>]*>([\s\S]*?)<\/script>/); const d = JSON.parse(m[1]); return d.meta.rev === 2 && d.nodes.find(n => n.id === 'cons-brand').priority === 2; })();
  ok('publicar gera página com estado novo (rev 2)', seedOk);
  if (published) { fs.writeFileSync('/tmp/pub.html', published); const p3 = await ctx.newPage(); const e3 = []; p3.on('pageerror', e => e3.push(e.message)); await p3.goto('file:///tmp/pub.html'); await p3.waitForTimeout(300);
    ok('página publicada abre e mantém a edição', e3.length === 0 && await p3.evaluate(() => __eco.M.nodes.find(n => n.id === 'cons-brand').priority === 2 && __eco.M.meta.rev === 2), e3.join(';'));
    ok('página publicada sem scripts duplicados', await p3.evaluate(h => new DOMParser().parseFromString(h, 'text/html').scripts.length, published) === 2); }
  ok('zero erros de JavaScript', errs.length === 0, errs.join(' | '));
  // mobile
  const m = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const mp = await m.newPage(); const merr = []; mp.on('pageerror', e => merr.push(e.message)); await mp.goto(file); await mp.waitForTimeout(300);
  for (const v of VIEWS) { await mp.evaluate(v => __eco.go(v), v); await mp.waitForTimeout(200); const sw = await mp.evaluate(() => document.documentElement.scrollWidth); ok(`mobile 390 sem rolagem horizontal: ${v}`, sw <= 391, sw); await mp.screenshot({ path: `${shots}/m-${v}.png` }); }
  ok('mobile sem erros', merr.length === 0, merr.join('|'));
  await b.close();
  fs.writeFileSync(`${shots}/../tests-resultado.json`, JSON.stringify({ date: new Date().toISOString(), pass: results.filter(r => r.pass).length, total: results.length, results }, null, 1));
  console.log(`\n${results.filter(r => r.pass).length}/${results.length}`);
})();
