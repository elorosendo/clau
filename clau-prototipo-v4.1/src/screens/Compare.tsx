import { useState } from 'react'
import { CONCEPTS, PARCELS, unitsOf, type ConceptId } from '../data/model'
import { resolve_address, ToolError } from '../engine/tools'
import { MARKET_YEAR } from '../data/census'
import { DIM_LABEL, dossier, type DimKey, type Dossier } from '../engine/tools'
import { StaleBanner } from '../components/Shell'
import { Badge, Btn, Empty, Fict } from '../components/ui'
import { Questions } from '../components/Questions'
import { eur, go, locLabel, num, useStore } from '../store'

export function Scenarios() {
  const { p, d } = useStore()
  if (!p.loc) return <main id="main" tabIndex={-1} className="band"><Empty title="Aún no hay un local" text="Los escenarios se comparan sobre un local concreto." to="inicio" cta="Analizar una dirección" /></main>
  const all = (Object.keys(CONCEPTS) as ConceptId[]).map(c => dossier(p, p.loc, c)!)
  return (
    <main id="main" tabIndex={-1}>
      <section className="band">
        <p className="kicker"><a href="#pasaporte">← {locLabel(p.loc).split(' · ')[0]}</a></p>
        <h1>Tres formas de usar este local</h1>
        <p className="lead">Mismo local, mismo presupuesto. Cambia lo que hay que investigar, lo que cuesta y lo que depende de terceros.</p>
        <StaleBanner />
        <div className="scen-grid">
          {all.map(x => <ScenarioCol key={x.concept.id} x={x} current={p.concept === x.concept.id} onPick={() => { d({ t: 'concept', c: x.concept.id }); go('pasaporte') }} />)}
        </div>
        <section className="panel">
          <h2>Preguntas que cambian los tres escenarios</h2>
          <Questions all />
        </section>
      </section>
    </main>
  )
}
function ScenarioCol({ x, current, onPick }: { x: Dossier; current: boolean; onPick: () => void }) {
  const open = x.feas.rules.filter(r => r.status !== 'sin_bloqueo')
  return (
    <article className={'scen' + (current ? ' cur' : '')} aria-label={x.concept.label}>
      <header><h2>{x.concept.label}</h2>{current && <span className="pill">Concepto actual</span>}</header>
      <p className="small">{x.concept.description}</p>
      <ul className="dimlist">{(Object.keys(x.dims) as DimKey[]).map(k => <li key={k}><span>{DIM_LABEL[k]}</span><Badge s={x.dims[k].status} small /></li>)}</ul>
      <h4>Requisitos a investigar</h4>
      <ul className="plain small">{open.map(r => <li key={r.id}><b>{r.title}</b>{r.dependencies.length > 0 && <> · depende de {r.dependencies.join(', ').toLowerCase()}</>}</li>)}</ul>
      <h4>Números con hipótesis de ejemplo</h4>
      {x.fin.ok ? <dl className="kv small">
        <div><dt>Equilibrio</dt><dd>{x.fin.breakeven.clients_day === null ? 'No alcanzable' : `${num(x.fin.breakeven.clients_day)} clientes/día`}</dd></div>
        <div><dt>Inversión estimada</dt><dd>{eur(x.fin.investment.total)}</dd></div>
        <div><dt>Resultado base</dt><dd className={x.fin.scenarios[1].operating_result < 0 ? 'neg' : ''}>{eur(x.fin.scenarios[1].operating_result)}/mes</dd></div>
      </dl> : <p className="err small">Hipótesis no válidas.</p>}
      <p className="small"><b>Próxima acción:</b> {x.next.text}</p>
      {!current && <Btn onClick={onPick}>Analizar con este concepto</Btn>}
      {current && <Btn kind="ghost" to="pasaporte">Ir al pasaporte</Btn>}
    </article>
  )
}

