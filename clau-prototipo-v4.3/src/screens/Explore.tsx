/* V4 · Explorar (barrios, locales, franquicias), neighbourhood profile and franchise sheet.
   Observed numbers only, with year and source. No ranking, no demand, no availability. */
import { useMemo, useRef, useState } from 'react'
import { Ill } from '../components/Kit'
import { UniversalSearch } from '../components/Search'
import { Crumbs, Fict } from '../components/ui'
import { BARRIOS, BARRIOS_SOURCE, CASES, DISTRICTS, FEATURED, LAST, barrioBySlug, barriosOf, composition, conceptSupply, conditions, fmt, synthesis, type Year } from '../data/barrios'
import { FRANCHISES, franchiseById } from '../data/franchises'
import { CONCEPTS, isConcept, parcelById, type ConceptId } from '../data/model'
import { MATCH, matchFranchise, type MatchAssessment } from '../engine/match'
import { useStore } from '../store'
import { useStartAnalysis } from './Home'
import { BarrioCard, FranchiseCard, LocationCards } from '../components/Cards'
import { BARRIO_PH, FRANCHISE_PH, Photo } from '../components/Photo'
import { PlaceArt } from '../components/Blocks'
import { session } from '../engine/search'
import { CityMap, MapLegend, hasWebGL } from '../components/CityMap'
import { LAYERS, isLayer, layerCountsAll, pointCard, type LayerId, type PointCard } from '../data/layers'
import { unitByIndex } from '../data/bcn'
import { bcnId, registerBcn } from '../data/dynamic'
import { resolve_address, ToolError } from '../engine/tools'
import { GEO_FIT } from '../data/geo'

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
  const sub = route.split('-')[1] ?? 'barrios'
  const mapView = sub === 'mapa'
  const tab = (mapView ? 'barrios' : sub) as (typeof TABS)[number][0]
  return (
    <main id="main" tabIndex={-1} className="band explore">
      <h1>Explorar</h1>
      <div className="ex-search"><UniversalSearch id="q-ex" examples={false} /></div>
      <div className="ex-bar">
        <nav className="tabs4" aria-label="Qué explorar">{TABS.map(([k, l]) => <a key={k} href={'#explorar-' + k} className={tab === k ? 'on' : undefined} aria-current={tab === k ? 'page' : undefined}>{l}</a>)}</nav>
        {tab === 'barrios' && <div className="view-toggle" role="group" aria-label="Ver barrios como"><a href="#explorar-barrios" aria-current={!mapView ? 'true' : undefined} className={!mapView ? 'on' : undefined}>Lista</a><a href="#explorar-mapa" aria-current={mapView ? 'true' : undefined} className={mapView ? 'on' : undefined}>Mapa</a></div>}
        {tab !== 'locales' && !mapView && <ConceptFilter />}
      </div>
      {tab === 'barrios' && (mapView ? <BarrioMapView /> : <BarrioList />)}
      {tab === 'locales' && <LocalesList />}
      {tab === 'franquicias' && <FranchiseList />}
    </main>
  )
}

