import { useEffect, useRef, useState } from 'react'
import { Ill } from '../components/Kit'
import { UniversalSearch } from '../components/Search'
import { FEATURED, LAST, barrioBySlug, fmt, pct } from '../data/barrios'
import { bcnReady, loadBcn } from '../data/bcn'
import { linkCurated } from '../data/dynamic'
import { CONCEPTS, unitsOf, type ConceptId } from '../data/model'
import { resolve_address, ToolError, type Resolve } from '../engine/tools'
import { looksLikeUrl } from '../engine/listing'
import { handoff } from '../engine/search'
import { go, locLabel, useStore } from '../store'

export type Pick = ConceptId | 'nose'
export const CONCEPT_CHOICES: { v: Pick; l: string; d: string }[] = [
  { v: 'cafe_sin_cocina', l: 'Cafetería', d: CONCEPTS.cafe_sin_cocina.description },
  { v: 'cafe_brunch', l: 'Café y brunch', d: CONCEPTS.cafe_brunch.description },
  { v: 'restaurante', l: 'Restaurante', d: CONCEPTS.restaurante.description },
  { v: 'nose', l: 'Aún no lo sé', d: 'Empezamos por lo que sabemos de la dirección y te enseñamos qué cambia según el concepto.' },
]

/** Starts (or restarts) the analysis: address-level, no unit, no budget, no questionnaire. */
export function useStartAnalysis() {
  const { d } = useStore()
  return (parcelId: string, pick: Pick | null) => {
    const units = unitsOf(parcelId)
    const unit = units.find(u => /unk$/.test(u.id)) ?? units[0]
    d({ t: 'entry', v: 'local' })
    d({ t: 'loc', loc: { parcel_id: parcelId, unit_id: unit.id } })
    if (pick && pick !== 'nose') { d({ t: 'concept', c: pick }); d({ t: 'snapshot', reason: 'Primer análisis' }) }
    else d({ t: 'concept', c: null })
    go('pasaporte')
  }
}

export function ConceptPicker({ value, onChange, name = 'concept', legend = '¿Qué quieres abrir?' }: { value: Pick | null; onChange: (v: Pick) => void; name?: string; legend?: string }) {
  const sel = CONCEPT_CHOICES.find(c => c.v === value)
  return (
    <fieldset className="pick">
      <legend>{legend}</legend>
      <div className="pick-opts">
        {CONCEPT_CHOICES.map(c => (
          <label key={c.v} className={'pick-opt' + (value === c.v ? ' on' : '')}>
            <input type="radio" name={name} checked={value === c.v} onChange={() => onChange(c.v)} />{c.l}
          </label>
        ))}
      </div>
      <p className="small muted pick-hint" aria-live="polite">{sel ? sel.d : 'Si no lo eliges, empezamos por la dirección.'}</p>
    </fieldset>
  )
}

