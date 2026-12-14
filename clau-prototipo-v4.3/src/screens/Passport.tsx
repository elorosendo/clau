import { useEffect, useState } from 'react'
import { MARKET_YEAR } from '../data/census'
import { CONCEPTS, isConcept, parcelById, unitById, unitsOf, type ConceptId } from '../data/model'
import { barrioByName } from '../data/barrios'
import { FRANCHISES } from '../data/franchises'
import { MATCH, matchFranchise } from '../engine/match'
import type { ListingReference } from '../engine/listing'
import { priceOf } from '../data/launch'
import { recommend } from '../engine/recommend'
import { NOUN, firstSentence, preliminary, risks } from '../engine/answer'
import { StaleBanner } from '../components/Shell'
import { Badge, Btn, Crumbs, Empty, Fict, RuleCard, Source } from '../components/ui'
import { Questions } from '../components/Questions'
import { Demand, Hypotheses, Market } from '../components/Market'
import { Finance } from '../components/Finance'
import { STATUS, dossier, flash_insight, type Dossier } from '../engine/tools'
import { eur, fmtDate, num, useStore } from '../store'

/* V3.3 · One page, in the order a person needs it:
   1 address + concept · 2 preliminary answer · 3 one insight · 4 critical risks · 5 one next action
   6 everything else on demand, in three groups. Old tab routes open the matching group. */
type G = 'abrir' | 'sentido' | 'cuanto'
const ROUTE_GROUP: Record<string, G> = { abrir: 'abrir', licencias: 'abrir', tecnica: 'abrir', sentido: 'sentido', historia: 'sentido', mercado: 'sentido', cuanto: 'cuanto', finanzas: 'cuanto' }

export function Passport({ route }: { route: string }) {
  const { p, dos } = useStore()
  const sub = route.replace(/^pasaporte-?/, '')
  const [open, setOpen] = useState<Record<G, boolean>>({ abrir: false, sentido: false, cuanto: false })
  useEffect(() => {
    const g = ROUTE_GROUP[sub]
    if (!g) return
    setOpen(o => ({ ...o, [g]: true }))
    setTimeout(() => document.getElementById('g-' + g)?.scrollIntoView({ block: 'start' }), 40)
  }, [sub])
  if (!p.loc) return <main id="main" tabIndex={-1} className="band"><Empty title="Aún no hay un local" text="Escribe una dirección de Barcelona para ver su análisis gratis." to="inicio" cta="Analizar una dirección" /></main>
  const toggle = (g: G) => (e: React.SyntheticEvent<HTMLDetailsElement>) => { const v = e.currentTarget.open; setOpen(o => o[g] === v ? o : { ...o, [g]: v }) }
  return (
    <main id="main" tabIndex={-1} className="pass">
      <Head />
      {!p.concept || !dos ? <NoConcept /> : <>
        <StaleBanner />
        <Decision dos={dos} />
        <section className="band groups" aria-label="Más información">
          <h2 className="sr">Más información</h2>
          <details id="g-abrir" className="grp" open={open.abrir} onToggle={toggle('abrir')}>
            <summary><span className="grp-t">¿Puedo abrir aquí?</span><span className="grp-s"><Badge s={dos.dims.regulatoria.status} small /> licencias y normas · <Badge s={dos.dims.tecnica.status} small /> técnica</span></summary>
            <div className="grp-b"><Licencias dos={dos} /><Tecnica dos={dos} /></div>
          </details>
          <details id="g-sentido" className="grp" open={open.sentido} onToggle={toggle('sentido')}>
            <summary><span className="grp-t">¿Tiene sentido aquí?</span><span className="grp-s"><Badge s={dos.dims.comercial.status} small /> historia del local y entorno</span></summary>
            <div className="grp-b"><Historia dos={dos} />
              <h3>Entorno y competencia</h3>
              <p className="small muted">Oferta observada en el censo municipal (fuente: Open Data BCN), sobre el mapa real. La demanda va aparte, más abajo.</p>
              <Market parcelId={dos.parcel.id} concept={dos.concept.id} />
              <h3>Movimiento y demanda</h3>
              <Demand breakeven={dos.fin.ok ? dos.fin.breakeven.clients_day : null} />
              <h4>Oportunidades, como hipótesis</h4>
              <Hypotheses parcelId={dos.parcel.id} concept={dos.concept.id} />
            </div>
          </details>
          <details id="g-cuanto" className="grp" open={open.cuanto} onToggle={toggle('cuanto')}>
            <summary><span className="grp-t">¿Cuánto necesito?</span><span className="grp-s"><Badge s={dos.dims.financiera.status} small /> {dos.fin.ok ? `inversión estimada ${eur(dos.fin.investment.total)} · equilibrio ${dos.fin.breakeven.clients_day === null ? 'no alcanzable' : num(dos.fin.breakeven.clients_day) + ' clientes/día'}` : 'hipótesis por corregir'}</span></summary>
            <div className="grp-b"><p className="small muted">{dos.dims.financiera.text} Hipótesis de ejemplo: cámbialas por las tuyas.</p><Finance concept={dos.concept.id} unitId={dos.unit.id} /></div>
          </details>
          <p className="small muted grp-note">Los cuatro estados (regulatorio, técnico, comercial y financiero) son independientes: no los sumamos en una nota, y «datos insuficientes» no es aprobación ni prohibición.</p>
        </section>
        <Alternatives dos={dos} />
        <Franchises />
        <Ask />
        <Offer />
        <section className="band more">
          <Trace dos={dos} />
          <p className="row small"><a href="#comparar">Comparar con otro local</a><span aria-hidden="true">·</span><a href="#escenarios">Comparar los tres conceptos</a><span aria-hidden="true">·</span><a href="#informe">Exportar informe o JSON</a></p>
        </section>
      </>}
    </main>
  )
}