function BarrioList() {
  // V4.1 · filters survive going into a barrio and coming back (this tab only)
  const [q, setQr] = useState(() => session.get('ex.name') ?? '')
  const [dist, setDistR] = useState(() => session.get('ex.dist') ?? '')
  const setQ = (v: string) => { setQr(v); session.set('ex.name', v) }
  const setDist = (v: string) => { setDistR(v); session.set('ex.dist', v) }
  const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  const list = BARRIOS.filter(b => (!dist || b.district === dist) && (!q || norm(b.name).includes(norm(q)))).sort((x, y) => x.slug.localeCompare(y.slug, 'es'))
  return (
    <>
      <section aria-labelledby="bf-h" className="ex-sec">
        <h2 id="bf-h">Para empezar</h2>
        <ul className="bx-grid">{FEATURED.map((f, i) => <BarrioCard key={f.slug} b={barrioBySlug(f.slug)!} title={f.title} i={i} />)}</ul>
      </section>
      <section aria-labelledby="ba-h" className="ex-sec">
        <div className="sec-head"><h2 id="ba-h">Todos los barrios ({BARRIOS.length})</h2>
          <div className="row small">
            <label className="sr" htmlFor="bq">Filtrar barrios por nombre</label><input id="bq" className="sm-input" value={q} onChange={e => setQ(e.target.value)} placeholder="Filtrar por nombre" />
            <label className="sr" htmlFor="bd">Distrito</label><select id="bd" className="sm-input" value={dist} onChange={e => setDist(e.target.value)}><option value="">Todos los distritos</option>{DISTRICTS.map(x => <option key={x}>{x}</option>)}</select>
          </div></div>
        {(q || dist) && <p className="small" role="status">{list.length} {list.length === 1 ? 'barrio' : 'barrios'}{dist ? ` en el distrito de ${dist}` : ''}{q ? ` con «${q}»` : ''}. <button type="button" className="link sm" onClick={() => { setQ(''); setDist('') }}>Quitar filtros</button></p>}
        {list.length === 0 ? <p className="note">Ningún barrio coincide con «{q}».</p> : <ul className="bx-list">{list.map(b => <li key={b.slug}><a href={'#barrio-' + b.slug}><b>{b.name}</b> <span className="muted small">{b.district} · {fmt(b.years[LAST].total)} locales en {LAST}</span></a></li>)}</ul>}
        <p className="small muted">{BARRIOS_SOURCE}. <a href="#explorar-mapa">Ver los barrios en el mapa</a></p>
      </section>
    </>
  )
}

function LocalesList() {
  return (
    <section className="ex-sec" aria-labelledby="lc-h">
      <h2 id="lc-h">Ejemplos de análisis</h2>
      <p className="note">Ninguno es un anuncio disponible. <a href="#analizar">Analiza cualquier dirección de Barcelona</a>.</p>
      <LocationCards />
      <p className="small muted">Un local vacío en el censo es una observación de ese año, no un local disponible hoy.</p>
    </section>
  )
}