/* V4 · #analizar: the V3.3 entry form (address + optional activity), unchanged in substance. */
export function Analyze() {
  const { p } = useStore()
  const start = useStartAnalysis()
  const [text, setText] = useState('')
  const [pick, setPick] = useState<Pick | null>(p.explore.concept)
  const [res, setRes] = useState<Resolve | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const inp = useRef<HTMLInputElement>(null)
  useEffect(() => { inp.current?.focus() }, [])
  const submit = async (addr = text) => {
    setErr(null); setRes(null)
    if (looksLikeUrl(addr.trim())) { handoff.url = addr.trim(); go('importar'); return }
    if (!bcnReady()) { setBusy(true); try { await loadBcn(); linkCurated() } catch { setBusy(false); setErr('No se pudo cargar el censo en este navegador.'); return } setBusy(false) }
    try {
      const r = resolve_address({ address: addr })
      if (r.status === 'ok') start(r.parcel_id, pick)
      else setRes(r)
    } catch (e) { setErr(e instanceof ToolError ? e.message : 'No se pudo interpretar la dirección.') }
  }
  const choose = (o: string) => { setText(o); void submit(o) }
  return (
    <main id="main" tabIndex={-1} className="band analyze">
      <div className="an-in">
        <p className="kicker">Analizar un local</p>
        <h1>¿Puedes abrir tu negocio en este local?</h1>
        <p className="lead">Escribe la dirección. Te decimos qué sabemos, qué falta comprobar y cuál es el siguiente paso. Gratis y sin registro.</p>
        <form className="entry" onSubmit={e => { e.preventDefault(); void submit() }} noValidate>
          <label htmlFor="addr">Dirección en Barcelona</label>
          <input id="addr" ref={inp} value={text} onChange={e => { setText(e.target.value); setRes(null); setErr(null) }} placeholder="p. ej. Carrer de Blai 47" autoComplete="street-address" aria-describedby="addr-help" aria-invalid={!!err} />
          {err && <p className="err small" role="alert">{err}</p>}
          {res && <AddressIssue r={res} onPick={choose} />}
          {busy && <p className="us-busy small" role="status"><span className="dot" aria-hidden="true" /> Cargando el censo de locales de Barcelona…</p>}
          <ConceptPicker value={pick} onChange={setPick} legend="¿Qué quieres abrir? (opcional)" />
          <div className="entry-actions">
            <button className="btn warm" type="submit">Ver análisis gratis</button>
          </div>
          <p id="addr-help" className="small muted">Cubrimos Barcelona ciudad, locales en planta baja, con el censo municipal 2016–2024. <button type="button" className="link sm" onClick={() => start('cc621', 'cafe_sin_cocina')}>Ver un ejemplo</button></p>
        </form>
        <ul className="an-alt small">
          <li><a href="#importar">¿Has visto un anuncio? Pega el enlace</a></li>
          <li><a href="#idea">Todavía no tengo local: define qué necesitas</a></li>
          <li><a href="#explorar-barrios">Prefiero empezar por un barrio</a></li>
        </ul>
        {p.loc && <p className="resume small">Tienes un análisis en curso: <a href="#pasaporte">{locLabel(p.loc).split(' · ')[0]}{p.concept ? ` · ${CONCEPTS[p.concept].short.toLowerCase()}` : ''}</a></p>}
      </div>
    </main>
  )
}