export function CompareLocations() {
  const { p, d } = useStore()
  const [q, setQ] = useState('')
  const [msg, setMsg] = useState<string | null>(null)
  if (!p.loc || !p.concept) return <main id="main" tabIndex={-1} className="band"><Empty title="Primero, un local y un concepto" text="La comparación usa el mismo concepto y presupuesto en dos locales." to="inicio" cta="Analizar una dirección" /></main>
  const search = () => {
    try { const r = resolve_address({ address: q }); setMsg(r.status === 'ok' ? `Añadido: ${r.label}. Elige la puerta abajo.` : r.message + ('options' in r && r.options.length ? ' ' + r.options.join(' · ') : '')) }
    catch (e) { setMsg(e instanceof ToolError ? e.message : 'No se pudo interpretar la dirección.') }
  }
  const other = PARCELS.filter(x => x.id !== p.loc!.parcel_id)
  const A = dossier(p)!
  const B = p.compare ? dossier(p, p.compare, p.concept) : null
  return (
    <main id="main" tabIndex={-1}>
      <section className="band">
        <p className="kicker"><a href="#pasaporte">← {locLabel(p.loc).split(' · ')[0]} · {CONCEPTS[p.concept].short.toLowerCase()}</a></p>
        <h1>Comparar dos locales</h1>
        <p className="lead">Mismo concepto ({CONCEPTS[p.concept].label.toLowerCase()}) y mismo presupuesto ({p.budget === null ? 'sin indicar' : eur(p.budget)}). Cada local usa sus propios datos: nunca trasladamos datos de uno a otro.</p>
        <form className="entry-row cmp-search" onSubmit={e => { e.preventDefault(); search() }}>
          <label htmlFor="cmp-q" className="sr-only">Otra dirección</label>
          <input id="cmp-q" value={q} onChange={e => setQ(e.target.value)} placeholder="Añadir otra dirección de Barcelona" />
          <button className="btn" type="submit">Añadir</button>
        </form>
        {msg && <p className="small" role="status">{msg}</p>}
        <fieldset className="choice"><legend>Segundo local</legend>
          <div className="opts">{other.flatMap(o => unitsOf(o.id).filter(u => !u.id.endsWith('unk')).map(u => (
            <label key={u.id} className={'opt' + (p.compare?.unit_id === u.id ? ' on' : '')}><input type="radio" name="cmp" checked={p.compare?.unit_id === u.id} onChange={() => d({ t: 'compare', loc: { parcel_id: o.id, unit_id: u.id } })} /><span><b>{o.label}</b><small>{u.label}{o.fictional ? ' · ficticio' : ''}</small></span></label>
          )))}</div>
        </fieldset>
        {!B ? <p className="muted">Elige el segundo local para ver la comparación.</p> : (
          <>
            {(A.parcel.fictional || B.parcel.fictional) && <p className="note">Uno de los dos locales es ficticio. Sirve para probar la comparación, no para decidir.</p>}
            <div className="cmp scroll">
              <table className="tbl">
                <thead><tr><th scope="col">Dimensión</th><th scope="col">{locLabel(p.loc)}</th><th scope="col">{locLabel(p.compare)} {B.parcel.fictional && <Fict>Ficticio</Fict>}</th></tr></thead>
                <tbody>
                  {(Object.keys(A.dims) as DimKey[]).map(k => <tr key={k}><th scope="row">{DIM_LABEL[k]}</th><td><Badge s={A.dims[k].status} small /><br /><span className="small">{A.dims[k].text}</span></td><td><Badge s={B.dims[k].status} small /><br /><span className="small">{B.dims[k].text}</span></td></tr>)}
                  <tr><th scope="row">Superficie</th><td>{A.unit.surface_m2 ? A.unit.surface_m2 + ' m²' : 'Desconocida'}</td><td>{B.unit.surface_m2 ? B.unit.surface_m2 + ' m²' : 'Desconocida'}</td></tr>
                  <tr><th scope="row">Alquiler</th><td>{eur(A.rent.rent)}/mes{A.rent.example && ' (ejemplo)'}</td><td>{eur(B.rent.rent)}/mes{B.rent.example && ' (ejemplo)'}</td></tr>
                  <tr><th scope="row">Equilibrio</th><td>{A.fin.ok ? (A.fin.breakeven.clients_day ?? '—') + ' clientes/día' : '—'}</td><td>{B.fin.ok ? (B.fin.breakeven.clients_day ?? '—') + ' clientes/día' : '—'}</td></tr>
                  <tr><th scope="row">Inversión total</th><td>{A.fin.ok ? eur(A.fin.investment.total) : '—'}</td><td>{B.fin.ok ? eur(B.fin.investment.total) : '—'}</td></tr>
                  <tr><th scope="row">Competidores directos ({MARKET_YEAR}, 200 m)</th><td>{A.market.direct_competitors ?? '—'}</td><td>{B.market.direct_competitors ?? '—'}</td></tr>
                  <tr><th scope="row">Historia</th><td className="small">{A.hist.observations.map(o => `${o.year}: ${o.text}`).join(' ')}</td><td className="small">{B.hist.observations.map(o => `${o.year}: ${o.text}`).join(' ')}</td></tr>
                  <tr><th scope="row">Próxima acción</th><td className="small">{A.next.text}</td><td className="small">{B.next.text}</td></tr>
                </tbody>
              </table>
            </div>
            <p className="small muted">La comparación usa las mismas hipótesis de ventas y costes; solo cambian el alquiler y los datos del local. Para cambiar el alquiler de un local, ábrelo como local principal.</p>
            <div className="row"><Btn kind="ghost" onClick={() => { const a = p.loc!; d({ t: 'loc', loc: p.compare! }); d({ t: 'compare', loc: a }); go('pasaporte') }}>Abrir el segundo como principal</Btn></div>
          </>
        )}
      </section>
    </main>
  )
}