function FranchiseList() {
  const { p, d, ready } = useStore()
  const c = p.explore.concept
  const list = c ? FRANCHISES.filter(f => f.concept === c) : FRANCHISES
  return (
    <section className="ex-sec" aria-labelledby="fr-h">
      <h2 id="fr-h">Franquicias</h2>
      <p className="note">Una franquicia es un modelo de negocio, no un local. Estos tres perfiles son <b>ficticios</b>: sin marcas, cánones, territorios ni disponibilidad reales.</p>
      {p.loc && ready && list.length > 0 && <p className="small">Estado calculado con el local de tu análisis: <b>{parcelById(p.loc.parcel_id)?.label}</b>. <a href="#pasaporte">Ver el local</a></p>}
      {list.length === 0 ? <p className="small">Ningún perfil de ejemplo para este concepto. <button className="link sm" onClick={() => d({ t: 'exploreConcept', c: null })}>Quitar el filtro</button></p>
        : <ul className="fr-grid">{list.map((f, i) => <FranchiseCard key={f.id} f={f} i={i} m={ready && p.loc ? matchFranchise(p, f.id) : null} />)}</ul>}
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
          <p className="kicker">Barrio · distrito de {b.district} ({neighbours.length + 1} barrios)</p>
          <h1>{b.name}</h1>
          {feat && feat.alias !== b.name && <p className="small muted">Conocido como {feat.alias}.{feat.alias === b.district ? ` No es todo el distrito de ${b.district}: aquí solo hablamos de este barrio.` : ''}</p>}
          <p className="lead">{synthesis(b)}</p>
          <p className="small muted">{BARRIOS_SOURCE}. Cuenta registros del censo, no negocios abiertos hoy.</p>
          <div className="row">
            {cases.length ? <a className="btn warm" href="#explorar-locales">Explorar locales de este barrio</a>
              : <a className="btn warm" href="#idea" onClick={() => d({ t: 'zone', v: b.name })}>Definir qué local necesito</a>}
            <button className="btn ghost" aria-pressed={saved} onClick={() => d({ t: 'save', kind: 'barrios', id: b.slug })}>{saved ? 'Barrio guardado' : 'Guardar barrio'}</button>
          </div>
        </div>
        {BARRIO_PH[b.slug] ? <Photo id={BARRIO_PH[b.slug]} eager className="bh-ph" /> : <span className="bh-ph bx-art"><PlaceArt seed={b.slug} tone="#EEEAE2" /><span className="art-tag">Ilustración</span></span>}
      </header>
      {p.listing && !p.listing.parcel_id && p.listing.zone_slug === b.slug && <p className="origin small" role="status"><b>Anuncio guardado</b>{p.listing.portal ? ` · ${p.listing.portal}` : ''}: la dirección es aproximada. <a href="#analizar">Escribe la calle y el número</a> para analizar el local; lo vincularemos a este anuncio.</p>}

      <BarrioMapSection slug={b.slug} name={b.name} />

      <section className="b-sec" aria-labelledby="bc-h">
        <div className="sec-head"><h2 id="bc-h">Composición comercial</h2>
          <div className="seg small" role="group" aria-label="Año del censo">{YEARS.map(y => <button key={y} aria-pressed={y === year} onClick={() => setYear(y)}>{y}</button>)}</div></div>
        {year === 2016 && <p className="note small">2016 usa otra taxonomía: restauración y bares aparecen agregados y no se separan por tipo.</p>}
        <ul className="bars">{comp.map(x => <li key={x.g}><span className="bl">{x.label}</span><span className="bb" aria-hidden="true"><span style={{ width: (x.n / max * 100) + '%' }} className={x.g === 'vacio' ? 'v' : ''} /></span><span className="bn">{fmt(x.n)} <span className="muted">({x.pct} %)</span></span></li>)}</ul>
        <p className="small muted">Año {year} · base: {fmt(a.total)} registros en planta baja · cobertura: {year === LAST ? '64.243 de las 68.024 filas del CSV municipal' : 'registros incorporados'} · fuente: Cens de locals en planta baixa, Open Data BCN. Observaciones, no locales disponibles.</p>
      </section>

      <section className="b-sec" aria-labelledby="be-h">
        <h2 id="be-h">Evolución observada</h2>
        <div className="tbl-wrap"><table className="tbl"><caption className="sr">Registros del censo por año en {b.name}</caption>
          <thead><tr><th>Año</th><th className="n">Locales</th><th className="n">Restauración y bares</th><th className="n">Vacíos</th></tr></thead>
          <tbody>{YEARS.map(y => <tr key={y}><td>{y}</td><td className="n">{fmt(b.years[y].total)}</td><td className="n">{fmt(b.years[y].food)}</td><td className="n">{y === 2016 ? <abbr title="2016 no separa los locales vacíos">—</abbr> : fmt(b.years[y].vacant)}</td></tr>)}</tbody></table></div>
        <p className="small muted">Cada año es una foto distinta: no se suman. 2016 no separa los vacíos; 2024 se revisó en la calle entre 2023 y 2024.</p>
      </section>

      <section className="b-sec" aria-labelledby="bq-h">
        <h2 id="bq-h">Qué consultar antes de buscar</h2>
        <ul className="plain">{conditions(b).map(t => <li key={t}>{t}</li>)}</ul>
      </section>

      <section className="b-sec" aria-labelledby="bk-h">
        <h2 id="bk-h">Conceptos a investigar aquí</h2>
        <p className="small muted">Oferta parecida en el censo {LAST}; no tenemos datos de demanda. En cada dirección quedan por investigar plan de usos, salida de humos y alquiler real.</p>
        <ul className="kx-grid">{(Object.keys(CONCEPTS) as ConceptId[]).map(id => { const s = conceptSupply(b, id); return (
          <li key={id} className={'kx' + (c === id ? ' on' : '')}><b>{CONCEPTS[id].label}</b><span className="small">{fmt(s.n ?? 0)} locales de {s.groups} en {LAST}.</span></li>) })}</ul>
      </section>

      <section className="b-sec" aria-labelledby="bl-h">
        <h2 id="bl-h">Locales y anuncios</h2>
        <p className="small">El censo {LAST} anotó <b>{fmt(b.years[LAST].vacant)} locales vacíos</b> en {b.name}: no son locales disponibles hoy. Clau no tiene anuncios autorizados.</p>
        {cases.length > 0 && <ul className="plain">{cases.map(id => <li key={id}><b>{parcelById(id)?.label}</b> · caso de estudio con datos de Catastro e informe urbanístico. <button className="link sm" onClick={() => start(id, c)}>Analizar local</button></li>)}</ul>}
        <p className="row small"><a href="#importar">Pegar el enlace de un anuncio</a><a href="#analizar">Analizar una dirección de {b.name}</a></p>
      </section>

      <section className="b-sec" aria-labelledby="bfr-h">
        <h2 id="bfr-h">Franquicias de ejemplo</h2>
        <p className="small muted">Ficticias. Si alguna busca abrir en {b.name}, solo la franquiciadora puede confirmarlo.</p>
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
      <header className="bh"><div>
        <p className="kicker"><Fict>Franquicia ficticia</Fict> {f.sector}</p>
        <h1>{f.name}</h1>
        <p className="lead">{f.summary}</p>
      </div>{FRANCHISE_PH[f.id] && <Photo id={FRANCHISE_PH[f.id]} eager className="bh-ph" />}</header>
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
        {!p.loc ? <p className="small">Analiza una dirección y te diremos, criterio a criterio, qué encaja y qué falta saber. <a href="#analizar" onClick={() => d({ t: 'focusFranchise', id: f.id })}>Analizar una dirección para esta franquicia</a></p>
          : !ready ? <p className="us-busy small" role="status"><span className="dot" aria-hidden="true" /> Cargando el censo para comparar con tu local…</p>
            : m && <><p className="sel small">Local seleccionado: <b>{parcelById(p.loc.parcel_id)?.label}</b>{p.concept ? ` · tu análisis es para ${CONCEPTS[p.concept].label.toLowerCase()}` : ''}. <a href="#analizar" onClick={() => d({ t: 'focusFranchise', id: f.id })}>Probar con otro local</a></p><MatchView m={m} /></>}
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

/* ---------- V4.3 · Explorar > Barrios > Mapa ----------
   Same filters as the list (name, district), plus layer and census year. Desktop: map and panel side by side;
   mobile: map first, panel below, and the list one tap away. Counts come from the census records, not the map. */
const yearOf = (v: string | null): Year => (YEARS as number[]).includes(Number(v)) ? Number(v) as Year : LAST
export function useMapState() {
  const [layer, setLayerR] = useState<LayerId | null>(() => { const v = session.get('ex.layer'); return v === 'none' ? null : isLayer(v) ? v : 'rest' })
  const [year, setYearR] = useState<Year>(() => yearOf(session.get('ex.year')))
  const setLayer = (l: LayerId | null) => { setLayerR(l); session.set('ex.layer', l ?? 'none') }
  const setYear = (y: Year) => { setYearR(y); session.set('ex.year', String(y)) }
  return { layer, setLayer, year, setYear }
}

export function LayerControls({ layer, setLayer, year, setYear, idp }: { layer: LayerId | null; setLayer: (l: LayerId | null) => void; year: Year; setYear: (y: Year) => void; idp: string }) {
  return (
    <div className="mx-ctl">
      <fieldset className="mx-layers"><legend className="sr">Capa del censo</legend>
        <div className="chips">{LAYERS.map(l => <label key={l.id} className={'chip-r' + (layer === l.id ? ' on' : '')}><input type="radio" name={idp + '-layer'} checked={layer === l.id} onChange={() => setLayer(l.id)} /><i style={{ background: l.color }} aria-hidden="true" />{l.label}</label>)}
          <label className={'chip-r' + (layer === null ? ' on' : '')}><input type="radio" name={idp + '-layer'} checked={layer === null} onChange={() => setLayer(null)} />Solo límites</label></div>
      </fieldset>
      <div className="seg small" role="group" aria-label="Año del censo">{YEARS.map(y => <button key={y} type="button" aria-pressed={y === year} onClick={() => setYear(y)}>{y}</button>)}</div>
    </div>
  )
}

function PointSheet({ c, year, onClose }: { c: PointCard; year: Year; onClose: () => void }) {
  const { p } = useStore()
  const start = useStartAnalysis()
  const L = LAYERS.find(l => l.id === c.layer)
  const analyze = () => { const id = bcnId(c.s, c.num); if (registerBcn(id)) start(id, p.explore.concept) }
  return (
    <div className="mx-card" role="region" aria-label="Ficha del punto">
      <p className="kicker">Censo {year}{L ? ' · ' + L.label.toLowerCase() : ''}</p>
      <h3>{c.address}{c.door ? <span className="muted small"> · {c.door}</span> : null}</h3>
      <p className="small">{c.name ? <><b>{c.name}</b> · </> : null}{c.act}</p>
      <p className="small muted">{c.years.map(x => `${x.y}: ${x.act}`).join(' · ')}</p>
      <p className="note small">Observación del censo de ese año: no es un negocio activo verificado, ni una licencia, ni un local disponible.</p>
      <div className="row"><button type="button" className="btn warm sm" onClick={analyze}>Analizar dirección</button><button type="button" className="link sm" onClick={onClose}>Cerrar</button></div>
    </div>
  )
}

function AddressJump({ onFound }: { onFound: (r: { id: string; label: string; lat: number; lon: number } | null) => void }) {
  const [t, setT] = useState(''); const [msg, setMsg] = useState<string | null>(null); const [opts, setOpts] = useState<string[]>([])
  const go = (v = t) => {
    setMsg(null); setOpts([])
    try {
      const r = resolve_address({ address: v })
      if (r.status === 'ok') { const pc = parcelById(r.parcel_id); if (pc?.coords && !pc.fictional) onFound({ id: r.parcel_id, label: r.label, lat: pc.coords[0], lon: pc.coords[1] }); else setMsg('Esa dirección es ficticia: no tiene lugar en el mapa.') }
      else { setMsg(r.message); if ('options' in r) setOpts(r.options) }
    } catch (e) { setMsg(e instanceof ToolError ? e.message : 'No se pudo interpretar la dirección.') }
  }
  return (
    <form className="mx-addr" onSubmit={e => { e.preventDefault(); go() }}>
      <label htmlFor="mx-a" className="small">Ir a una dirección</label>
      <div className="row"><input id="mx-a" className="sm-input" value={t} onChange={e => setT(e.target.value)} placeholder="p. ej. Carrer de Blai 47" autoComplete="street-address" /><button className="btn ghost sm" type="submit">Ir</button></div>
      {msg && <p className="small" role="alert">{msg}</p>}
      {opts.length > 0 && <div className="row">{opts.map(o => <button type="button" key={o} className="chip" onClick={() => { setT(o); go(o) }}>{o}</button>)}</div>}
    </form>
  )
}

function BarrioMapView() {
  const { p, ready } = useStore()
  const start = useStartAnalysis()
  const { layer, setLayer, year, setYear } = useMapState()
  const [q, setQr] = useState(() => session.get('ex.name') ?? '')
  const [dist, setDistR] = useState(() => session.get('ex.dist') ?? '')
  const [sel, setSelR] = useState<string | null>(() => session.get('ex.sel'))
  const [focus, setFocus] = useState<string | null>(() => session.get('ex.sel'))
  const [pt, setPt] = useState<number | null>(null)
  const [addr, setAddr] = useState<{ id: string; label: string; lat: number; lon: number } | null>(null)
  const [noMap, setNoMap] = useState(!hasWebGL())
  const listRef = useRef<HTMLUListElement>(null)
  const setQ = (v: string) => { setQr(v); session.set('ex.name', v) }
  const setDist = (v: string) => { setDistR(v); session.set('ex.dist', v) }
  const select = (s: string | null, fly = false) => { setSelR(s); session.set('ex.sel', s); setPt(null); if (fly) setFocus(s); if (s) setTimeout(() => { const li = listRef.current?.querySelector<HTMLElement>(`[data-slug="${s}"]`); const side = listRef.current?.closest<HTMLElement>('.mx-side'); if (li && side && side.scrollHeight > side.clientHeight + 4) side.scrollTop = li.offsetTop - side.offsetTop - side.clientHeight / 2 }, 30) }
  const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  const list = BARRIOS.filter(b => (!dist || b.district === dist) && (!q || norm(b.name).includes(norm(q)))).sort((x, y) => x.slug.localeCompare(y.slug, 'es'))
  const filtered = !!(q || dist)
  const counts = useMemo(() => ready ? layerCountsAll(year) : new Map(), [ready, year])
  const b = sel ? barrioBySlug(sel) : null
  const bc = b ? counts.get(b.slug) : null
  const L = LAYERS.find(l => l.id === layer)
  const card = pt !== null && ready ? (() => { const u = unitByIndex(pt); return u ? pointCard(u, year) : null })() : null
  const city = useMemo(() => { const t = { rest: 0, cafe: 0, com: 0, vac: 0, sin: 0, total: 0 }; for (const r of counts.values()) for (const k of Object.keys(t) as (keyof typeof t)[]) t[k] += r[k]; return t }, [counts])
  return (
    <section className="mapx" aria-labelledby="mx-h">
      <h2 id="mx-h" className="sr">Mapa de barrios</h2>
      <div className="mx-top">
        <div className="row small">
          <label className="sr" htmlFor="mq">Filtrar barrios por nombre</label><input id="mq" className="sm-input" value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar barrio" />
          <label className="sr" htmlFor="md">Distrito</label><select id="md" className="sm-input" value={dist} onChange={e => { setDist(e.target.value) }}><option value="">Todos los distritos</option>{DISTRICTS.map(x => <option key={x}>{x}</option>)}</select>
          {filtered && <button type="button" className="link sm" onClick={() => { setQ(''); setDist('') }}>Quitar filtros</button>}
        </div>
        <LayerControls layer={layer} setLayer={l => { setLayer(l); setPt(null) }} year={year} setYear={y => { setYear(y); setPt(null) }} idp="mx" />
      </div>
      {year === 2016 && <p className="note small">2016 usa otra taxonomía y no da puerta: restauración y bares aparecen agregados.</p>}
      <div className={'mx-grid' + (noMap ? ' nomap' : '')}>
        {!noMap && <div className="mx-map">
          <CityMap year={year} layer={layer} selected={sel} focus={focus} dim={filtered ? list.map(x => x.slug) : null} marker={addr ? { lat: addr.lat, lon: addr.lon, label: addr.label } : null}
            label={`Mapa de Barcelona con ${BARRIOS.length} barrios${L ? ` y la capa ${L.label.toLowerCase()} del censo ${year}` : ''}. La misma información está en la lista de al lado.`}
            onBarrio={s => select(s)} onPoint={i => { setPt(i); setAddr(null); const side = listRef.current?.closest<HTMLElement>('.mx-side'); if (side) side.scrollTop = 0 }} onFail={() => setNoMap(true)} height="min(68vh, 640px)" />
          <MapLegend layer={layer} year={year} />
        </div>}
        <aside className="mx-side" aria-label="Detalle y lista">
          {noMap && <p className="note small" role="status">Tu navegador no puede mostrar el mapa (WebGL). Aquí tienes la misma información en lista.</p>}
          {!ready && <p className="us-busy small" role="status"><span className="dot" aria-hidden="true" /> Cargando el censo para dibujar los locales…</p>}
          {card && <PointSheet c={card} year={year} onClose={() => setPt(null)} />}
          {addr && !card && <div className="mx-card" role="region" aria-label="Dirección"><p className="kicker">Dirección</p><h3>{addr.label}</h3><p className="small muted">Punto medio de las puertas del censo en ese número.</p><div className="row"><button type="button" className="btn warm sm" onClick={() => start(addr.id, p.explore.concept)}>Analizar dirección</button><button type="button" className="link sm" onClick={() => setAddr(null)}>Quitar</button></div></div>}
          {b && !card && (
            <div className="mx-card" role="region" aria-label={'Barrio ' + b.name} data-sel={b.slug}>
              <p className="kicker">Barrio · {b.district}</p>
              <h3>{b.name}</h3>
              {bc ? <dl className="mx-counts small">
                {LAYERS.map(l => <div key={l.id} className={layer === l.id ? 'on' : undefined}><dt><i style={{ background: l.color }} aria-hidden="true" />{l.label}</dt><dd data-layer={l.id}>{fmt(bc[l.id])}</dd></div>)}
                <div><dt>Sin información</dt><dd data-layer="sin">{fmt(bc.sin)}</dd></div>
                <div className="tot"><dt>Total en el censo {year}</dt><dd data-layer="total">{fmt(bc.total)}</dd></div>
              </dl> : ready ? <p className="small">Sin registros del censo en {year}.</p> : null}
              <p className="small muted">Registros del censo {year} en este barrio, contados sobre los datos, no sobre el mapa.</p>
              <div className="row"><a className="btn warm sm" href={'#barrio-' + b.slug}>Ver barrio</a><button type="button" className="link sm" onClick={() => select(null)}>Quitar selección</button></div>
            </div>
          )}
          {!b && !card && !addr && ready && <p className="small mx-hint">Toca un barrio o un punto del mapa. En {year}, el censo anotó <b>{fmt(city.total)}</b> locales en planta baja en la ciudad{L ? <>; <b>{fmt(city[L.id])}</b> en «{L.label.toLowerCase()}»</> : null}.</p>}
          <AddressJump onFound={r => { setAddr(r); setPt(null) }} />
          <h3 className="h4">{filtered ? `${list.length} ${list.length === 1 ? 'barrio' : 'barrios'}` : `Los ${BARRIOS.length} barrios`}{L ? ` · ${L.label.toLowerCase()}, ${year}` : ''}</h3>
          {list.length === 0 ? <p className="note small">Ningún barrio coincide con «{q}».</p> :
            <ul className="mx-list" ref={listRef}>{list.map(x => { const c = counts.get(x.slug); return (
              <li key={x.slug} data-slug={x.slug} className={x.slug === sel ? 'on' : undefined}>
                <button type="button" onClick={() => select(x.slug, true)} aria-pressed={x.slug === sel}><span>{x.name}</span><span className="muted small">{x.district}</span>{L && c ? <span className="n small">{fmt(c[L.id])}</span> : null}</button>
              </li>) })}</ul>}
        </aside>
      </div>
      <p className="small muted mx-src">Límites: Ajuntament de Barcelona, CartoBCN (unidades administrativas, 73 barrios). Comprobación: el {String(GEO_FIT.pointsInside).replace('.', ',')} % de los {fmt(GEO_FIT.points)} registros del censo cae dentro de su barrio. Locales: {BARRIOS_SOURCE}. Sin mapa de calles de terceros: los puntos grises son los locales del censo. Sin datos de peatones, tráfico ni alquileres.</p>
    </section>
  )
}

/* ---------- V4.3 · Mapa comercial de un barrio (perfil) ---------- */
export function BarrioMapSection({ slug, name }: { slug: string; name: string }) {
  const { ready } = useStore()
  const { layer, setLayer, year, setYear } = useMapState()
  const [pt, setPt] = useState<number | null>(null)
  const c = useMemo(() => ready ? layerCountsAll(year).get(slug) ?? null : null, [ready, year, slug])
  const card = pt !== null && ready ? (() => { const u = unitByIndex(pt); return u ? pointCard(u, year) : null })() : null
  const L = LAYERS.find(l => l.id === layer)
  return (
    <section className="b-sec bmap" aria-labelledby="bm-h">
      <div className="sec-head"><h2 id="bm-h">Mapa comercial</h2><a className="small" href="#explorar-mapa" onClick={() => session.set('ex.sel', slug)}>Explorar mapa</a></div>
      <LayerControls layer={layer} setLayer={l => { setLayer(l); setPt(null) }} year={year} setYear={y => { setYear(y); setPt(null) }} idp="bm" />
      <div className="bm-grid">
        <div>
          <CityMap year={year} layer={layer} selected={slug} focus={slug} interactive={false} label={`Mapa de ${name} con su límite oficial${L ? ` y la capa ${L.label.toLowerCase()} del censo ${year}` : ''}.`} onPoint={setPt} height="420px" />
          <MapLegend layer={layer} year={year} />
        </div>
        <div className="bm-side">
          {card ? <PointSheet c={card} year={year} onClose={() => setPt(null)} /> : (
            <dl className="mx-counts small" aria-label={`Resumen del censo ${year} en ${name}`}>
              {LAYERS.map(l => <div key={l.id} className={layer === l.id ? 'on' : undefined}><dt><i style={{ background: l.color }} aria-hidden="true" />{l.label}</dt><dd data-layer={l.id}>{c ? fmt(c[l.id]) : '…'}</dd></div>)}
              <div><dt>Sin información</dt><dd data-layer="sin">{c ? fmt(c.sin) : '…'}</dd></div>
              <div className="tot"><dt>Total en el censo {year}</dt><dd data-layer="total">{c ? fmt(c.total) : '…'}</dd></div>
            </dl>)}
          <dl className="mx-gaps small">
            <div><dt>Movimiento de personas</dt><dd>Sin datos. No hay una fuente pública de peatones por calle para toda la ciudad.</dd></div>
            <div><dt>Transporte y accesibilidad</dt><dd>Sin incorporar todavía (paradas TMB, fuente GTFS).</dd></div>
          </dl>
          {L && <p className="small muted">{L.note}</p>}
        </div>
      </div>
    </section>
  )
}
