/* V4 · Explorar (barrios, locales, franquicias), neighbourhood profile and franchise sheet.
   Observed numbers only, with year and source. No ranking, no demand, no availability. */
import { useState } from 'react'
import { Ill } from '../components/Kit'
import { UniversalSearch } from '../components/Search'
import { Crumbs, Fict } from '../components/ui'
import { BARRIOS, BARRIOS_SOURCE, CASES, DISTRICTS, FEATURED, LAST, barrioBySlug, barriosOf, composition, conceptSupply, conditions, fmt, pct, synthesis, type Barrio, type Year } from '../data/barrios'
import { FRANCHISES, franchiseById, type FranchiseConcept } from '../data/franchises'
import { CONCEPTS, isConcept, parcelById, type ConceptId } from '../data/model'
import { MATCH, matchFranchise, type MatchAssessment } from '../engine/match'
import { useStore } from '../store'
import { useStartAnalysis } from './Home'

const TABS = [['barrios', 'Barrios'], ['locales', 'Locales'], ['franquicias', 'Franquicias']] as const
const YEARS: Year[] = [2016, 2019, 2022, 2024]

function ConceptFilter() {
  const { p, d } = useStore()
  return (
    <label className="inline-sel filter small">Qué quieres abrir:{' '}
      <select value={p.explore.concept ?? ''} onChange={e => d({ t: 'exploreConcept', c: isConcept(e.target.value) ? e.target.value : null })}>
        <option value="">Cualquier negocio</option>
        {Object.values(CONCEPTS).map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
      </select>
    </label>
  )
}

export function Explore({ route }: { route: string }) {
  const tab = (route.split('-')[1] ?? 'barrios') as (typeof TABS)[number][0]
  return (
    <main id="main" tabIndex={-1} className="band explore">
      <h1>Explorar</h1>
      <div className="ex-search"><UniversalSearch id="q-ex" examples={false} /></div>
      <div className="ex-bar">
        <nav className="tabs4" aria-label="Qué explorar">{TABS.map(([k, l]) => <a key={k} href={'#explorar-' + k} aria-current={tab === k ? 'page' : undefined}>{l}</a>)}</nav>
        {tab !== 'locales' && <ConceptFilter />}
      </div>
      {tab === 'barrios' && <BarrioList />}
      {tab === 'locales' && <LocalesList />}
      {tab === 'franquicias' && <FranchiseList />}
    </main>
  )
}

function BarrioCard({ b, alias }: { b: Barrio; alias?: string }) {
  const { p } = useStore()
  const a = b.years[LAST], c = p.explore.concept
  const sup = c ? conceptSupply(b, c) : null
  return (
    <li className="bx-card">
      <a href={'#barrio-' + b.slug}>
        <span className="bx-name">{alias ?? b.name}</span>
        <span className="small muted">{alias && alias !== b.name ? `${b.name} · ` : ''}{b.district}</span>
        <span className="bx-facts small"><b>{fmt(a.total)}</b> locales en planta baja</span>
        <span className="small"><b>{pct(a.food, a.total)} %</b> restauración y bares</span>
        <span className="small"><b>{fmt(a.vacant)}</b> vacíos</span>
        {sup && <span className="bx-facts small">Para {CONCEPTS[c!].short.toLowerCase()}: {fmt(sup.n ?? 0)} {sup.groups} observados</span>}
        <span className="bx-src small muted">Censo municipal {LAST}</span>
      </a>
    </li>
  )
}

function BarrioList() {
  const [q, setQ] = useState('')
  const [dist, setDist] = useState('')
  const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  const list = BARRIOS.filter(b => (!dist || b.district === dist) && (!q || norm(b.name).includes(norm(q)))).sort((x, y) => x.slug.localeCompare(y.slug, 'es'))
  return (
    <>
      <section aria-labelledby="bf-h" className="ex-sec">
        <h2 id="bf-h">Para empezar</h2>
        <ul className="bx-grid">{FEATURED.map(f => <BarrioCard key={f.slug} b={barrioBySlug(f.slug)!} alias={f.alias} />)}</ul>
      </section>
      <section aria-labelledby="ba-h" className="ex-sec">
        <div className="sec-head"><h2 id="ba-h">Todos los barrios ({BARRIOS.length})</h2>
          <div className="row small">
            <label className="sr" htmlFor="bq">Filtrar barrios por nombre</label><input id="bq" className="sm-input" value={q} onChange={e => setQ(e.target.value)} placeholder="Filtrar por nombre" />
            <label className="sr" htmlFor="bd">Distrito</label><select id="bd" className="sm-input" value={dist} onChange={e => setDist(e.target.value)}><option value="">Todos los distritos</option>{DISTRICTS.map(x => <option key={x}>{x}</option>)}</select>
          </div></div>
        {list.length === 0 ? <p className="note">Ningún barrio coincide con «{q}».</p> : <ul className="bx-list">{list.map(b => <li key={b.slug}><a href={'#barrio-' + b.slug}><b>{b.name}</b> <span className="muted small">{b.district} · {fmt(b.years[LAST].total)} locales en {LAST}</span></a></li>)}</ul>}
        <p className="small muted">Lista por defecto: el mapa por barrios llegará cuando tengamos los límites oficiales incorporados. {BARRIOS_SOURCE}.</p>
      </section>
    </>
  )
}

function LocalesList() {
  const { p } = useStore()
  const start = useStartAnalysis()
  return (
    <section className="ex-sec" aria-labelledby="lc-h">
      <h2 id="lc-h">Locales para investigar</h2>
      <p className="note">Clau no publica anuncios ni tiene acceso autorizado a portales. Aquí tienes casos para investigar y dos formas de traer los tuyos: una dirección o el enlace de un anuncio.</p>
      <ul className="lx-grid">
        <li className="lx-card"><p className="kicker">el Clot · dirección real</p><h3>Consell de Cent 621</h3><p className="small">Caso de estudio con Catastro e informe urbanístico. El censo anotó hostelería en 2016, 2019 y 2022 y un local vacío en alquiler en 2024. No es un anuncio.</p><button className="link" onClick={() => start('cc621', p.explore.concept)}>Analizar local</button></li>
        <li className="lx-card"><p className="kicker"><Fict>Ficticio</Fict></p><h3>Carrer de la Mostra 14</h3><p className="small">Inventado para probar comparaciones: 82 m², alquiler pedido de 1.900 €/mes.</p><button className="link" onClick={() => start('fic01', p.explore.concept)}>Analizar local</button></li>
        <li className="lx-card lx-link"><p className="kicker">Tu anuncio</p><h3>Pega el enlace</h3><p className="small">Guardamos la fuente y la fecha; los datos los escribes tú.</p><a href="#importar">Pegar enlace</a></li>
        <li className="lx-card lx-link"><p className="kicker">Tu dirección</p><h3>Analiza una dirección</h3><p className="small">Cualquier dirección de Barcelona con locales en planta baja.</p><a href="#analizar">Analizar una dirección</a></li>
      </ul>
      <p className="small muted">Un local vacío en el censo es una observación de ese año, no un local disponible hoy.</p>
    </section>
  )
}

function FranchiseCard({ f, m }: { f: FranchiseConcept; m?: MatchAssessment | null }) {
  return (
    <li className="fr-card">
      <p className="kicker"><Fict>Franquicia ficticia</Fict></p>
      <h3><a href={'#franquicia-' + f.id}>{f.name}</a></h3>
      <p className="small">{f.summary}</p>
      <dl className="fr-kv small"><div><dt>Inversión ilustrativa</dt><dd>{fmt(f.investment.min)}–{fmt(f.investment.max)} €</dd></div><div><dt>Superficie</dt><dd>{f.surface.min}–{f.surface.max} m²</dd></div><div><dt>Territorio</dt><dd>{f.territory}</dd></div></dl>
      {m && <p className={'fr-state m-' + m.state}><b>{MATCH[m.state].label}</b><span className="small"> · {m.criteria.filter(c => c.state === 'incompatible')[0]?.text ?? `Lagunas: ${m.criteria.filter(c => c.state === 'desconocido').map(c => c.label.toLowerCase()).join(', ')}.`}</span></p>}
      <a className="small" href={'#franquicia-' + f.id}>Ver requisitos</a>
    </li>
  )
}

function FranchiseList() {
  const { p, d, ready } = useStore()
  const c = p.explore.concept
  const list = c ? FRANCHISES.filter(f => f.concept === c) : FRANCHISES
  return (
    <section className="ex-sec" aria-labelledby="fr-h">
      <h2 id="fr-h">Franquicias</h2>
      <p className="note">Una franquicia es un modelo de negocio, no un local. Estos tres perfiles son <b>ficticios</b>: sirven para ver cómo Clau cruzaría sus requisitos con un local. No hay marcas, cánones, territorios ni disponibilidad reales.</p>
      {list.length === 0 ? <p className="small">Ningún perfil de ejemplo para este concepto. <button className="link sm" onClick={() => d({ t: 'exploreConcept', c: null })}>Quitar el filtro</button></p>
        : <ul className="fr-grid">{list.map(f => <FranchiseCard key={f.id} f={f} m={ready && p.loc ? matchFranchise(p, f.id) : null} />)}</ul>}
      {p.loc && ready && <p className="small muted">Compatibilidad calculada con el local de tu análisis: {parcelById(p.loc.parcel_id)?.label}.</p>}
    </section>
  )
}

/* ---------- Barrio profile ---------- */
export function BarrioView({ slug }: { slug: string }) {
  const { p, d } = useStore()
  const b = barrioBySlug(slug)
  const start = useStartAnalysis()
  const [year, setYear] = useState<Year>(LAST)
  if (!b) return (
    <main id="main" tabIndex={-1} className="band barrio">
      <Crumbs items={[['Explorar', 'explorar-barrios'], ['Barrio no encontrado', null]]} />
      <div className="empty"><Ill id="missing" size={104} /><h1>No encontramos ese barrio</h1><p>Puede que el enlace sea antiguo. Busca otro o mira la lista completa.</p><a className="btn warm" href="#explorar-barrios">Ver todos los barrios</a></div>
    </main>
  )
  const a = b.years[year], saved = p.saved.barrios.includes(b.slug)
  const cases = CASES[b.slug] ?? []
  const c = p.explore.concept
  const feat = FEATURED.find(f => f.slug === b.slug)
  const neighbours = barriosOf(b.district).filter(x => x.slug !== b.slug)
  const comp = composition(b, year).slice(0, 8)
  const max = Math.max(...comp.map(x => x.n), 1)
  return (
    <main id="main" tabIndex={-1} className="band barrio">
      <Crumbs items={[['Explorar', 'explorar-barrios'], ['Barrios', 'explorar-barrios'], [b.name, null]]} />
      <header className="bh">
        <div>
          <p className="kicker">Barrio · distrito de {b.district}</p>
          <h1>{b.name}</h1>
          {feat && feat.alias !== b.name && <p className="small muted">Conocido como {feat.alias}.</p>}
          <p className="lead">{synthesis(b)}</p>
          <p className="small muted">{BARRIOS_SOURCE}. Cuenta registros del censo, no negocios abiertos hoy.</p>
          <div className="row">
            {cases.length ? <a className="btn warm" href="#explorar-locales">Explorar locales de este barrio</a>
              : <a className="btn warm" href="#idea" onClick={() => d({ t: 'zone', v: b.name })}>Definir qué local necesito</a>}
            <button className="btn ghost" aria-pressed={saved} onClick={() => d({ t: 'save', kind: 'barrios', id: b.slug })}>{saved ? 'Barrio guardado' : 'Guardar barrio'}</button>
          </div>
        </div>
        <span className="tile bh-art" style={{ background: '#EEEAE2' }} aria-hidden="true"><Ill id="urbanGrid" size={150} /></span>
      </header>
      {p.listing && !p.listing.parcel_id && p.listing.zone_slug === b.slug && <p className="origin small" role="status"><b>Anuncio guardado</b>{p.listing.portal ? ` · ${p.listing.portal}` : ''}: la dirección es aproximada. <a href="#analizar">Escribe la calle y el número</a> para analizar el local; lo vincularemos a este anuncio.</p>}

      <section className="b-sec" aria-labelledby="bc-h">
        <div className="sec-head"><h2 id="bc-h">Composición comercial</h2>
          <div className="seg small" role="group" aria-label="Año del censo">{YEARS.map(y => <button key={y} aria-pressed={y === year} onClick={() => setYear(y)}>{y}</button>)}</div></div>
        {year === 2016 && <p className="note small">2016 usa otra taxonomía: restauración y bares aparecen agregados y no se separan por tipo.</p>}
        <ul className="bars">{comp.map(x => <li key={x.g}><span className="bl">{x.label}</span><span className="bb" aria-hidden="true"><span style={{ width: (x.n / max * 100) + '%' }} className={x.g === 'vacio' ? 'v' : ''} /></span><span className="bn">{fmt(x.n)} <span className="muted">({x.pct} %)</span></span></li>)}</ul>
        <p className="small muted">Total {year}: {fmt(a.total)} registros en planta baja. Grupos según el nombre de la actividad en el censo de ese año.</p>
      </section>

      <section className="b-sec" aria-labelledby="be-h">
        <h2 id="be-h">Evolución observada</h2>
        <div className="tbl-wrap"><table className="tbl"><caption className="sr">Registros del censo por año en {b.name}</caption>
          <thead><tr><th>Año</th><th className="n">Locales</th><th className="n">Restauración y bares</th><th className="n">Vacíos</th></tr></thead>
          <tbody>{YEARS.map(y => <tr key={y}><td>{y}</td><td className="n">{fmt(b.years[y].total)}</td><td className="n">{fmt(b.years[y].food)}</td><td className="n">{y === 2016 ? <abbr title="2016 no separa los locales vacíos">—</abbr> : fmt(b.years[y].vacant)}</td></tr>)}</tbody></table></div>
        <p className="small muted">Cada año es una foto distinta del censo: no se suman ni indican continuidad. 2016 no separa los locales vacíos. 2024 se revisó en la calle entre 2023 y 2024. Los números cuentan los registros que Clau incorpora (en 2024, 64.243 de las 68.024 filas del CSV municipal), así que pueden quedarse algo cortos.</p>
      </section>

      <section className="b-sec" aria-labelledby="bq-h">
        <h2 id="bq-h">Qué consultar antes de buscar</h2>
        <ul className="plain">{conditions(b).map(t => <li key={t}>{t}</li>)}</ul>
      </section>

      <section className="b-sec" aria-labelledby="bk-h">
        <h2 id="bk-h">Conceptos a investigar aquí</h2>
        <p className="small muted">Oferta parecida observada en el censo {LAST}. Más o menos competencia no dice si un concepto funcionará: no tenemos datos de demanda.</p>
        <ul className="kx-grid">{(Object.keys(CONCEPTS) as ConceptId[]).map(id => { const s = conceptSupply(b, id); return (
          <li key={id} className={'kx' + (c === id ? ' on' : '')}><b>{CONCEPTS[id].label}</b><span className="small">{fmt(s.n ?? 0)} locales de {s.groups} en {LAST}.</span><span className="small muted">Por investigar: plan de usos de la dirección, salida de humos si hay cocina y alquileres reales.</span></li>) })}</ul>
      </section>

      <section className="b-sec" aria-labelledby="bl-h">
        <h2 id="bl-h">Locales y anuncios</h2>
        <p className="small">El censo {LAST} anotó <b>{fmt(b.years[LAST].vacant)} locales vacíos</b> en {b.name}. Es una observación de ese año, no una lista de locales disponibles. Clau no tiene anuncios autorizados.</p>
        {cases.length > 0 && <ul className="plain">{cases.map(id => <li key={id}><b>{parcelById(id)?.label}</b> · caso de estudio con datos de Catastro e informe urbanístico. <button className="link sm" onClick={() => start(id, c)}>Analizar local</button></li>)}</ul>}
        <p className="row small"><a href="#importar">Pegar el enlace de un anuncio</a><a href="#analizar">Analizar una dirección de {b.name}</a></p>
      </section>

      <section className="b-sec" aria-labelledby="bfr-h">
        <h2 id="bfr-h">Franquicias de ejemplo</h2>
        <p className="small muted">Ficticias. Sin datos de territorio no sabemos si alguna franquicia busca abrir en {b.name}: solo la franquiciadora puede confirmarlo.</p>
        <ul className="fr-mini">{(c ? FRANCHISES.filter(f => f.concept === c) : FRANCHISES).slice(0, 3).map(f => <li key={f.id}><a href={'#franquicia-' + f.id}>{f.name}</a> <span className="small muted">· {f.surface.min}–{f.surface.max} m² · {fmt(f.investment.min)}–{fmt(f.investment.max)} €</span></li>)}</ul>
      </section>

      {neighbours.length > 0 && <section className="b-sec"><h2 className="h4">Otros barrios de {b.district}</h2><p className="row small">{neighbours.map(x => <a key={x.slug} href={'#barrio-' + x.slug}>{x.name}</a>)}</p></section>}
    </main>
  )
}

/* ---------- Franchise sheet ---------- */
export function FranchiseView({ id }: { id: string }) {
  const { p, d, ready } = useStore()
  const f = franchiseById(id)
  if (!f) return (
    <main id="main" tabIndex={-1} className="band"><Crumbs items={[['Explorar', 'explorar-franquicias'], ['Franquicia no encontrada', null]]} />
      <div className="empty"><Ill id="missing" size={104} /><h1>No encontramos esa franquicia</h1><p>Solo hay tres perfiles de ejemplo, todos ficticios.</p><a className="btn warm" href="#explorar-franquicias">Ver franquicias de ejemplo</a></div></main>
  )
  const m = ready && p.loc ? matchFranchise(p, f.id) : null
  const saved = p.saved.franquicias.includes(f.id)
  return (
    <main id="main" tabIndex={-1} className="band franq">
      <Crumbs items={[['Explorar', 'explorar-franquicias'], ['Franquicias', 'explorar-franquicias'], [f.name, null]]} />
      <p className="kicker"><Fict>Franquicia ficticia</Fict> {f.sector}</p>
      <h1>{f.name}</h1>
      <p className="lead">{f.summary}</p>
      <div className="fq-grid">
        <section className="panel"><h2 className="h4">Inversión ilustrativa: {fmt(f.investment.min)}–{fmt(f.investment.max)} €</h2>
          <p className="small"><b>Incluye</b></p><ul className="plain small">{f.investment.includes.map(x => <li key={x}>{x}</li>)}</ul>
          <p className="small"><b>No incluye</b></p><ul className="plain small">{f.investment.excludes.map(x => <li key={x}>{x}</li>)}</ul>
          <p className="small muted">Parámetros de ejemplo para el prototipo, no precios de mercado.</p></section>
        <section className="panel"><h2 className="h4">Requisitos del perfil</h2>
          <dl className="fr-kv small"><div><dt>Superficie</dt><dd>{f.surface.min}–{f.surface.max} m²</dd></div><div><dt>Actividad</dt><dd>{f.activity}</dd></div><div><dt>Instalaciones</dt><dd>{f.installations.join(' · ')}</dd></div><div><dt>Territorio</dt><dd>{f.territory}</dd></div></dl>
          <p className="small"><b>Sin confirmar</b>: {f.unknown.join(' · ')}.</p>
          <p className="small muted">Fuente: {f.source} · {f.as_of}. La fuente real sería la franquiciadora.</p></section>
      </div>
      <section className="b-sec" aria-labelledby="fm-h">
        <h2 id="fm-h">¿Encaja con tu local?</h2>
        {!p.loc ? <p className="small">Analiza una dirección y te diremos, criterio a criterio, qué encaja y qué falta saber. <a href="#analizar">Analizar una dirección</a></p>
          : !ready ? <p className="us-busy small" role="status"><span className="dot" aria-hidden="true" /> Cargando el censo para comparar con tu local…</p>
            : m && <MatchView m={m} />}
      </section>
      <div className="row">
        <button className="btn ghost" aria-pressed={saved} onClick={() => d({ t: 'save', kind: 'franquicias', id: f.id })}>{saved ? 'Franquicia guardada' : 'Guardar franquicia'}</button>
        <a href="#explorar-franquicias" className="small">Ver los otros perfiles</a>
      </div>
      <p className="small muted">Nada aquí indica que esta franquicia exista, esté disponible o quiera abrir en Barcelona. Clau no cobra a franquiciadoras por aparecer.</p>
    </main>
  )
}

export function MatchView({ m }: { m: MatchAssessment }) {
  return (
    <div className={'match m-' + m.state}>
      <p className="match-h"><b>{MATCH[m.state].label}</b> <span className="small muted">con {parcelById(m.parcel_id)?.label}. {MATCH[m.state].hint}</span></p>
      <ul className="crit">{m.criteria.map(c => <li key={c.id} className={'c-' + c.state}><b>{c.label}</b><span className="c-st small">{c.state === 'desconocido' ? 'Por confirmar' : MATCH[c.state].label}</span><span className="small">{c.text}</span></li>)}</ul>
      <p className="small muted">{m.note}</p>
    </div>
  )
}