/* 1 · address and business concept, compact */
function Head() {
  const { p, d } = useStore()
  const P = parcelById(p.loc!.parcel_id)!, U = unitById(p.loc!.unit_id)!
  const [pickUnit, setPickUnit] = useState(false)
  const units = unitsOf(P.id)
  const unknownUnit = /unk$/.test(U.id)
  const bx = barrioByName(P.barrio)
  const lst = p.listing && p.listing.parcel_id === P.id ? p.listing : null
  return (
    <section className="band p-head">
      <Crumbs items={[['Explorar', 'explorar-barrios'], ...(bx ? [[bx.name, 'barrio-' + bx.slug] as [string, string]] : []), [P.label, null]]} />
      <p className="kicker">Pasaporte del local {P.fictional && <Fict />}</p>
      <h1>{P.label}</h1>
      <p className="p-meta">{P.barrio}, {P.distrito}
        <span className="sep" aria-hidden="true">·</span>
        <label className="inline-sel"><span className="sr">Qué quieres abrir</span>
          <select value={p.concept ?? ''} onChange={e => d({ t: 'concept', c: isConcept(e.target.value) ? e.target.value : null })} aria-label="Qué quieres abrir">
            <option value="">Concepto: aún no lo sé</option>
            {Object.values(CONCEPTS).map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </label>
      </p>
      <p className="small p-unit">
        {unknownUnit ? <>Analizamos <b>la dirección</b>: aún no sabemos qué local concreto es.</> : <>Local: <b>{U.label}</b>{U.census_link?.confidence === 'no_confirmado' ? ' (vínculo con el censo no confirmado)' : ''}.</>}{' '}
        {units.length > 1 && <button className="link sm" aria-expanded={pickUnit} onClick={() => setPickUnit(!pickUnit)}>{unknownUnit ? '¿Sabes cuál es?' : 'Cambiar'}</button>}
      </p>
      {pickUnit && (
        <fieldset className="pick unit-pick"><legend className="small">{P.curated || P.fictional ? '¿Qué inmueble es?' : '¿Qué puerta del censo es?'}</legend>
          <div className="pick-opts">{units.map(u => <label key={u.id} className={'pick-opt' + (u.id === U.id ? ' on' : '')}><input type="radio" name="unit" checked={u.id === U.id} onChange={() => { d({ t: 'loc', loc: { parcel_id: P.id, unit_id: u.id } }); setPickUnit(false) }} />{/unk$/.test(u.id) ? 'No lo sé' : u.label}</label>)}</div>
          <p className="small muted">{P.id === 'cc621' ? 'El censo usa puertas (LOC 10, LOC 20) y el Catastro inmuebles: no asignamos uno a otro por ti.' : P.curated || P.fictional ? '' : 'Las puertas salen del censo municipal. Aún no tenemos el Catastro de esta dirección: la superficie sigue siendo una pregunta abierta.'}</p>
        </fieldset>
      )}
      {lst && <ListingOrigin l={lst} />}
    </section>
  )
}

/* V4 · the listing the analysis came from: typed by the person, never read by Clau */
function ListingOrigin({ l }: { l: ListingReference }) {
  const { d } = useStore()
  const f = l.fields
  const bits = [f.rent_eur_month !== null && `alquiler ${eur(f.rent_eur_month)}/mes`, f.surface_m2 !== null && `${num(f.surface_m2)} m²`, f.transfer_price_eur !== null && `traspaso ${eur(f.transfer_price_eur)}`, f.declared_activity && `actividad indicada: «${f.declared_activity}»`].filter(Boolean)
  return (
    <div className="origin small">
      <p><b>Anuncio de origen</b>{l.portal || l.host ? ` · ${l.portal ?? l.host}` : ' · sin enlace'} · guardado el {fmtDate(l.saved_at)}. {bits.length ? `Datos que escribiste: ${bits.join(' · ')}.` : 'Sin datos añadidos.'}</p>
      <p className="muted">Clau no ha leído el anuncio. Nada de él confirma licencia, superficie ni disponibilidad.</p>
      <p className="origin-act">{l.url && <a href={l.url} target="_blank" rel="noreferrer noopener">Ver anuncio original</a>}
        <button className="link sm" onClick={() => d({ t: 'listing', l: null })}>Quitar anuncio</button></p>
    </div>
  )
}

/* 2–5 · answer, insight, risks, next action */
function Decision({ dos }: { dos: Dossier }) {
  const { d, toast } = useStore()
  const a = preliminary(dos)
  const ins = flash_insight({ location_id: dos.parcel.id, concept_id: dos.concept.id, unit_id: dos.unit.id })
  const rk = risks(dos)
  const blocked = a.tone === 'bloqueo'
  const coverage = dos.parcel.fictional ? null : dos.parcel.curated ? 'Fuentes: censo municipal 2016–2024, Catastro e informe urbanístico (sin valor normativo), consultados el 08/12/2026.' : 'Fuente: censo municipal 2016–2024. Para esta dirección aún no tenemos Catastro ni informe urbanístico: licencias y normas quedan como datos insuficientes.'
  return (
    <section className="band decision" aria-label="Resultado preliminar">
      <div className="d-col">
      <div className={'answer tone-' + a.tone}>
        <p className="kicker">Respuesta preliminar · {dos.concept.short.toLowerCase()}</p>
        <p className="answer-t">{a.headline}</p>
        <p>{a.why}</p>
        <p className="small answer-scope">{a.scope}{coverage && <> {coverage}</>}</p>
      </div>
      <div className="insight">
        <p className="kicker">Lo que encontramos</p>
        <p className="insight-t">{ins.headline}</p>
        <details className="small"><summary>Año por año</summary><ul className="plain">{ins.years.map(y => <li key={y}>{y}</li>)}</ul></details>
        <p className="small muted">{ins.caveat} {ins.evidence.slice(-1).map(e => <Source key={e} id={e} />)}</p>
      </div>
      </div>
      <div className="d-col">
      <div className="risks">
        <div className="risks-h"><h2>{blocked ? 'Lo que lo impide' : 'Antes de firmar, comprueba'}</h2>{rk.more > 0 && <span className="small muted">{rk.shown.length} de {rk.total}</span>}</div>
        <ol className="risk-list">
          {rk.shown.map(r => <li key={r.id} className={'risk st-' + r.status}><div className="risk-h"><b>{r.title}</b><Badge s={r.status} small /></div><p className="small">{firstSentence(r.text)}</p></li>)}
        </ol>
      </div>
      <div className="next">
        <p className="kicker">Tu próximo paso</p>
        <p className="next-t">{dos.next.title}</p>
        <p>{dos.next.text}</p>
        <div className="row">
          {blocked ? <><Btn kind="warm" to="escenarios">Ver otros conceptos en este local</Btn><Btn kind="ghost" to="inicio">Analizar otra dirección</Btn></>
            : <><Btn kind="warm" to="comprobar">Ver qué necesito comprobar</Btn><Btn kind="ghost" onClick={() => { d({ t: 'snapshot', reason: 'Guardado desde el análisis' }); toast('Análisis guardado en este navegador. Lo tienes en Mis proyectos.') }}>Guardar análisis</Btn></>}
        </div>
      </div>
      </div>
    </section>
  )
}

/* Concept unknown: answer at address level and one honest question */
function NoConcept() {
  const { p, d } = useStore()
  const ins = flash_insight({ location_id: p.loc!.parcel_id, unit_id: p.loc!.unit_id })
  return (
    <section className="band decision" aria-label="Resultado preliminar">
      <div className="d-col">
      <div className="answer tone-a_investigar">
        <p className="kicker">Respuesta preliminar · concepto sin decidir</p>
        <p className="answer-t">Para decirte si puedes abrir aquí, necesitamos saber qué quieres abrir.</p>
        <p>Las normas, la licencia y la técnica cambian mucho entre una cafetería sin cocina y un restaurante. Mientras lo decides, esto es lo que sabemos de la dirección.</p>
      </div>
      <div className="insight">
        <p className="kicker">Lo que encontramos</p>
        <p className="insight-t">{ins.headline}</p>
        <p className="small">{ins.around}</p>
        <p className="small muted">{ins.caveat} {ins.unknown}</p>
      </div>
      </div>
      <div className="d-col">
      <div className="next">
        <p className="kicker">Tu próximo paso</p>
        <p className="next-t">Compara qué haría falta para cada concepto en este local</p>
        <p>Cafetería, café con brunch o restaurante, con lo que hay que investigar y los números de ejemplo de cada uno.</p>
        <div className="row"><Btn kind="warm" to="escenarios">Comparar los tres conceptos</Btn></div>
        <p className="small">O elige directamente: {Object.values(CONCEPTS).map((c, i) => <span key={c.id}>{i > 0 && ' · '}<button className="link sm" onClick={() => { d({ t: 'concept', c: c.id }); d({ t: 'snapshot', reason: 'Primer análisis' }) }}>{NOUN[c.id]}</button></span>)}</p>
      </div>
      </div>
    </section>
  )
}

/* V4 · «Qué podría ser este local»: the other concepts, from the same rules; changing it updates everything */
function Alternatives({ dos }: { dos: Dossier }) {
  const { p, d } = useStore()
  const others = (Object.keys(CONCEPTS) as ConceptId[]).filter(c => c !== dos.concept.id)
  return (
    <section className="band alt" aria-labelledby="alt-h">
      <h2 id="alt-h">Qué podría ser este local</h2>
      <p className="small muted">Mismas fuentes y reglas, otro concepto. Cambiarlo actualiza todo el análisis y la exportación; el análisis actual queda guardado.</p>
      <ul className="alt-grid">{others.map(c => { const x = dossier(p, p.loc, c); if (!x) return null; const a = preliminary(x); const top = risks(x, 1).shown[0]; return (
        <li key={c} className={'alt-c tone-' + a.tone}>
          <b>{CONCEPTS[c].label}</b>
          <span className="small">{a.headline}</span>
          {top && <span className="small muted">Por confirmar: {top.title}.</span>}
          <button className="link sm" onClick={() => { d({ t: 'concept', c }); scrollTo({ top: 0 }) }}>Analizar como {CONCEPTS[c].short.toLowerCase()}</button>
        </li>) })}</ul>
      <p className="small"><a href="#escenarios">Comparar los tres conceptos con números</a></p>
    </section>
  )
}

/* V4 · fictional franchise profiles, after the analysis and the risks; max three; incompatibility shown, never hidden by a score */
function Franchises() {
  const { p, d } = useStore()
  const focus = p.explore.franchise ?? null
  // the franchise the person came from goes first and is marked; never re-ranked by anything commercial
  const ms = FRANCHISES.map(f => ({ f, m: matchFranchise(p, f.id) })).filter(x => x.m).sort((a, b) => Number(b.f.id === focus) - Number(a.f.id === focus)).slice(0, 3)
  if (!ms.length) return <section className="band frx" aria-labelledby="frx-h"><h2 id="frx-h">Franquicias que podrías explorar</h2><p className="small">Sin datos suficientes de este local para cruzarlo con los perfiles de ejemplo.</p></section>
  return (
    <section className="band frx" aria-labelledby="frx-h">
      <h2 id="frx-h">Franquicias que podrías explorar <Fict>Ejemplos ficticios</Fict></h2>
      <p className="small muted">Perfiles de ejemplo cruzados con este local, criterio a criterio. No son marcas ni ofertas, y no hay datos de territorio.</p>
      <ul className="fr-grid">{ms.map(({ f, m }) => (
        <li key={f.id} className={'fr-card m-' + m!.state + (f.id === focus ? ' focus' : '')}>
          {f.id === focus && <p className="fr-focus small">La que estás mirando · <button className="link sm" onClick={() => d({ t: 'focusFranchise', id: null })}>Quitar</button></p>}
          <h3 className="h4"><a href={'#franquicia-' + f.id}>{f.name}</a></h3>
          <p className={'fr-state m-' + m!.state}><b>{MATCH[m!.state].label}</b></p>
          <ul className="plain small">{m!.criteria.filter(c => c.state === 'incompatible' || c.state === 'condicionado').slice(0, 2).map(c => <li key={c.id}><b>{c.label}:</b> {c.text}</li>)}</ul>
          <p className="small muted">Falta saber: {m!.criteria.filter(c => c.state === 'desconocido').map(c => c.label.toLowerCase()).join(', ') || 'nada de lo que medimos'}.</p>
          <a className="small" href={'#franquicia-' + f.id}>Ver requisitos</a>
        </li>))}</ul>
    </section>
  )
}

/* Assistant, in context: suggested questions open the panel already asked */
function Ask() {
  const { setAi } = useStore()
  const qs = ['¿Qué hubo antes en este local?', '¿Qué me falta saber antes de firmar?', '¿Cuántos clientes necesito al día?']
  return (
    <section className="band ask" aria-label="Preguntas sobre este análisis">
      <p className="small"><b>¿Dudas sobre este análisis?</b> Pregúntale a Clau. Responde con los mismos datos y no puede cambiar el diagnóstico sin tu confirmación.</p>
      <div className="row">{qs.map(q => <button key={q} className="chip" onClick={() => setAi({ open: true, seed: q })}>{q}</button>)}<button className="link sm" onClick={() => setAi({ open: true, seed: null })}>Escribir otra pregunta</button></div>
    </section>
  )
}

/* Paid help comes last, quietly, and only from the launch catalogue */
function Offer() {
  const { p, dos } = useStore()
  const r = recommend(p, dos)[0]
  if (!r) return null
  const pr = priceOf(r.offer)
  return (
    <section className="band offer-q" aria-label="Si prefieres que lo investiguemos">
      <div className="oq">
        <div>
          <p className="kicker">¿Prefieres que lo investiguemos por ti?</p>
          <p><b>{r.offer.name}</b> · {pr.final}{pr.numeric && r.offer.price !== 'Gratis' ? ' IVA incl.' : ''}</p>
          <p className="small">{r.why}</p>
        </div>
        <p className="row small">{r.offer.id === 'report' && <a href="#servicios-ejemplo">Ver un informe de ejemplo</a>}<a href={'#servicios-' + r.offer.id}>Ver qué incluye</a></p>
      </div>
      <p className="small muted">Todo lo de esta página es gratis, también los avisos críticos.</p>
    </section>
  )
}

function Licencias({ dos }: { dos: Dossier }) {
  const rules = dos.feas.rules.filter(r => r.dimension === 'regulatoria')
  return (
    <div>
      <h3>Licencias y normas <Badge s={dos.dims.regulatoria.status} small /></h3>
      <p className="small muted">Licencia nueva y cambio de titularidad son trámites distintos. Que no encontremos una licencia no significa que no exista. {dos.regs.source}{dos.regs.as_of ? ` · ${fmtDate(dos.regs.as_of)}` : ''}.</p>
      <div className="rules">{rules.map(r => <RuleCard key={r.id} r={r} />)}</div>
      <h4>Normas asociadas a la parcela</h4>
      {dos.regs.regulations.length === 0 ? <p className="note">Aún no hemos incorporado el informe urbanístico de esta parcela, así que no listamos normas. {dos.regs.pending}</p> : <table className="stack tbl"><thead><tr><th>Norma</th><th>Para tu caso</th><th>Versión en Clau</th><th>Fuente</th></tr></thead>
        <tbody>{dos.regs.regulations.map(r => <tr key={r.id}><td><b>{r.ref}</b> · {r.title}{r.fictional && <> <Fict>Ficticia</Fict></>}</td><td>{r.applies}</td><td>{r.version} · {r.articles_structured ? 'artículos estructurados' : 'artículos sin estructurar'}</td><td className="small">{r.source}{r.source_url && <> · <a href={r.source_url} target="_blank" rel="noreferrer">abrir</a></>}</td></tr>)}</tbody></table>}
      {dos.regs.monitor && <p className="note">{dos.regs.monitor.note}</p>}
      <p className="small muted">Zona {dos.regs.zoning ?? 'sin datos'}.</p>
    </div>
  )
}

function Tecnica({ dos }: { dos: Dossier }) {
  const { d } = useStore()
  const rules = dos.feas.rules.filter(r => r.dimension === 'tecnica')
  const sug = rules.find(r => r.suggest)
  return (
    <div className="tec">
      <div>
        <h3>Viabilidad técnica <Badge s={dos.dims.tecnica.status} small /></h3>
        <p className="small muted">Cada respuesta recalcula las reglas. Ninguna adaptación garantiza la licencia: lo confirma un técnico y, al final, el Ajuntament.</p>
        {sug?.suggest && <div className="panel warn"><p>{sug.suggest.why} ¿Quieres cambiar el concepto a «Café y brunch»? El análisis anterior quedará guardado y marcado para revisión.</p><Btn onClick={() => d({ t: 'concept', c: sug.suggest!.concept })}>Cambiar a café y brunch</Btn></div>}
        <div className="rules">{rules.map(r => <RuleCard key={r.id} r={r} />)}</div>
      </div>
      <aside className="panel"><h4>Afina el análisis técnico (opcional)</h4><p className="small muted">Solo preguntas que cambian el resultado para {dos.concept.label.toLowerCase()}.</p><Questions all /></aside>
    </div>
  )
}

function Historia({ dos }: { dos: Dossier }) {
  const h = dos.hist
  return (
    <div>
      <h3>Historia observada</h3>
      <p className="small muted">Lo que el censo municipal vio en esta dirección en cada edición. {h.unit_link?.note}</p>
      <ol className="timeline">{h.observations.map(o => <li key={o.year}><b>{o.year}</b><div><p>{o.text}</p><p className="small muted">Cobertura: {o.coverage}</p><Source id={o.evidence} /></div></li>)}</ol>
      {h.census_rows.length > 0 && (
        <details className="small"><summary>Registros del censo en {dos.parcel.label} ({h.census_rows.length})</summary>
          <table className="tbl stack"><thead><tr><th>Año</th><th>Puerta</th><th>Actividad (taxonomía de ese año)</th><th>Rótulo</th></tr></thead>
            <tbody>{h.census_rows.map((r, i) => <tr key={i}><td>{r.year}</td><td>{r.door ?? 'sin puerta'}</td><td>{r.activity}</td><td>{r.name ?? '—'}</td></tr>)}</tbody></table></details>
      )}
      <ul className="caveats">{h.caveats.map(c => <li key={c}>{c}</li>)}</ul>
    </div>
  )
}

function Trace({ dos }: { dos: Dossier }) {
  const calls = [
    ['resolve_address', { address: dos.parcel.label }, `${dos.parcel.id} · ${dos.unit.id}`],
    ['get_location_history', { location_id: dos.parcel.id, unit_id: dos.unit.id }, `${dos.hist.observations.length} observaciones · vínculo ${dos.hist.unit_link?.confidence ?? '—'}`],
    ['get_regulations', { location_id: dos.parcel.id, concept_id: dos.concept.id }, dos.regs.regulations.map(r => r.ref).join(', ') || 'sin informe urbanístico'],
    ['analyze_catchment_area', { location_id: dos.parcel.id, concept_id: dos.concept.id, year: MARKET_YEAR, radius_m: 200 }, `${dos.market.direct_competitors} directos · ${dos.market.observed} observados`],
    ['check_activity_feasibility', { location_id: dos.parcel.id, unit_id: dos.unit.id, concept_id: dos.concept.id }, `regulatorio: ${STATUS[dos.feas.regulatory].label} · técnico: ${STATUS[dos.feas.technical].label} · ${dos.feas.rules.length} reglas`],
    ['estimate_business_viability', { concept_id: dos.concept.id, rent: dos.rent.rent, budget: dos.fin.ok ? dos.fin.budget.budget : null }, dos.fin.ok ? `equilibrio ${dos.fin.breakeven.clients_day ?? '—'} clientes/día` : 'hipótesis no válidas'],
  ] as const
  return (
    <details className="trace">
      <summary>Cómo lo sabemos</summary>
      <p className="small muted">Las seis funciones deterministas que componen este análisis. El asistente y la exportación usan exactamente las mismas. <a href="#datos">Datos y métodos</a></p>
      <ol>{calls.map(([n, i, o]) => <li key={n}><code>{n}</code> <span className="muted">{JSON.stringify(i)}</span><br />{o}</li>)}</ol>
    </details>
  )
}
