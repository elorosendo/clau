{
'use strict';
/* ---------- base ---------- */
const PRISTINE = (() => { try { const d = document.documentElement.cloneNode(true); d.querySelectorAll('script:not([data-own]),style:not([data-own]),iframe').forEach(e => e.remove()); return '<!DOCTYPE html>\n' + d.outerHTML; } catch (e) { return ''; } })();
const SEED = JSON.parse(document.getElementById('seed').textContent);
const KEY = 'clau-eco/1';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const VIEWS = ['ecosystem','connections','journey','business','focus','knowledge','evidence'];
const PCOL = { platform:'#FF5B2E', consulting:'#BDB6F2', editorial:'#F2E443', intelligence:'#0E0E0E' };
const PNUM = { platform:'01', consulting:'02', editorial:'03', intelligence:'∞' };
const KCOL = { alimenta:'#C9A800', converte:'#FF5B2E', encaminha:'#6E62D9', executa:'#8E8A1E', gera:'#2F7A5B', depende:'#7a7770', suporta:'#0E0E0E' };
const RCOL = { construido:'#0E0E0E', prototipo:'#0E0E0E', desenhado:'#0E0E0E', possibilidade:'#8b877e' };
const RBAR = { construido:'#0E0E0E', prototipo:'rgba(14,14,14,.62)', desenhado:'rgba(14,14,14,.28)' };
const TINT = { platform:'#FFB8A3', consulting:'#DDD9FA', editorial:'#F8F0A6', intelligence:'#0E0E0E' };

let M = clone(SEED);
let base = { rev: SEED.meta.rev };
let dirty = false;
const undo = [];
const UI = { view:'ecosystem', focus:null, tree:false, real:new Set(SEED.vocab.reality.map(r => r.id)), path:'p-content',
  kinds:new Set(SEED.vocab.linkKind.map(k => k.id).filter(k => k !== 'suporta')), gsel:null, flevel:'area', fpillar:'all', kcol:null, evcls:'all' };

function load() {
  try {
    const raw = localStorage.getItem(KEY); if (!raw) return;
    const s = JSON.parse(raw);
    if (s && s.model && s.baseRev === SEED.meta.rev && s.model.meta && s.model.meta.schema === SEED.meta.schema) { M = s.model; dirty = !!s.dirty; }
    else if (s && s.dirty) { localStorage.setItem(KEY + '-stash', raw); setTimeout(() => toast('Há uma versão publicada mais nova. Seu rascunho antigo ficou guardado à parte.'), 600); }
  } catch (e) {}
}
function persist() { try { localStorage.setItem(KEY, JSON.stringify({ model:M, baseRev:base.rev, dirty, savedAt:new Date().toISOString() })); } catch (e) {} }
function commit(msg, fn) {
  undo.push(JSON.stringify(M)); if (undo.length > 40) undo.shift();
  fn(); M.log.push({ at:new Date().toISOString(), msg }); if (M.log.length > 300) M.log.shift();
  dirty = true; index(); persist(); render(); toast(msg);
}
function doUndo() { if (!undo.length) return; M = JSON.parse(undo.pop()); dirty = true; index(); persist(); render(); if (!$('#drawer').hidden && !NODE[cur]) closeDrawer(); else if (!$('#drawer').hidden) openNode(cur); toast('Desfeito'); }

/* ---------- índices ---------- */
let NODE = {}, KIDS = {};
function index() {
  NODE = Object.fromEntries(M.nodes.map(n => [n.id, n]));
  KIDS = {}; M.nodes.forEach(n => { (KIDS[n.parent || '_root'] ||= []).push(n); });
  Object.values(KIDS).forEach(a => a.sort((x, y) => x.order - y.order));
}
const kids = id => KIDS[id || '_root'] || [];
const anc = id => { const a = []; let n = NODE[id]; while (n && n.parent) { n = NODE[n.parent]; if (n) a.unshift(n); } return a; };
const rootOf = id => { let n = NODE[id]; while (n && n.parent) n = NODE[n.parent]; return n ? n.id : null; };
const pcol = id => PCOL[rootOf(id)] || '#ccc';
const desc = id => { const out = []; const w = i => kids(i).forEach(k => { out.push(k); w(k.id); }); w(id); return out; };
const lab = (list, id) => (M.vocab[list].find(x => x.id === id) || {}).label || id || '—';
const level1 = p => kids(p).filter(n => n.type === 'area');
const isTop = n => !n.parent;
const onDark = id => rootOf(id) === 'intelligence';
const vis = n => UI.real.has(n.reality);
const slug = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'item';
const newId = (pfx, name) => { let b = pfx + '-' + slug(name), id = b, i = 2; while (NODE[id]) id = b + '-' + i++; return id; };
const linksOf = id => M.links.filter(l => l.from === id || l.to === id);

/* ---------- ícones (SVG próprios, traço 2) ---------- */
const P = {
 platform:'<rect x="3" y="4" width="18" height="13" rx="3"/><path d="M8 21h8M12 17v4M7 12l3-3 3 2 4-4"/>',
 consulting:'<path d="M4 6h10v7H8l-4 3z"/><path d="M14 10h6v7l-3-2h-5v-2"/>',
 editorial:'<path d="M4 5h12v15H6a2 2 0 0 1-2-2z"/><path d="M16 8h4v10a2 2 0 0 1-4 0M7 9h6M7 13h6M7 16h4"/>',
 intelligence:'<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><circle cx="12" cy="11" r="2"/><path d="M8 7.5l2.5 2M16 7.5l-2.5 2M12 13v2.5"/>',
 search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
 report:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
 map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
 chart:'<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
 folder:'<path d="M3 7h6l2 2h10v10H3z"/>',
 expand:'<path d="M4 10h6v10H4zM14 4h6v6h-6zM14 14h6v6h-6z"/>',
 find:'<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>',
 validate:'<path d="M8 4h8l1 2h2v15H5V6h2z"/><path d="M9 13l2 2 4-4"/>',
 acquire:'<circle cx="8" cy="12" r="3.5"/><path d="M11.5 12H21M18 12v3M21 12v2"/>',
 build:'<path d="M4 20h16M6 20V9l6-4 6 4v11M10 20v-5h4v5"/>',
 brand:'<path d="M5 21V4h11l-2 4 2 4H5"/>',
 operate:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 experience:'<path d="M4 5h16v11H9l-5 4z"/><path d="M9 10.5h.01M12 10.5h.01M15 10.5h.01"/>',
 grow:'<path d="M4 18l6-6 4 4 6-8"/><path d="M15 8h5v5"/>',
 '360':'<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 8 8h-8z"/>',
 person:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.9 3.1-6.5 7-6.5s7 2.6 7 6.5"/>',
 partners:'<circle cx="8" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M2.5 20c0-3.3 2.5-5.5 5.5-5.5s5.5 2.2 5.5 5.5M14 15c3 0 6.5 1.5 6.5 5"/>',
 people:'<circle cx="9" cy="9" r="3"/><path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><path d="M15 6h6M15 10h6M17 14h4"/>',
 spark:'<path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"/>',
 book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>',
 key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3"/>',
 media:'<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10l5-3v10l-5-3"/>',
 shield:'<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
 agent:'<rect x="5" y="8" width="14" height="11" rx="4"/><path d="M12 4v4M9 13h.01M15 13h.01M9.5 16h5"/>',
 data:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
 list:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
 tool:'<path d="M14 6a4 4 0 0 0 5 5l-8 8a2.1 2.1 0 0 1-3-3z"/><path d="M14 6l2-2"/>',
 loop:'<path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>',
 knowledge:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>',
 playbook:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
 human:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.9 3.1-6.5 7-6.5s7 2.6 7 6.5"/>',
 component:'<rect x="5" y="5" width="14" height="14" rx="4"/>',
 filter:'<path d="M4 6h16M7 12h10M10 18h4"/>', close:'<path d="M6 6l12 12M18 6L6 18"/>', down:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
 up:'<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>', plus:'<path d="M12 5v14M5 12h14"/>', reset:'<path d="M4 12a8 8 0 1 0 2.3-5.6L4 9"/><path d="M4 4v5h5"/>',
 undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>', share:'<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 14v6h14v-6"/>',
 edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>', link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
 trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>', star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
 move:'<path d="M12 3v18M3 12h18M8 7l4-4 4 4M8 17l4 4 4-4"/>', open:'<path d="M14 4h6v6M20 4l-8 8"/><path d="M18 14v6H4V6h6"/>',
};
const ico = (n, s) => `<svg class="ico${s ? ' s' : ''}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || P.component}</svg>`;
const nico = n => n.icon || ({ agent:'agent', knowledge:'data', playbook:'list', tool:'tool', human:'person', component:'component' })[n.type] || (n.id.split('-')[1]) || 'component';
const rmark = r => { const c = RCOL[r] || '#999';
  if (r === 'construido') return `<svg class="rm" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6" fill="${c}"/></svg>`;
  if (r === 'prototipo') return `<svg class="rm" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5.5" fill="none" stroke="${c}" stroke-width="2"/><path d="M7 1.5a5.5 5.5 0 0 1 0 11z" fill="${c}"/></svg>`;
  if (r === 'desenhado') return `<svg class="rm" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5.5" fill="none" stroke="${c}" stroke-width="2"/></svg>`;
  return `<svg class="rm" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5.5" fill="none" stroke="#8b877e" stroke-width="1.6" stroke-dasharray="2.2 2"/></svg>`; };
const rtag = r => `<span class="tag" title="${esc((M.vocab.reality.find(x => x.id === r) || {}).hint)}">${rmark(r)}${esc(lab('reality', r))}</span>`;
const htag = h => `<span class="tag h-${esc(h)}">${esc(lab('horizon', h))}</span>`;
const stars = (n, id, ro) => `<span class="stars${ro ? ' ro' : ''}" role="group" aria-label="Prioridade ${n} de 3">${[1,2,3].map(i => `<button type="button" data-star="${esc(id)}" data-v="${i}" aria-label="Prioridade ${i}" ${ro ? 'tabindex="-1"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true" style="fill:${i <= n ? 'currentColor' : 'none'};stroke:currentColor;stroke-width:1.8">${P.star}</svg></button>`).join('')}</span>`;
const nbtn = id => NODE[id] ? `<button class="nb" data-open="${esc(id)}">${esc(NODE[id].name)}</button>` : `<span class="mute">${esc(id)} (removido)</span>`;
const fg = c => (c === '#0E0E0E' || c === '#8E8A1E') ? 'var(--paper)' : 'var(--ink)';

/* ---------- legenda e estado ---------- */
function renderLegend() {
  const counts = {}; M.nodes.forEach(n => counts[n.reality] = (counts[n.reality] || 0) + 1);
  $('#legend').innerHTML = `<span class="lt">Existe hoje ou é futuro?</span>` + M.vocab.reality.map(r =>
    `<button class="chipf" data-real="${r.id}" aria-pressed="${UI.real.has(r.id)}" title="${esc(r.hint)}">${rmark(r.id)}${esc(r.label)} · ${counts[r.id] || 0}</button>`).join('') +
    `<span class="status" id="status">${dirty ? '<span class="dot"></span><b>Edições locais</b> não publicadas' : 'Versão publicada'} · rev ${esc(M.meta.rev)}</span>`;
}

/* ---------- vistas ---------- */
const R = {};
R.ecosystem = () => UI.focus && NODE[UI.focus] ? ecoDetail(NODE[UI.focus]) : ecoRoot();

function distBar(list) {
  const c = {}; list.forEach(n => c[n.reality] = (c[n.reality] || 0) + 1); const t = list.length || 1;
  return `<div class="rbar" aria-hidden="true">${M.vocab.reality.map(r => c[r.id] ? `<span style="width:${(c[r.id] / t * 100).toFixed(1)}%;background:${r.id === 'possibilidade' ? 'repeating-linear-gradient(45deg,rgba(14,14,14,.35) 0 2px,transparent 2px 6px)' : RBAR[r.id]}"></span>` : '').join('')}</div>
  <div class="rleg">${M.vocab.reality.map(r => c[r.id] ? `<span>${rmark(r.id)} ${c[r.id]} ${esc(r.label.toLowerCase())}</span>` : '').join('')}</div>`;
}
function ecoRoot() {
  const tops = kids(null).filter(n => n.type === 'pillar');
  const found = kids(null).find(n => n.type === 'foundation');
  const other = kids(null).filter(n => n.type !== 'pillar' && n.type !== 'foundation');
  const k = M.meta.counters || {};
  const all = M.nodes.filter(n => !isTop(n));
  const exist = all.filter(n => n.reality === 'construido' || n.reality === 'prototipo').length;
  return `<div class="hero"><div><h1>Uma empresa, três pilares, uma inteligência por baixo.</h1><p class="mute" style="margin-top:12px">${esc(M.meta.thesis)}</p></div>
   <div class="kpis"><div class="kpi"><b>${exist} de ${all.length}</b><span>componentes já existem (protótipo ou uso interno)</span></div>
   <div class="kpi"><b>${k.validated ?? 0}</b><span>ofertas validadas com compra real</span></div>
   <div class="kpi"><b>${k.partners ?? 0}</b><span>parceiros confirmados</span></div>
   <div class="kpi"><b>${k.rulesReviewed ?? 0}</b><span>regras revisadas por profissional</span></div></div></div>
  <div class="toolbar"><div class="seg" role="group" aria-label="Modo"><button data-tree="0" aria-pressed="${!UI.tree}">Pilares</button><button data-tree="1" aria-pressed="${UI.tree}">Árvore completa</button></div><span class="small mute">Clique num pilar para descer até o menor componente.</span></div>
  ${UI.tree ? treeHtml() : `
  <div class="pillars">${tops.map(p => { const c = p.color || PCOL[p.id] || '#ddd'; const d = desc(p.id); return `
   <article class="pillar" style="background:${c};color:${fg(c)}">
    <span class="pico">${ico(nico(p))}</span><span class="num">${esc(PNUM[p.id] || '')}</span>
    <h2>${esc(p.name)}</h2><p class="pl">${esc(p.line)}</p>
    ${distBar(d)}
    <div class="kids">${level1(p.id).map(a => `<button data-drill="${esc(a.id)}" class="${vis(a) ? '' : 'dim'}">${rmark(a.reality)}${esc(a.name)}</button>`).join('')}</div>
    <button class="btn dark open" data-drill="${esc(p.id)}">${ico('arrow', 1)} Abrir ${esc(p.name)}</button>
   </article>`; }).join('')}</div>
  ${found ? `<section class="found" aria-label="${esc(found.name)}"><div class="fh"><div><h2>${esc(found.name)}</h2><p class="fl">${esc(found.line)}</p></div><button class="btn open" data-drill="${esc(found.id)}">${ico('arrow', 1)} Abrir a fundação</button></div>
   <div class="fgrid">${kids(found.id).map(g => `<button class="fcell ${vis(g) ? '' : 'dim'}" data-drill="${esc(g.id)}"><b>${ico(nico(g), 1)}${esc(g.name)}</b><span>${kids(g.id).length} itens · ${kids(g.id).filter(x => x.reality === 'prototipo' || x.reality === 'construido').length} existem</span><span>${esc(kids(g.id).slice(0, 4).map(x => x.name).join(' · '))}${kids(g.id).length > 4 ? '…' : ''}</span></button>`).join('')}</div></section>` : ''}
  ${other.length ? `<div class="grid">${other.map(tile).join('')}</div>` : ''}
  <section class="entry"><h3>Qualquer pilar é porta de entrada</h3><p class="mute small">Ninguém precisa começar pelo produto. Veja os caminhos na jornada.</p>
   <div class="ways">${M.journey.paths.map(p => `<button class="btn sm" data-path="${esc(p.id)}">${esc(p.name)}</button>`).join('')}</div></section>`}`;
}
function treeHtml() {
  const rec = n => { const k = kids(n.id); const row = `${rmark(n.reality)}<button class="nb" data-open="${esc(n.id)}">${esc(n.name)}</button> <span class="tiny mute">${esc(lab('type', n.type))} · ${esc(lab('horizon', n.horizon))}</span>`;
    return k.length ? `<details ${isTop(n) ? 'open' : ''} class="${vis(n) ? '' : 'dim'}"><summary>${row}</summary>${k.map(rec).join('')}</details>` : `<div class="leaf ${vis(n) ? '' : 'dim'}">${row}</div>`; };
  return `<div class="panel tree"><div class="toolbar"><button class="btn sm" data-treeall="1">Expandir tudo</button><button class="btn sm" data-treeall="0">Recolher</button></div>${kids(null).map(rec).join('')}</div>`;
}
function tile(n) {
  const c = pcol(n.id); const k = kids(n.id);
  return `<div class="tile ${vis(n) ? '' : 'dim'}" data-tile="${esc(n.id)}" tabindex="0" role="button" aria-label="${esc(n.name)}${k.length ? ', abrir' : ', ficha'}">
   <div class="tt"><span class="sw" style="background:${c};color:${fg(c)}">${ico(nico(n), 1)}</span><div><h3>${esc(n.name)}</h3><span class="tiny mute">${esc(lab('type', n.type))}</span></div></div>
   <p class="tl">${esc(n.line)}</p>
   <div class="tags">${rtag(n.reality)}${htag(n.horizon)}</div>
   <div class="tf">${stars(n.priority, n.id)}${k.length ? `<span class="more">${k.length} dentro ${ico('arrow', 1)}</span>` : `<button class="btn sm ghost" data-open="${esc(n.id)}">Ficha</button>`}</div></div>`;
}
function ecoDetail(n) {
  const c = pcol(n.id); const k = kids(n.id);
  const ls = linksOf(n.id).filter(l => l.kind !== 'suporta');
  const sup = M.links.filter(l => l.kind === 'suporta' && l.to === n.id);
  const supOut = M.links.filter(l => l.kind === 'suporta' && l.from === n.id);
  return `<nav class="crumbs" aria-label="Caminho"><button data-drill="">Ecossistema</button>${anc(n.id).map(a => `<span>/</span><button data-drill="${esc(a.id)}">${esc(a.name)}</button>`).join('')}<span>/</span><b>${esc(n.name)}</b></nav>
  <section class="head" style="background:${c};color:${fg(c)}"><div><span class="small">${esc(lab('type', n.type))}${isTop(n) ? ' · ' + esc(PNUM[n.id] || '') : ''}</span><h1>${esc(n.name)}</h1><p class="hl">${esc(n.line)}</p></div>
   <div class="hb">${n.purpose ? `<p>${esc(n.purpose)}</p>` : ''}<div class="tags">${rtag(n.reality)}${htag(n.horizon)}<span class="tag">${esc(lab('maturity', n.maturity))}</span></div>
   <div class="ha"><button class="btn dark" data-open="${esc(n.id)}">${ico('open', 1)} Ficha completa</button><button class="btn" data-addchild="${esc(n.id)}">${ico('plus', 1)} Adicionar dentro</button></div></div></section>
  ${k.length ? `<div class="grid">${k.map(tile).join('')}<button class="tile addt" data-addchild="${esc(n.id)}">${ico('plus')} Adicionar em ${esc(n.name)}</button></div>` : `<div class="panel"><p class="mute">Ainda não há componentes dentro de ${esc(n.name)}.</p><div><button class="btn" data-addchild="${esc(n.id)}">${ico('plus', 1)} Adicionar componente</button></div></div>`}
  <div class="cols2">
   <section class="panel"><h3>Ligações</h3>${ls.length ? ls.map(linkRow).join('') : '<p class="mute small">Sem ligações diretas.</p>'}<div><button class="btn sm" data-newlink="${esc(n.id)}">${ico('link', 1)} Nova ligação</button></div></section>
   <section class="panel"><h3>${supOut.length ? 'Esta peça suporta' : 'Suportado pela Intelligence'}</h3>${(supOut.length ? supOut.map(l => l.to) : sup.map(l => l.from)).map(id => `<div class="lrow">${NODE[id] ? rmark(NODE[id].reality) : ''}${nbtn(id)}</div>`).join('') || '<p class="mute small">Nada mapeado ainda. Use a vista Conhecimento &amp; Agentes.</p>'}</section>
  </div>`;
}
function linkRow(l) {
  const k = M.vocab.linkKind.find(x => x.id === l.kind) || {};
  return `<div class="lrow">${nbtn(l.from)} <span class="kind" style="background:${KCOL[l.kind]}22"><i style="width:10px;height:10px;border-radius:50%;background:${KCOL[l.kind]};display:inline-block"></i>${esc(k.label || l.kind)}</span> ${nbtn(l.to)}
   <span style="margin-left:auto;display:inline-flex;gap:4px"><button class="ib" style="width:36px;height:36px" data-editlink="${esc(l.id)}" aria-label="Editar ligação">${ico('edit', 1)}</button><button class="ib" style="width:36px;height:36px" data-dellink="${esc(l.id)}" aria-label="Apagar ligação">${ico('trash', 1)}</button></span>${l.label ? `<span class="tiny mute" style="flex-basis:100%;margin-top:-6px">${esc(l.label)}</span>` : ''}</div>`;
}

/* conexões */
const LOOP = [['ed-interviews', 'Conteúdo', 'Histórias e bairros'], ['plat-discovery', 'Descoberta grátis', 'Endereço ou link'], ['plat-reports', 'Relatório premium', 'Dúvida vira decisão'],
  ['cons-validate', 'Consultoria', 'Alguém ao lado'], ['net-specialists', 'Especialistas', 'Quem assina'], ['int-kb', 'Conhecimento', 'Casos e regras voltam']];
R.connections = () => {
  const kinds = M.vocab.linkKind;
  const shown = M.links.filter(l => UI.kinds.has(l.kind) && (!UI.gsel || l.from === UI.gsel || l.to === UI.gsel || disp(l.from) === UI.gsel || disp(l.to) === UI.gsel));
  return `<section class="loop"><h2>O ciclo de valor da Clau</h2><ol>${LOOP.filter(s => NODE[s[0]]).map((s, i) => `<li><button data-open="${s[0]}"><b>${esc(s[1])}</b><span>${esc(s[2])}</span></button>${i < LOOP.length - 1 ? '<span class="arr" aria-hidden="true">→</span>' : '<span class="arr" aria-hidden="true">↺</span>'}</li>`).join('')}</ol>
   <p class="small">O conhecimento criado em cada caso volta como conteúdo e como regra revisada. Hipótese: nenhuma taxa de conversão foi medida.</p></section>
  <div class="toolbar">${kinds.map(k => `<button class="chipf" data-kind="${k.id}" aria-pressed="${UI.kinds.has(k.id)}" title="${esc(k.hint)}"><i style="width:10px;height:10px;border-radius:50%;background:${KCOL[k.id]};display:inline-block"></i>${esc(k.label)}</button>`).join('')}
   ${UI.gsel ? `<button class="btn sm" data-gsel="">Mostrar todas</button>` : ''}<button class="btn sm pri" data-newlink="">${ico('link', 1)} Nova ligação</button></div>
  <div class="graphw"><svg id="graph" role="img" aria-label="Grafo de ligações entre as áreas dos pilares"></svg><p class="tiny mute" style="margin-top:8px">Ligações entre componentes aparecem somadas na área a que pertencem. Clique numa área para isolar as ligações dela; clique de novo para abrir a ficha.</p></div>
  <details class="panel" ${UI.gsel ? 'open' : ''}><summary><h3 style="display:inline">${UI.gsel ? 'Ligações de ' + esc(NODE[UI.gsel]?.name || '') : 'Lista de todas as ligações visíveis'} · ${shown.length}</h3></summary>${shown.map(linkRow).join('') || '<p class="mute">Nenhuma ligação com estes filtros.</p>'}</details>`;
};
const COLS = ['editorial', 'platform', 'consulting', 'intelligence'];
function dispSet() { const s = new Set(); COLS.forEach(p => { if (NODE[p]) { s.add(p); kids(p).forEach(a => s.add(a.id)); } }); return s; }
let DS = new Set();
function disp(id) { let n = NODE[id]; while (n && !DS.has(n.id)) n = NODE[n.parent]; return n ? n.id : null; }
function drawGraph() {
  const svg = $('#graph'); if (!svg) return; DS = dispSet();
  const W = Math.max(svg.clientWidth, 320); const narrow = W < 720;
  const cols = COLS.filter(p => NODE[p]);
  const gap = narrow ? 10 : 28; const cw = (W - gap * (cols.length - 1)) / cols.length; const nh = narrow ? 34 : 38, vg = 10, top = 40;
  const pos = {};
  cols.forEach((p, ci) => { const x = ci * (cw + gap); pos[p] = { x, y: 0, w: cw, h: 30, head: true }; kids(p).forEach((a, i) => { pos[a.id] = { x, y: top + i * (nh + vg), w: cw, h: nh }; }); });
  const H = Math.max(...Object.values(pos).map(p => p.y + p.h)) + 10;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
  const agg = {}; M.links.forEach(l => { if (!UI.kinds.has(l.kind)) return; const a = disp(l.from), b = disp(l.to); if (!a || !b || a === b || !pos[a] || !pos[b] || pos[a].head || pos[b].head) return; const key = a + '|' + b + '|' + l.kind; (agg[key] ||= { a, b, kind:l.kind, n:0 }).n++; });
  const sel = UI.gsel; const nb = new Set(); if (sel) Object.values(agg).forEach(e => { if (e.a === sel) nb.add(e.b); if (e.b === sel) nb.add(e.a); });
  const paths = Object.values(agg).map(e => { const A = pos[e.a], B = pos[e.b]; let d;
    if (Math.abs(A.x - B.x) < 1) { const x = A.x + A.w, y1 = A.y + A.h / 2, y2 = B.y + B.h / 2, bx = x + 24 + Math.abs(y2 - y1) * .15; d = `M${x},${y1} C${bx},${y1} ${bx},${y2} ${x},${y2}`; }
    else { const fwd = A.x < B.x; const x1 = fwd ? A.x + A.w : A.x, x2 = fwd ? B.x : B.x + B.w, y1 = A.y + A.h / 2, y2 = B.y + B.h / 2, mx = (x1 + x2) / 2; d = `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`; }
    const cls = sel ? (e.a === sel || e.b === sel ? 'hi' : 'fade') : '';
    return `<path class="lk ${cls}" d="${d}" stroke="${KCOL[e.kind]}" ${e.kind === 'suporta' ? 'stroke-dasharray="4 4"' : ''} marker-end="url(#ar-${e.kind})"><title>${esc(NODE[e.a].name)} → ${esc(NODE[e.b].name)} (${esc(lab('linkKind', e.kind))}${e.n > 1 ? ', ' + e.n + ' ligações' : ''})</title></path>`; }).join('');
  const maxc = Math.floor((cw - 30) / 7.2);
  const nodes = Object.entries(pos).map(([id, p]) => { const n = NODE[id]; const c = pcol(id); const name = n.name.length > maxc ? n.name.slice(0, maxc - 1) + '…' : n.name;
    if (p.head) return `<text class="ch" x="${p.x + 2}" y="20">${esc(PNUM[id] ? PNUM[id] + ' ' : '')}${esc(n.name)}</text>`;
    const cls = sel ? (id === sel ? 'sel' : nb.has(id) ? '' : 'fade') : (vis(n) ? '' : 'fade');
    return `<g class="gn ${cls}" data-g="${esc(id)}" tabindex="0" role="button" aria-label="${esc(n.name)}"><rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="12" fill="${TINT[rootOf(id)] || c}"/><text x="${p.x + 12}" y="${p.y + p.h / 2 + 4.5}" style="fill:${rootOf(id) === 'intelligence' ? '#FAF8F4' : '#0E0E0E'}">${esc(name)}</text><title>${esc(n.name)}: ${esc(n.line)}</title></g>`; }).join('');
  const markers = Object.entries(KCOL).map(([k, c]) => `<marker id="ar-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${c}"/></marker>`).join('');
  svg.innerHTML = `<defs>${markers}</defs>${paths}${nodes}`;
}
let RO = null;

/* jornada */
R.journey = () => {
  const J = M.journey; const p = J.paths.find(x => x.id === UI.path) || J.paths[0];
  const card = id => { const n = NODE[id]; if (!n) return ''; const c = pcol(id); return `<button class="ncard" data-open="${esc(id)}" style="background:${c};color:${fg(c)}">${esc(n.name)}<small>${esc(NODE[rootOf(id)]?.name || '')} · ${esc(lab('reality', n.reality))}</small></button>`; };
  return `<div><h2>Uma pessoa pode entrar por qualquer pilar</h2><p class="mute" style="margin-top:6px">Escolha a porta de entrada e veja por onde ela passa. Caminhos são hipóteses de jornada, não funis medidos.</p></div>
  <div class="paths" role="group" aria-label="Portas de entrada">${J.paths.map(x => `<button data-path="${esc(x.id)}" aria-pressed="${x.id === p.id}">${esc(x.name)}</button>`).join('')}</div>
  <p><b>${esc(p.name)}.</b> <span class="mute">${esc(p.who)}</span></p>
  <div class="stages">${J.stages.map((s, i) => { const ids = p.steps[s.id] || []; return `<section class="stage ${ids.length ? '' : 'empty'}"><span class="sn">Etapa ${i + 1}</span><h3>${esc(s.name)}</h3><p class="sq">${esc(s.q)}</p>${ids.map(card).join('') || '<p class="tiny mute">Este caminho não passa aqui.</p>'}</section>`; }).join('')}</div>
  <section class="panel"><h3>Todos os caminhos lado a lado</h3><div class="scroll"><table class="ktable jm"><thead><tr><th>Entrada</th>${J.stages.map(s => `<th>${esc(s.name)}</th>`).join('')}</tr></thead><tbody>
  ${J.paths.map(x => `<tr><th>${esc(x.name)}</th>${J.stages.map(s => `<td>${(x.steps[s.id] || []).map(id => NODE[id] ? `<div>${rmark(NODE[id].reality)} ${nbtn(id)}</div>` : '').join('')}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
};

/* modelo de negócio */
R.business = () => {
  const pil = ['editorial', 'platform', 'consulting', 'intelligence'].filter(p => NODE[p]);
  const L = M.legacy || {};
  return `<div><h2>Como o valor vira receita</h2><p class="mute" style="margin-top:6px">Editorial traz pessoas, a Plataforma converte, a Consultoria concentra o ticket e a Intelligence é o custo que dá qualidade a tudo. Todos os preços são hipóteses; nenhum foi testado com compra real.</p></div>
  <section class="panel"><h3>Papel de cada pilar</h3><div class="scroll"><table class="ktable"><thead><tr><th>Pilar</th><th>Aquisição</th><th>Conversão</th><th>Receita</th><th>Custo principal</th><th>Defensibilidade</th></tr></thead><tbody>
   ${(M.roles || []).map(r => `<tr><th>${nbtn(r.pillar)}</th><td>${esc(r.acquire)}</td><td>${esc(r.convert)}</td><td>${esc(r.revenue)}</td><td>${esc(r.cost)}</td><td>${esc(r.moat)}</td></tr>`).join('')}</tbody></table></div></section>
  <div class="streams">${pil.map(p => { const c = PCOL[p]; const ss = M.streams.filter(s => s.pillar === p); return `<div class="scol"><h3 style="background:${c};color:${fg(c)}">${ico(nico(NODE[p]), 1)}${esc(NODE[p].name)}</h3>
   ${ss.map(s => `<button class="scard ${UI.real.has(s.state) ? '' : 'dim'}" data-open="${esc(s.node)}"><b>${esc(s.name)}</b><span class="pr">${esc(s.price)}</span><dl><dt>Modelo</dt><dd>${esc(s.model)}</dd><dt>Quem paga</dt><dd>${esc(s.payer)}</dd><dt>Papel</dt><dd>${esc(s.role)}</dd></dl><span class="tags">${rtag(s.state)}</span></button>`).join('') || '<p class="mute small">Sem fluxos.</p>'}</div>`; }).join('')}</div>
  ${(L.contradictions || []).length ? `<section class="panel"><h3>Conflitos em aberto (do Opportunity Map v1.0)</h3>${L.contradictions.map(c => `<div class="lrow"><b>${esc(c.title)}</b><span class="small" style="flex-basis:100%">${esc(c.a)} <span class="mute">vs</span> ${esc(c.b)}</span><span class="small mute" style="flex-basis:100%">Próximo: ${esc(c.next)}</span></div>`).join('')}</section>` : ''}
  <section class="panel"><h3>Hipóteses de receita por área</h3>${pil.map(p => { const rows = [NODE[p], ...desc(p)].filter(n => n.revenue); return rows.length ? `<details><summary><b>${esc(NODE[p].name)}</b> · ${rows.length}</summary>${rows.map(n => `<div class="lrow">${rmark(n.reality)}${nbtn(n.id)}<span class="small" style="flex-basis:100%">${esc(n.revenue)}</span></div>`).join('')}</details>` : ''; }).join('')}</section>`;
};

/* foco */
R.focus = () => {
  const H = M.vocab.horizon;
  let list = M.nodes.filter(n => !isTop(n));
  if (UI.flevel === 'area') list = list.filter(n => n.type === 'area'); else if (UI.flevel === 'component') list = list.filter(n => n.type !== 'area');
  if (UI.fpillar !== 'all') list = list.filter(n => rootOf(n.id) === UI.fpillar);
  list = list.filter(vis);
  const notNow = (M.legacy || {}).notNow || [];
  return `<section class="banner"><h2>Onde focar</h2><p>${esc(M.meta.focusNow)}</p></section>
  <div class="toolbar"><div class="seg" role="group" aria-label="Nível">${[['area', 'Áreas'], ['component', 'Componentes e peças'], ['all', 'Tudo']].map(([v, l]) => `<button data-flevel="${v}" aria-pressed="${UI.flevel === v}">${l}</button>`).join('')}</div>
   <div class="seg" role="group" aria-label="Pilar"><button data-fpillar="all" aria-pressed="${UI.fpillar === 'all'}">Todos</button>${kids(null).map(p => `<button data-fpillar="${esc(p.id)}" aria-pressed="${UI.fpillar === p.id}">${esc(p.name.replace('Clau ', ''))}</button>`).join('')}</div>
   <span class="small mute">Arraste entre colunas ou use «Mover». Estrelas = prioridade.</span></div>
  <div class="board">${H.map(h => { const items = list.filter(n => n.horizon === h.id).sort((a, b) => b.priority - a.priority || a.name.localeCompare(b.name)); return `<section class="col" data-col="${h.id}"><h3><span>${esc(h.label)}</span><span class="tag h-${h.id}">${items.length}</span></h3>
   ${items.map(n => `<article class="fc" draggable="true" data-drag="${esc(n.id)}" style="--c:${pcol(n.id)}"><div class="fr"><button class="nb" data-open="${esc(n.id)}">${esc(n.name)}</button></div><span class="tiny mute">${esc(anc(n.id).map(a => a.name).join(' / '))}</span>
    <div class="fr">${rtag(n.reality)}${stars(n.priority, n.id)}</div>
    <div class="fr"><label class="sr" for="mv-${esc(n.id)}">Mover ${esc(n.name)}</label><select id="mv-${esc(n.id)}" data-move="${esc(n.id)}"><option value="">Mover para…</option>${H.filter(x => x.id !== h.id).map(x => `<option value="${x.id}">${esc(x.label)}</option>`).join('')}</select></div></article>`).join('')}</section>`; }).join('')}</div>
  ${notNow.length ? `<section class="panel"><h3>O que não priorizar agora</h3>${notNow.map(x => `<div class="lrow"><b>${esc(x.title)}</b><span class="small mute" style="flex-basis:100%">${esc(x.why)}</span></div>`).join('')}</section>` : ''}`;
};

/* conhecimento e agentes */
R.knowledge = () => {
  const found = kids(null).find(n => n.type === 'foundation'); if (!found) return '<p>Sem fundação.</p>';
  const pil = kids(null).filter(n => n.type === 'pillar');
  const cols = pil.flatMap(p => [p, ...level1(p.id)]);
  const has = (a, b) => M.links.some(l => l.kind === 'suporta' && l.from === a && l.to === b);
  const groups = kids(found.id);
  const selC = UI.kcol && NODE[UI.kcol];
  const supBy = selC ? M.links.filter(l => l.kind === 'suporta' && l.to === UI.kcol).map(l => NODE[l.from]).filter(Boolean) : [];
  const byType = t => supBy.filter(n => n.type === t);
  return `<div><h2>Quem alimenta cada área</h2><p class="mute" style="margin-top:6px">Linhas: agentes, dados, bases, métodos, ferramentas, qualidade e revisão humana. Colunas: as áreas dos três pilares. Clique numa célula para ligar ou desligar o suporte; clique no nome de uma área para ver o resumo.</p></div>
  ${selC ? `<section class="panel"><h3>${esc(selC.name)} é suportada por ${supBy.length} peças</h3><div class="cols2">${['agent', 'knowledge', 'playbook', 'tool', 'human'].map(t => byType(t).length ? `<div><h4 class="small mute">${esc(lab('type', t))}</h4>${byType(t).map(n => `<div class="lrow">${rmark(n.reality)}${nbtn(n.id)}</div>`).join('')}</div>` : '').join('')}</div><div><button class="btn sm" data-kcol="">Fechar resumo</button></div></section>` : ''}
  <div class="mwrap"><table class="matrix"><thead><tr><th class="rh">Intelligence ↓ · Áreas →</th>${cols.map(c => `<th style="${isTop(c) ? `background:${PCOL[c.id]};` : ''}"><button data-kcol="${esc(c.id)}" title="${esc(c.name)}">${esc(c.name)}</button></th>`).join('')}</tr></thead><tbody>
  ${groups.map(g => `<tr class="grp"><td colspan="${cols.length + 1}">${esc(g.name)} · <span style="font-weight:400">${esc(g.line)}</span></td></tr>` + kids(g.id).map(r => `<tr class="${vis(r) ? '' : 'dim'}"><th class="rh">${rmark(r.reality)} ${nbtn(r.id)}</th>${cols.map(c => { const on = has(r.id, c.id); return `<td class="c"><button data-sup="${esc(r.id)}|${esc(c.id)}" aria-pressed="${on}" aria-label="${esc(r.name)} suporta ${esc(c.name)}: ${on ? 'sim' : 'não'}">${on ? `<i style="background:${PCOL[rootOf(c.id)] || '#000'};${rootOf(c.id) === 'consulting' || rootOf(c.id) === 'editorial' ? 'border:1.5px solid #0E0E0E' : ''}"></i>` : ''}</button></td>`; }).join('')}</tr>`).join('')).join('')}</tbody></table></div>`;
};

/* evidências e experimentos */
R.evidence = () => {
  const ev = M.nodes.flatMap(n => (n.evidence || []).map(e => ({ ...e, node:n.id })));
  const cls = M.vocab.evidenceClass; const fev = UI.evcls === 'all' ? ev : ev.filter(e => e.cls === UI.evcls);
  const SRC = Object.fromEntries((M.sources || []).map(s => [s.id, s]));
  const k = M.meta.counters || {};
  return `<div class="hero"><div><h2>O que sabemos, o que supomos e o que vamos testar</h2><p class="mute" style="margin-top:6px">Estado de implementação e validação são coisas diferentes: um protótipo não é evidência de mercado.</p></div>
   <div class="kpis"><div class="kpi"><b>${k.validated ?? 0}</b><span>validadas com compra real</span></div><div class="kpi"><b>${M.experiments.length}</b><span>experimentos registados</span></div>
   <div class="kpi"><b>${ev.filter(e => e.cls === 'A').length}</b><span>evidências classe A</span></div><div class="kpi"><b>${ev.filter(e => e.cls === 'H').length}</b><span>hipóteses internas (H)</span></div></div></div>
  <div class="toolbar"><h3 style="margin-right:auto">Experimentos</h3><button class="btn pri sm" data-newexp="1">${ico('plus', 1)} Novo experimento</button></div>
  <div class="exps">${M.experiments.map(x => `<article class="exp"><div class="tags"><span class="tag">${esc(lab('expStatus', x.status))}</span>${x.src ? `<span class="tag">${esc(SRC[x.src]?.title || x.src)}</span>` : ''}</div><h3>${esc(x.name)}</h3>
   <dl><dt>Hipótese</dt><dd>${esc(x.hypothesis)}</dd><dt>Teste</dt><dd>${esc(x.test)}</dd><dt>Critério</dt><dd>${esc(x.criterion)}</dd>${x.result ? `<dt>Resultado</dt><dd>${esc(x.result)}</dd>` : ''}</dl>
   <div class="tags">${(x.nodes || []).map(id => NODE[id] ? `<span class="chip ro">${nbtn(id)}</span>` : '').join('')}</div><div><button class="btn sm" data-editexp="${esc(x.id)}">${ico('edit', 1)} Editar</button></div></article>`).join('')}</div>
  <section class="panel"><div class="toolbar"><h3 style="margin-right:auto">Evidências nas fichas · ${fev.length}</h3><div class="seg" role="group" aria-label="Classe"><button data-evcls="all" aria-pressed="${UI.evcls === 'all'}">Todas</button>${cls.map(c => `<button data-evcls="${c.id}" aria-pressed="${UI.evcls === c.id}" title="${esc(c.label)}">${c.id}</button>`).join('')}</div></div>
   <p class="tiny mute">${cls.map(c => esc(c.label)).join(' · ')}</p>
   ${fev.map(e => `<div class="lrow"><span class="ev ev-${esc(e.cls)}">${esc(e.cls)}</span><span style="flex:1 1 300px">${esc(e.text)}</span>${nbtn(e.node)}${e.src ? `<span class="tiny mute">${esc(SRC[e.src]?.title || e.src)}</span>` : ''}</div>`).join('') || '<p class="mute">Nenhuma.</p>'}</section>
  <section class="panel"><h3>Fontes</h3>${(M.sources || []).map(s => `<div class="lrow"><b>${esc(s.title)}</b><span class="tiny mute">${esc(s.date)}</span></div>`).join('')}
   ${M.legacy?.url ? `<p class="small">Trabalho anterior preservado: <a href="${esc(M.legacy.url)}" target="_blank" rel="noopener">${esc(M.legacy.source)}</a> (36 oportunidades, 22 ofertas, 20 dores), ligado às fichas deste mapa.</p>` : ''}</section>`;
};

/* ---------- render ---------- */
function render() {
  index(); renderLegend();
  $$('.tabs [role=tab]').forEach(b => { const on = b.dataset.view === UI.view; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
  const v = $('#view'); v.setAttribute('aria-label', $(`.tabs [data-view=${UI.view}]`).textContent); v.innerHTML = R[UI.view]();
  $('#undo').disabled = !undo.length;
  $('#foot').textContent = `${M.meta.title} · schema ${M.meta.schema} · rev ${M.meta.rev} · ${M.nodes.length} nós, ${M.links.length} ligações. ${M.meta.team}`;
  if (UI.view === 'connections') { drawGraph(); if (!RO) { RO = new ResizeObserver(() => { if (UI.view === 'connections') drawGraph(); }); } RO.disconnect(); RO.observe($('#graph')); }
}
function go(view, push = true) { if (!VIEWS.includes(view)) view = 'ecosystem'; UI.view = view; if (push && location.hash !== '#' + view) { try { history.replaceState(null, '', '#' + view); } catch (e) { location.hash = view; } } render(); window.scrollTo({ top:0 }); }

/* ---------- ficha ---------- */
let cur = null, lastFocus = null;
function openNode(id, edit) {
  const n = NODE[id]; if (!n) return; cur = id; if ($('#drawer').hidden) lastFocus = document.activeElement;
  $('#dpath').textContent = [...anc(id).map(a => a.name), n.name].join(' / ');
  $('#dcontent').innerHTML = edit ? editHtml(n) : viewHtml(n);
  $('#drawer').hidden = false; $('#scrim').hidden = false; $('#drawer').scrollTop = 0;
  (edit ? $('#dcontent input') : $('#dclose')).focus();
}
function closeDrawer() { $('#drawer').hidden = true; $('#scrim').hidden = true; cur = null; if (lastFocus && document.contains(lastFocus)) lastFocus.focus(); }
const ul = a => a && a.length ? `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="mute small">—</p>';
function viewHtml(n) {
  const c = pcol(n.id); const k = kids(n.id);
  const ins = M.links.filter(l => l.to === n.id), outs = M.links.filter(l => l.from === n.id);
  const exps = M.experiments.filter(x => (x.nodes || []).includes(n.id));
  const lo = (M.legacy?.opportunities || []).filter(o => (n.legacy || []).includes(o.id));
  const sec = (t, b) => `<section class="dsec"><h4>${t}</h4>${b}</section>`;
  return `<div class="dh" style="background:${c};color:${fg(c)}"><span class="small">${esc(lab('type', n.type))} · ${esc(NODE[rootOf(n.id)]?.name || '')}</span><h2>${esc(n.name)}</h2><p>${esc(n.line)}</p>
   <div class="tags">${rtag(n.reality)}${htag(n.horizon)}<span class="tag">${esc(lab('maturity', n.maturity))}</span></div>${stars(n.priority, n.id)}</div>
  <div class="dacts"><button class="btn dark" data-edit="${esc(n.id)}">${ico('edit', 1)} Editar</button><button class="btn" data-addchild="${esc(n.id)}">${ico('plus', 1)} Componente dentro</button><button class="btn" data-newlink="${esc(n.id)}">${ico('link', 1)} Ligar</button>
   ${k.length ? `<button class="btn" data-drill="${esc(n.id)}" data-close="1">${ico('arrow', 1)} Abrir no mapa</button>` : ''}</div>
  ${sec('Propósito', n.purpose ? `<p>${esc(n.purpose)}</p>` : '<p class="mute small">—</p>')}
  <div class="cols2">${sec('Público', ul(n.audience))}${sec('Responsáveis', `<p><b>${esc(n.owner || 'A definir')}</b></p>${ul(n.responsibilities)}`)}</div>
  ${sec('Oportunidades', ul(n.opportunities))}${sec('Ofertas', ul(n.offers))}
  ${sec('Hipótese de receita', n.revenue ? `<p>${esc(n.revenue)}</p>` : '<p class="mute small">—</p>')}
  ${sec('Dependências', n.dependencies.length ? `<div class="chips">${n.dependencies.map(d => `<span class="chip ro">${NODE[d] ? rmark(NODE[d].reality) : ''}${nbtn(d)}</span>`).join('')}</div>` : '<p class="mute small">—</p>')}
  ${sec('Maturidade e evidências', `<p class="small">Estado: <b>${esc(lab('reality', n.reality))}</b> · Validação: <b>${esc(lab('maturity', n.maturity))}</b></p>${(n.evidence || []).map(e => `<div class="lrow"><span class="ev ev-${esc(e.cls)}">${esc(e.cls)}</span><span>${esc(e.text)}</span></div>`).join('') || '<p class="mute small">Sem evidência registada.</p>'}`)}
  ${sec('Próximos passos', ul(n.next))}
  ${n.notes ? sec('Notas', `<p>${esc(n.notes)}</p>`) : ''}
  ${k.length ? sec(`Dentro · ${k.length}`, k.map(x => `<div class="lrow">${rmark(x.reality)}${nbtn(x.id)}<span class="tiny mute">${esc(lab('horizon', x.horizon))}</span></div>`).join('')) : ''}
  ${sec(`Ligações · ${ins.length + outs.length}`, [...outs, ...ins].map(linkRow).join('') || '<p class="mute small">—</p>')}
  ${exps.length ? sec('Experimentos', exps.map(x => `<div class="lrow"><b>${esc(x.name)}</b><span class="tag">${esc(lab('expStatus', x.status))}</span></div>`).join('')) : ''}
  ${lo.length ? sec('Do Opportunity Map v1.0', lo.map(o => `<div class="lrow"><b>${esc(o.name)}</b><span class="tiny mute">${esc(o.problem)}</span></div>`).join('')) : ''}
  <section class="dsec"><h4>Organizar</h4><div class="f"><label for="mvp">Mover para dentro de</label><select id="mvp" data-reparent="${esc(n.id)}">${parentOptions(n)}</select></div>
   <div class="dacts"><button class="btn sm" data-order="-1">${ico('up', 1)} Subir</button><button class="btn sm" data-order="1">${ico('down', 1)} Descer</button><button class="btn sm warn" data-del="${esc(n.id)}">${ico('trash', 1)} Excluir</button></div></section>
  <p class="tiny mute">ID estável: ${esc(n.id)}</p>`;
}
function parentOptions(n) {
  const bad = new Set([n.id, ...desc(n.id).map(x => x.id)]);
  const opts = [`<option value="" ${!n.parent ? 'selected' : ''}>Raiz (vira pilar)</option>`];
  const rec = (p, d) => kids(p).forEach(x => { if (bad.has(x.id)) return; opts.push(`<option value="${esc(x.id)}" ${n.parent === x.id ? 'selected' : ''}>${'— '.repeat(d)}${esc(x.name)}</option>`); if (d < 2) rec(x.id, d + 1); });
  rec(null, 0); return opts.join('');
}
const opts = (list, v) => M.vocab[list].map(o => `<option value="${o.id}" ${o.id === v ? 'selected' : ''}>${esc(o.label)}</option>`).join('');
const ta = (id, label, arr, hint) => `<div class="f"><label for="${id}">${label}</label><textarea id="${id}">${esc((arr || []).join('\n'))}</textarea><span class="hint">${hint || 'Um item por linha.'}</span></div>`;
function editHtml(n) {
  return `<h2>Editar ${esc(n.name)}</h2><form id="ef" class="dsec" style="gap:14px">
  <div class="f"><label for="e-name">Nome</label><input id="e-name" value="${esc(n.name)}" required></div>
  <div class="f"><label for="e-line">Frase curta</label><input id="e-line" value="${esc(n.line)}"></div>
  <div class="f"><label for="e-purpose">Propósito</label><textarea id="e-purpose">${esc(n.purpose)}</textarea></div>
  <div class="frow"><div class="f"><label for="e-reality">Existe hoje?</label><select id="e-reality">${opts('reality', n.reality)}</select></div>
   <div class="f"><label for="e-maturity">Validação</label><select id="e-maturity">${opts('maturity', n.maturity)}</select></div>
   <div class="f"><label for="e-horizon">Horizonte</label><select id="e-horizon">${opts('horizon', n.horizon)}</select></div></div>
  <div class="frow"><div class="f"><label for="e-type">Tipo</label><select id="e-type">${opts('type', n.type)}</select></div>
   <div class="f"><label for="e-priority">Prioridade</label><select id="e-priority">${[0, 1, 2, 3].map(i => `<option ${i === n.priority ? 'selected' : ''}>${i}</option>`).join('')}</select></div>
   <div class="f"><label for="e-owner">Responsável</label><input id="e-owner" value="${esc(n.owner)}"></div></div>
  ${ta('e-audience', 'Público', n.audience)}${ta('e-opps', 'Oportunidades', n.opportunities)}${ta('e-offers', 'Ofertas', n.offers)}
  <div class="f"><label for="e-revenue">Hipótese de receita</label><textarea id="e-revenue">${esc(n.revenue)}</textarea></div>
  ${ta('e-resp', 'Responsabilidades', n.responsibilities)}${ta('e-next', 'Próximos passos', n.next)}
  <div class="f"><span class="lb">Dependências</span><div class="chips" id="e-deps">${n.dependencies.map(d => depChip(d)).join('')}</div>
   <label class="sr" for="e-depadd">Adicionar dependência</label><input id="e-depadd" list="dl-nodes" placeholder="Escreva para adicionar uma dependência"><datalist id="dl-nodes">${M.nodes.filter(x => x.id !== n.id).map(x => `<option value="${esc(x.name)}">`).join('')}</datalist></div>
  <div class="f"><span class="lb">Evidências</span><div id="e-ev" style="display:grid;gap:6px">${(n.evidence || []).map(evRow).join('')}</div><div><button type="button" class="btn sm" id="e-evadd">${ico('plus', 1)} Evidência</button></div></div>
  <div class="f"><label for="e-notes">Notas</label><textarea id="e-notes">${esc(n.notes)}</textarea></div>
  <div class="dacts"><button class="btn dark" type="submit">Guardar</button><button class="btn" type="button" data-cancel="${esc(n.id)}">Cancelar</button></div></form>`;
}
const depChip = d => `<span class="chip" data-dep="${esc(d)}">${esc(NODE[d]?.name || d)}<button type="button" data-rmdep="${esc(d)}" aria-label="Remover ${esc(NODE[d]?.name || d)}">${ico('close', 1)}</button></span>`;
const evRow = e => `<div class="evrow"><select aria-label="Classe">${M.vocab.evidenceClass.map(c => `<option ${c.id === e.cls ? 'selected' : ''}>${c.id}</option>`).join('')}</select><input aria-label="Evidência" value="${esc(e.text)}"><input class="src" aria-label="Fonte" value="${esc(e.src || '')}" placeholder="fonte"><button type="button" class="ib" data-rmev aria-label="Remover evidência">${ico('trash', 1)}</button></div>`;
const lines = id => $('#' + id).value.split('\n').map(s => s.trim()).filter(Boolean);
function saveEdit(id) {
  const name = $('#e-name').value.trim(); if (!name) { toast('O nome não pode ficar vazio.'); return; }
  const deps = $$('#e-deps [data-dep]').map(c => c.dataset.dep);
  const ev = $$('#e-ev .evrow').map(r => ({ cls:r.children[0].value, text:r.children[1].value.trim(), src:r.children[2].value.trim() })).filter(e => e.text);
  commit(`Ficha atualizada: ${name}`, () => { Object.assign(NODE[id], { name, line:$('#e-line').value.trim(), purpose:$('#e-purpose').value.trim(), reality:$('#e-reality').value, maturity:$('#e-maturity').value,
    horizon:$('#e-horizon').value, type:$('#e-type').value, priority:+$('#e-priority').value, owner:$('#e-owner').value.trim() || 'A definir', audience:lines('e-audience'), opportunities:lines('e-opps'),
    offers:lines('e-offers'), revenue:$('#e-revenue').value.trim(), responsibilities:lines('e-resp'), next:lines('e-next'), dependencies:deps, evidence:ev, notes:$('#e-notes').value.trim() }); });
  openNode(id);
}

/* ---------- modal ---------- */
function modal(html, onSubmit) {
  $('#mbox').innerHTML = html; $('#modal').hidden = false; const f = $('#mbox form');
  if (f) f.addEventListener('submit', e => { e.preventDefault(); if (onSubmit(f) !== false) closeModal(); });
  ($('#mbox input, #mbox select, #mbox textarea, #mbox button')).focus();
}
function closeModal() { $('#modal').hidden = true; $('#mbox').innerHTML = ''; }
function confirmBox(text, yes, fn) { modal(`<form><h3>${esc(text)}</h3><div class="dacts"><button class="btn warn" type="submit">${esc(yes)}</button><button class="btn" type="button" data-mclose>Cancelar</button></div></form>`, () => { fn(); }); }
function nodeForm(parent) {
  const p = parent ? NODE[parent] : null;
  modal(`<form><h2>${p ? 'Adicionar dentro de ' + esc(p.name) : 'Nova área ou pilar'}</h2>
   <div class="f"><label for="n-name">Nome</label><input id="n-name" required></div>
   <div class="f"><label for="n-line">Frase curta</label><input id="n-line"></div>
   <div class="f"><label for="n-parent">Onde fica</label><select id="n-parent"><option value="">Raiz (novo pilar)</option>${M.nodes.filter(x => anc(x.id).length < 2).map(x => `<option value="${esc(x.id)}" ${x.id === parent ? 'selected' : ''}>${'— '.repeat(anc(x.id).length)}${esc(x.name)}</option>`).join('')}</select></div>
   <div class="frow"><div class="f"><label for="n-type">Tipo</label><select id="n-type">${opts('type', p ? (p.parent ? 'component' : 'area') : 'pillar')}</select></div>
    <div class="f"><label for="n-reality">Existe hoje?</label><select id="n-reality">${opts('reality', 'possibilidade')}</select></div>
    <div class="f"><label for="n-horizon">Horizonte</label><select id="n-horizon">${opts('horizon', 'futuro')}</select></div></div>
   <p class="tiny mute">O resto da ficha (propósito, público, receita, evidências…) edita-se depois de criar.</p>
   <div class="dacts"><button class="btn dark" type="submit">Criar</button><button class="btn" type="button" data-mclose>Cancelar</button></div></form>`, f => {
    const name = $('#n-name').value.trim(); if (!name) return false; const par = $('#n-parent').value || null;
    const id = newId(par ? (rootOf(par) || 'n').slice(0, 4) : 'p', name);
    commit(`Criado: ${name}`, () => M.nodes.push({ id, parent:par, type:$('#n-type').value, name, line:$('#n-line').value.trim(), purpose:'', audience:[], opportunities:[], offers:[], dependencies:[],
      reality:$('#n-reality').value, maturity:'hipotese', horizon:$('#n-horizon').value, priority:0, evidence:[], revenue:'', owner:'A definir', responsibilities:[], next:[], notes:'', legacy:[], icon:'', color:par ? '' : '#DCE5D8', order:kids(par).length }));
    setTimeout(() => openNode(id, true), 0);
  });
}
function linkForm(from, lid) {
  const l = lid ? M.links.find(x => x.id === lid) : null;
  const sel = (id, v) => `<select id="${id}">${M.nodes.map(x => `<option value="${esc(x.id)}" ${x.id === v ? 'selected' : ''}>${esc(NODE[rootOf(x.id)]?.name.replace('Clau ', '') || '')} · ${esc(x.name)}</option>`).join('')}</select>`;
  modal(`<form><h2>${l ? 'Editar ligação' : 'Nova ligação'}</h2>
   <div class="f"><label for="k-from">De</label>${sel('k-from', l ? l.from : from)}</div>
   <div class="f"><label for="k-kind">Tipo</label><select id="k-kind">${M.vocab.linkKind.map(k => `<option value="${k.id}" ${l && l.kind === k.id ? 'selected' : ''}>${esc(k.label)} · ${esc(k.hint)}</option>`).join('')}</select></div>
   <div class="f"><label for="k-to">Para</label>${sel('k-to', l ? l.to : '')}</div>
   <div class="f"><label for="k-label">Como funciona</label><input id="k-label" value="${esc(l ? l.label : '')}"></div>
   <div class="dacts"><button class="btn dark" type="submit">${l ? 'Guardar' : 'Ligar'}</button><button class="btn" type="button" data-mclose>Cancelar</button></div></form>`, () => {
    const a = $('#k-from').value, b = $('#k-to').value; if (a === b) { toast('Escolha duas peças diferentes.'); return false; }
    const v = { from:a, to:b, kind:$('#k-kind').value, label:$('#k-label').value.trim() };
    if (l) commit('Ligação atualizada', () => Object.assign(l, v));
    else commit(`Ligado: ${NODE[a].name} → ${NODE[b].name}`, () => M.links.push({ id:'l-' + Date.now().toString(36), state:'hipotese', ...v }));
    if (cur) setTimeout(() => openNode(cur), 0);
  });
}
function expForm(xid) {
  const x = xid ? M.experiments.find(e => e.id === xid) : { name:'', hypothesis:'', test:'', criterion:'', status:'proposto', nodes:[], result:'' };
  modal(`<form><h2>${xid ? 'Editar experimento' : 'Novo experimento'}</h2>
   <div class="f"><label for="x-name">Nome</label><input id="x-name" value="${esc(x.name)}" required></div>
   <div class="f"><label for="x-h">Hipótese</label><textarea id="x-h">${esc(x.hypothesis)}</textarea></div>
   <div class="f"><label for="x-t">Teste</label><textarea id="x-t">${esc(x.test)}</textarea></div>
   <div class="f"><label for="x-c">Critério de sucesso</label><textarea id="x-c">${esc(x.criterion)}</textarea></div>
   <div class="f"><label for="x-r">Resultado (só fatos observados)</label><textarea id="x-r">${esc(x.result || '')}</textarea></div>
   <div class="f"><label for="x-s">Estado</label><select id="x-s">${opts('expStatus', x.status)}</select></div>
   <div class="f"><label for="x-n">Áreas ligadas</label><select id="x-n" multiple size="8">${M.nodes.filter(n => n.type === 'area' || isTop(n)).map(n => `<option value="${esc(n.id)}" ${(x.nodes || []).includes(n.id) ? 'selected' : ''}>${esc(n.name)}</option>`).join('')}</select><span class="hint">Ctrl/⌘ + clique para escolher várias.</span></div>
   <div class="dacts"><button class="btn dark" type="submit">Guardar</button>${xid ? `<button class="btn warn" type="button" data-delexp="${esc(xid)}">Excluir</button>` : ''}<button class="btn" type="button" data-mclose>Cancelar</button></div></form>`, () => {
    const name = $('#x-name').value.trim(); if (!name) return false;
    const v = { name, hypothesis:$('#x-h').value.trim(), test:$('#x-t').value.trim(), criterion:$('#x-c').value.trim(), result:$('#x-r').value.trim(), status:$('#x-s').value, nodes:[...$('#x-n').selectedOptions].map(o => o.value) };
    if (xid) commit(`Experimento atualizado: ${name}`, () => Object.assign(x, v)); else commit(`Experimento criado: ${name}`, () => M.experiments.push({ id:'x-' + slug(name), src:'', ...v }));
  });
}

/* ---------- exportação ---------- */
function toMarkdown() {
  const o = [`# ${M.meta.title}`, '', `Versão ${M.meta.version} · rev ${M.meta.rev} · exportado em ${new Date().toLocaleString('pt-BR')}`, '', `> ${M.meta.thesis}`, '', `**Foco recomendado (hipótese):** ${M.meta.focusNow}`, '', `**Equipa:** ${M.meta.team}`, '',
    '**Legenda de estado:** ' + M.vocab.reality.map(r => `${r.label} (${r.hint})`).join('; '), ''];
  const li = (t, a) => a && a.length ? [`- **${t}:**`, ...a.map(x => `  - ${x}`)] : [];
  const rec = (n, d) => { const h = '#'.repeat(Math.min(d + 2, 6));
    o.push(`${h} ${n.name}`, '', `\`${n.id}\` · ${lab('type', n.type)} · **${lab('reality', n.reality)}** · ${lab('maturity', n.maturity)} · ${lab('horizon', n.horizon)} · prioridade ${n.priority}/3`, '', n.line, '');
    if (n.purpose) o.push(`- **Propósito:** ${n.purpose}`);
    o.push(...li('Público', n.audience), ...li('Oportunidades', n.opportunities), ...li('Ofertas', n.offers));
    if (n.dependencies.length) o.push(`- **Dependências:** ${n.dependencies.map(d => NODE[d]?.name || d).join(', ')}`);
    if (n.evidence?.length) o.push('- **Evidências:**', ...n.evidence.map(e => `  - [${e.cls}] ${e.text}${e.src ? ` (${e.src})` : ''}`));
    if (n.revenue) o.push(`- **Hipótese de receita:** ${n.revenue}`);
    o.push(`- **Responsável:** ${n.owner || 'A definir'}`, ...li('Responsabilidades', n.responsibilities), ...li('Próximos passos', n.next));
    if (n.notes) o.push(`- **Notas:** ${n.notes}`);
    const sup = M.links.filter(l => l.kind === 'suporta' && l.to === n.id).map(l => NODE[l.from]?.name).filter(Boolean);
    if (sup.length) o.push(`- **Suportado por:** ${sup.join(', ')}`);
    o.push(''); kids(n.id).forEach(k => rec(k, d + 1)); };
  o.push('## Mapa do ecossistema', ''); kids(null).forEach(n => rec(n, 1));
  o.push('## Ligações', '', '| De | Tipo | Para | Como |', '|---|---|---|---|', ...M.links.filter(l => l.kind !== 'suporta').map(l => `| ${NODE[l.from]?.name} | ${lab('linkKind', l.kind)} | ${NODE[l.to]?.name} | ${l.label || ''} |`), '');
  o.push('## Jornada', '', ...M.journey.paths.flatMap(p => [`### ${p.name}`, '', p.who, '', ...M.journey.stages.filter(s => p.steps[s.id]).map(s => `- **${s.name}:** ${p.steps[s.id].map(id => NODE[id]?.name).join(', ')}`), '']));
  o.push('## Modelo de negócio', '', '| Pilar | Fluxo | Modelo | Quem paga | Preço (hipótese) | Estado |', '|---|---|---|---|---|---|', ...M.streams.map(s => `| ${NODE[s.pillar]?.name || s.pillar} | ${s.name} | ${s.model} | ${s.payer} | ${s.price} | ${lab('reality', s.state)} |`), '');
  o.push('## Experimentos', '', ...M.experiments.flatMap(x => [`### ${x.name} (${lab('expStatus', x.status)})`, '', `- **Hipótese:** ${x.hypothesis}`, `- **Teste:** ${x.test}`, `- **Critério:** ${x.criterion}`, ...(x.result ? [`- **Resultado:** ${x.result}`] : []), `- **Áreas:** ${(x.nodes || []).map(id => NODE[id]?.name).join(', ')}`, '']));
  o.push('## Fontes', '', ...(M.sources || []).map(s => `- ${s.title} (${s.date})`), '');
  return o.join('\n');
}
let DL = null;
async function save(filename, text, type) {
  if (DL) { try { await DL.save({ filename, data:new Blob([text], { type }) }); toast('Arquivo enviado para download.'); return; } catch (e) {} }
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = filename; document.body.appendChild(a); a.click(); a.remove(); } catch (e) {}
  modal(`<div><h2>${esc(filename)}</h2><p class="small mute">Se o download não começou, copie o conteúdo.</p></div><textarea class="code" readonly id="cp">${esc(text)}</textarea><div class="dacts"><button class="btn dark" data-copy>Copiar</button><button class="btn" data-mclose>Fechar</button></div>`);
}
const stamp = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function exportJson() { const out = clone(M); out.meta.exportedAt = new Date().toISOString(); return JSON.stringify(out, null, 1); }
function importJson(text) {
  let d; try { d = JSON.parse(text); } catch (e) { toast('Arquivo não é JSON válido.'); return; }
  if (!d || !d.meta || d.meta.schema !== SEED.meta.schema || !Array.isArray(d.nodes) || !Array.isArray(d.links)) { toast('Este JSON não segue o schema ' + SEED.meta.schema + '.'); return; }
  const ids = new Set(d.nodes.map(n => n.id)); if (ids.size !== d.nodes.length) { toast('JSON com IDs repetidos.'); return; }
  commit(`Importado: ${d.nodes.length} nós`, () => { M = { ...clone(SEED), ...d, vocab:d.vocab || SEED.vocab, log:d.log || [] }; });
}

/* ---------- publicar para o time (capability artifact) ---------- */
let ART = null;
async function publishShared() {
  if (!ART || !PRISTINE) return;
  const next = clone(M); next.meta.rev = (M.meta.rev || 1) + 1; next.meta.publishedAt = new Date().toISOString();
  const json = JSON.stringify(next).replace(/</g, '\\u003c');
  const html = PRISTINE.replace(/(<script type="application\/json" id="seed"[^>]*>)[\s\S]*?(<\/script>)/, (m, a, b) => a + json + b);
  if (html === PRISTINE) { toast('Não consegui montar a página.'); return; }
  $('#publish').disabled = true; toast('Publicando…');
  try { await ART.publish(html); dirty = false; try { localStorage.removeItem(KEY); } catch (e) {} }
  catch (e) { const c = String(e && (e.code || e.message || e)); toast(/conflict/i.test(c) ? 'Alguém publicou antes; a página vai recarregar com essa versão. Seu rascunho continua guardado neste navegador.' : /not_(granted|writer)/.test(c) ? 'Você só tem leitura neste mapa. Exporte o JSON e envie a quem edita.' : 'Não foi possível publicar agora.'); }
  finally { $('#publish').disabled = false; }
}

/* ---------- toast ---------- */
let tt; function toast(t) { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(tt); tt = setTimeout(() => el.hidden = true, 3600); }

/* ---------- busca ---------- */
function search(q) {
  const box = $('#sres'); q = q.trim().toLowerCase(); if (!q) { box.hidden = true; return; }
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); const nq = norm(q);
  const hits = M.nodes.map(n => { const hay = norm([n.name, n.line, n.purpose, ...(n.offers || []), ...(n.opportunities || []), n.notes, n.revenue].join(' ')); const s = norm(n.name).includes(nq) ? 2 : hay.includes(nq) ? 1 : 0; return [s, n]; }).filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 14);
  box.innerHTML = hits.length ? hits.map(([, n]) => `<button data-open="${esc(n.id)}" data-sclose="1">${rmark(n.reality)}<span><b>${esc(n.name)}</b><br><span class="tiny mute">${esc([...anc(n.id).map(a => a.name)].join(' / ') || lab('type', n.type))}</span></span></button>`).join('') : '<p class="small mute" style="padding:10px">Nada encontrado.</p>';
  box.hidden = false;
}

/* ---------- eventos ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('button, [data-tile], .gn'); if (!t) { if (!e.target.closest('.menu')) $('#expmenu').hidden = true; if (!e.target.closest('.search')) $('#sres').hidden = true; return; }
  const d = t.dataset;
  if (t.matches('.tabs [role=tab]')) return go(d.view);
  if (d.real) { UI.real.has(d.real) ? UI.real.delete(d.real) : UI.real.add(d.real); if (!UI.real.size) UI.real.add(d.real); return render(); }
  if (d.star) { const n = NODE[d.star], v = +d.v; return commit(`Prioridade de ${n.name}: ${n.priority === v ? 0 : v}`, () => n.priority = n.priority === v ? 0 : v), (cur === n.id && !$('#drawer').hidden ? openNode(n.id) : 0); }
  if ('drill' in d) { UI.focus = d.drill || null; UI.tree = false; if (d.close) closeDrawer(); return go('ecosystem'); }
  if (d.tile) { const n = NODE[d.tile]; if (kids(n.id).length) { UI.focus = n.id; return go('ecosystem'); } return openNode(n.id); }
  if (d.open) { if (d.sclose) { $('#sres').hidden = true; $('#q').value = ''; } return openNode(d.open); }
  if (d.g) { if (UI.gsel === d.g) return openNode(d.g); UI.gsel = d.g; return render(); }
  if ('gsel' in d) { UI.gsel = null; return render(); }
  if (d.tree) { UI.tree = d.tree === '1'; return render(); }
  if (d.treeall) { $$('.tree details').forEach(x => x.open = d.treeall === '1'); return; }
  if (d.path) { UI.path = d.path; return go('journey'); }
  if (d.kind) { UI.kinds.has(d.kind) ? UI.kinds.delete(d.kind) : UI.kinds.add(d.kind); return render(); }
  if (d.flevel) { UI.flevel = d.flevel; return render(); }
  if (d.fpillar) { UI.fpillar = d.fpillar; return render(); }
  if ('kcol' in d) { UI.kcol = d.kcol || null; return render(); }
  if (d.evcls) { UI.evcls = d.evcls; return render(); }
  if (d.sup) { const [a, b] = d.sup.split('|'); const i = M.links.findIndex(l => l.kind === 'suporta' && l.from === a && l.to === b);
    return commit(i >= 0 ? `${NODE[a].name} deixou de suportar ${NODE[b].name}` : `${NODE[a].name} suporta ${NODE[b].name}`, () => { if (i >= 0) M.links.splice(i, 1); else M.links.push({ id:'l-' + Date.now().toString(36), from:a, to:b, kind:'suporta', label:'', state:'hipotese' }); }); }
  if (d.edit) return openNode(d.edit, true);
  if (d.cancel) return openNode(d.cancel);
  if (d.addchild) { closeDrawer(); return nodeForm(d.addchild); }
  if ('newlink' in d) return linkForm(d.newlink || UI.gsel || '');
  if (d.editlink) return linkForm('', d.editlink);
  if (d.dellink) { const l = M.links.find(x => x.id === d.dellink); return confirmBox(`Apagar a ligação ${NODE[l.from]?.name} → ${NODE[l.to]?.name}?`, 'Apagar', () => { commit('Ligação apagada', () => M.links = M.links.filter(x => x.id !== l.id)); if (cur) openNode(cur); }); }
  if (d.order) { const n = NODE[cur]; const sib = kids(n.parent).slice(); const i = sib.indexOf(n), j = i + +d.order; if (j < 0 || j >= sib.length) return; commit(`Ordem alterada: ${n.name}`, () => { sib.splice(i, 1); sib.splice(j, 0, n); sib.forEach((x, k) => x.order = k); }); return openNode(cur); }
  if (d.del) { const n = NODE[d.del]; const sub = desc(n.id); return confirmBox(`Excluir ${n.name}${sub.length ? ` e ${sub.length} itens dentro` : ''}? As ligações também saem. Dá para desfazer.`, 'Excluir', () => {
    const gone = new Set([n.id, ...sub.map(x => x.id)]); closeDrawer(); if (gone.has(UI.focus)) UI.focus = n.parent;
    commit(`Excluído: ${n.name}`, () => { M.nodes = M.nodes.filter(x => !gone.has(x.id)); M.links = M.links.filter(l => !gone.has(l.from) && !gone.has(l.to)); M.nodes.forEach(x => x.dependencies = x.dependencies.filter(dd => !gone.has(dd))); }); }); }
  if (d.rmdep !== undefined && d.rmdep) { t.closest('.chip').remove(); return; }
  if ('rmev' in d) { t.closest('.evrow').remove(); return; }
  if (t.id === 'e-evadd') { $('#e-ev').insertAdjacentHTML('beforeend', evRow({ cls:'H', text:'', src:'' })); $('#e-ev .evrow:last-child input').focus(); return; }
  if (d.newexp) return expForm();
  if (d.editexp) return expForm(d.editexp);
  if (d.delexp) { closeModal(); return confirmBox('Excluir este experimento?', 'Excluir', () => commit('Experimento excluído', () => M.experiments = M.experiments.filter(x => x.id !== d.delexp))); }
  if ('mclose' in d) return closeModal();
  if ('copy' in d) { const v = $('#cp').value; navigator.clipboard?.writeText(v).then(() => toast('Copiado.'), () => { $('#cp').select(); toast('Selecionado: use Ctrl/⌘+C.'); }); return; }
  if (t.id === 'dclose') return closeDrawer();
  if (t.id === 'undo') return doUndo();
  if (t.id === 'newnode') return nodeForm(UI.view === 'ecosystem' ? UI.focus : null);
  if (t.id === 'publish') return publishShared();
  if (t.id === 'expbtn') { const m = $('#expmenu'); m.hidden = !m.hidden; t.setAttribute('aria-expanded', !m.hidden); return; }
  if (d.exp) { $('#expmenu').hidden = true;
    if (d.exp === 'json') return save(`clau-ecosystem-${stamp()}.json`, exportJson(), 'application/json');
    if (d.exp === 'md') return save(`clau-ecosystem-${stamp()}.md`, toMarkdown(), 'text/markdown');
    if (d.exp === 'import') return $('#impfile').click();
    if (d.exp === 'reset') return confirmBox('Descartar as edições locais e voltar à versão publicada?', 'Restaurar', () => { undo.push(JSON.stringify(M)); M = clone(SEED); dirty = false; try { localStorage.removeItem(KEY); } catch (e) {} UI.focus = null; render(); toast('Versão publicada restaurada. Dá para desfazer.'); }); }
});
document.addEventListener('submit', e => { if (e.target.id === 'ef') { e.preventDefault(); saveEdit(cur); } });
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.move && t.value) { const n = NODE[t.dataset.move]; return commit(`${n.name} → ${lab('horizon', t.value)}`, () => n.horizon = t.value); }
  if (t.dataset.reparent !== undefined) { const n = NODE[t.dataset.reparent], p = t.value || null; return commit(`${n.name} movido para ${p ? NODE[p].name : 'a raiz'}`, () => { n.parent = p; n.order = kids(p).length; if (!p && !n.color) n.color = '#DCE5D8'; }), openNode(n.id); }
  if (t.id === 'e-depadd') { const n = M.nodes.find(x => x.name === t.value); if (n && !$(`#e-deps [data-dep="${CSS.escape(n.id)}"]`)) $('#e-deps').insertAdjacentHTML('beforeend', depChip(n.id)); t.value = ''; }
  if (t.id === 'impfile' && t.files[0]) { const r = new FileReader(); r.onload = () => importJson(String(r.result)); r.readAsText(t.files[0]); t.value = ''; }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('#modal').hidden) return closeModal(); if (!$('#drawer').hidden) return closeDrawer(); $('#sres').hidden = true; $('#expmenu').hidden = true; }
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
  if (e.key === '/' && !typing) { e.preventDefault(); $('#q').focus(); }
  if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !typing) { e.preventDefault(); doUndo(); }
  if ((e.key === 'Enter' || e.key === ' ') && (e.target.matches('[data-tile]') || e.target.matches('.gn'))) { e.preventDefault(); e.target.click(); }
  if (e.target.matches('.tabs [role=tab]') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { const i = VIEWS.indexOf(UI.view) + (e.key === 'ArrowRight' ? 1 : -1); go(VIEWS[(i + VIEWS.length) % VIEWS.length]); $(`.tabs [data-view=${UI.view}]`).focus(); }
});
$('#q').addEventListener('input', e => search(e.target.value));
$('#q').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const b = $('#sres button'); if (b) b.click(); } if (e.key === 'ArrowDown') { const b = $('#sres button'); if (b) { e.preventDefault(); b.focus(); } } });
$('#scrim').addEventListener('click', closeDrawer);
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
// arrastar no Foco
let dragId = null;
document.addEventListener('dragstart', e => { const c = e.target.closest?.('[data-drag]'); if (!c) return; dragId = c.dataset.drag; c.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', dragId); } catch (x) {} });
document.addEventListener('dragend', () => { dragId = null; $$('.dragging,.over').forEach(x => x.classList.remove('dragging', 'over')); });
document.addEventListener('dragover', e => { const c = e.target.closest?.('[data-col]'); if (c && dragId) { e.preventDefault(); $$('.col.over').forEach(x => x !== c && x.classList.remove('over')); c.classList.add('over'); } });
document.addEventListener('drop', e => { const c = e.target.closest?.('[data-col]'); if (!c || !dragId) return; e.preventDefault(); const n = NODE[dragId], h = c.dataset.col; dragId = null; if (n && n.horizon !== h) commit(`${n.name} → ${lab('horizon', h)}`, () => n.horizon = h); else render(); });
window.addEventListener('hashchange', () => { const v = location.hash.slice(1); if (VIEWS.includes(v) && v !== UI.view) go(v, false); });
// ícones do shell
$$('[data-i]').forEach(el => el.insertAdjacentHTML('afterbegin', ico(el.dataset.i, el.dataset.s)));

/* ---------- arranque ---------- */
load(); index();
UI.view = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'ecosystem';
render();
if (window.claude && typeof window.claude.use === 'function') {
  try { window.claude.use('downloads').then(n => { DL = n; }).catch(() => {}); } catch (e) {}
  try { window.claude.use('artifact').then(a => { if (a && typeof a.publish === 'function' && PRISTINE) { ART = a; $('#publish').hidden = false; } }).catch(() => {}); } catch (e) {}
}
window.__eco = { get M() { return M; }, toMarkdown, exportJson, importJson, go };
}