/* V4 · Home: discovery before forms. One orange action (Buscar). */
export function Home() {
  const { p } = useStore()
  const start = useStartAnalysis()
  return (
    <main id="main" tabIndex={-1} className="home v4">
      <section className="hero4 band">
        <div className="h4-copy">
          <p className="kicker">Barcelona · locales en planta baja</p>
          <h1>Encuentra el lugar para tu próximo negocio.</h1>
          <p className="lead">Explora barrios, analiza locales y descubre qué necesitas para abrir. Datos y especialistas, en un solo lugar.</p>
          <UniversalSearch />
          {p.loc && <p className="resume small">Sigue donde lo dejaste: <a href="#pasaporte">{locLabel(p.loc).split(' · ')[0]}{p.concept ? ` · ${CONCEPTS[p.concept].short.toLowerCase()}` : ''}</a></p>}
        </div>
        <div className="h4-art" aria-hidden="true"><span className="tile" style={{ background: '#F2E443' }}><Ill id="openBlock" size={220} /></span></div>
      </section>

      <section className="band h4-sec" aria-labelledby="bx-h">
        <div className="sec-head"><h2 id="bx-h">Explora Barcelona</h2><a href="#explorar-barrios" className="small">Ver todos los barrios</a></div>
        <ul className="bx-grid">
          {FEATURED.map(f => { const b = barrioBySlug(f.slug)!; const a = b.years[LAST]; return (
            <li key={f.slug} className="bx-card">
              <a href={'#barrio-' + b.slug}>
                <span className="bx-name">{f.alias}</span>
                <span className="small muted">{b.name === f.alias ? b.district : `${b.name} · ${b.district}`}</span>
                <span className="bx-facts small"><b>{fmt(a.total)}</b> locales en planta baja</span>
                <span className="small"><b>{pct(a.food, a.total)} %</b> restauración y bares</span>
                <span className="small"><b>{fmt(a.vacant)}</b> vacíos</span>
                <span className="bx-src small muted">Censo municipal {LAST}</span>
                <span className="bx-cta small">Explorar barrio</span>
              </a>
            </li>) })}
        </ul>
        <p className="small muted">Destinos para empezar a explorar, no un ranking. Contamos lo que el censo observó; no tenemos datos de demanda.</p>
      </section>

      <section className="band h4-sec" aria-labelledby="lx-h">
        <div className="sec-head"><h2 id="lx-h">Locales para investigar</h2><a href="#explorar-locales" className="small">Ver en Explorar</a></div>
        <ul className="lx-grid">
          <li className="lx-card"><p className="kicker">el Clot · dirección real</p><h3>Consell de Cent 621</h3><p className="small">El censo anotó hostelería en 2016, 2019 y 2022 y un local vacío en alquiler en 2024. Sin anuncio: es un caso de estudio.</p><button className="link" onClick={() => start('cc621', p.explore.concept)}>Analizar local</button></li>
          <li className="lx-card"><p className="kicker">Ficticio · para probar</p><h3>Carrer de la Mostra 14</h3><p className="small">Local inventado de 82 m² con alquiler pedido de 1.900 €/mes. Sirve para ver una comparación y un bloqueo.</p><button className="link" onClick={() => start('fic01', p.explore.concept)}>Analizar local</button></li>
          <li className="lx-card lx-link"><p className="kicker">¿Has visto un anuncio?</p><h3>Pega el enlace</h3><p className="small">No leemos el anuncio: guardamos la fuente y te pedimos los datos que conozcas para analizar la dirección.</p><a href="#importar">Pegar enlace</a></li>
        </ul>
        <p className="small muted">Clau no publica anuncios ni intermedia. Un local vacío en el censo no significa que esté disponible hoy.</p>
      </section>

      <section className="band h4-sec" aria-labelledby="hw-h">
        <h2 id="hw-h">Así funciona Clau</h2>
        <ol className="hw-grid">
          <li className="hw y"><Ill id="balloon" size={72} /><p className="hw-t">Tell us.</p><p>Cuéntanos qué negocio tienes en mente: un barrio, una dirección o un anuncio.</p></li>
          <li className="hw l"><Ill id="layers" size={72} /><p className="hw-t">We investigate.</p><p>Cruzamos datos, historia y normativa del local, con fuentes y fechas.</p></li>
          <li className="hw m"><Ill id="acquire" size={72} /><p className="hw-t">Move forward.</p><p>Descubre qué falta comprobar, quién puede resolverlo y cómo avanzar.</p></li>
        </ol>
      </section>

      <section className="band h4-sec" aria-labelledby="ix-h">
        <div className="ix">
          <div className="ix-head"><h2 id="ix-h">Intelligence meets experience.</h2><p>Tecnología para entender. Especialistas para avanzar.</p></div>
          <ul className="ix-grid">
            <li><b>Diagnóstico</b><span>Análisis gratis y Location Report: qué sabemos, qué falta y cuánto cuesta.</span></li>
            <li><b>Validación</b><span>Expert Review: un técnico colegiado revisa lo que no se resuelve desde la mesa.</span></li>
            <li><b>Ejecución</b><span>Find y Acquire, bajo petición. Obra, operación y marca, en preparación.</span></li>
          </ul>
          <a className="btn ink" href="#servicios">Ver cómo podemos ayudarte</a>
        </div>
      </section>
    </main>
  )
}

function AddressIssue({ r, onPick }: { r: Resolve; onPick: (o: string) => void }) {
  if (r.status === 'ok') return null
  return (
    <div className="issue" role="alert">
      <p className="small">{r.message}</p>
      {'options' in r && r.options.length > 0 && <div className="row">{r.options.map(o => <button type="button" key={o} className="chip" onClick={() => onPick(o)}>{o}</button>)}</div>}
    </div>
  )
}

