import { useEffect, useRef, useState } from 'react'
import { Ill } from '../components/Kit'
import { UniversalSearch } from '../components/Search'
import { FEATURED, barrioBySlug } from '../data/barrios'
import { HeroGrid } from '../components/Blocks'
import { franchiseById } from '../data/franchises'
import { BarrioCard, LocationCards } from '../components/Cards'
import { bcnReady, loadBcn } from '../data/bcn'
import { linkCurated } from '../data/dynamic'
import { CONCEPTS, unitsOf, type ConceptId } from '../data/model'
import { resolve_address, ToolError, type Resolve } from '../engine/tools'
import { looksLikeUrl } from '../engine/listing'
import { handoff, session } from '../engine/search'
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
  const { p, d } = useStore()
  const start = useStartAnalysis()
  const [text, setText] = useState('')
  const focusFr = p.explore.franchise ? franchiseById(p.explore.franchise) : undefined
  // V4.1: coming from a franchise, its concept is preselected (visible and changeable), so the comparison is not lost
  const [pick, setPick] = useState<Pick | null>(focusFr?.concept ?? p.explore.concept)
  const [res, setRes] = useState<Resolve | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const inp = useRef<HTMLInputElement>(null)
  useEffect(() => { inp.current?.focus() }, [])
  const submit = async (addr = text) => {
    setErr(null); setRes(null)
    if (looksLikeUrl(addr.trim())) { handoff.url = addr.trim(); session.set('import.url', addr.trim()); go('importar'); return }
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
        {focusFr && <p className="sel small" role="status">Para comparar con <b>{focusFr.name}</b> (ficticia). Hemos marcado su concepto; puedes cambiarlo. <button type="button" className="link sm" onClick={() => d({ t: 'focusFranchise', id: null })}>Quitar</button></p>}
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

/* V4.1 · Home: discovery first. One orange action (Buscar); the search comes before any art on small screens. */
export function Home() {
  const { p } = useStore()
  const start = useStartAnalysis()
  return (
    <main id="main" tabIndex={-1} className="home v41">
      <section className="hero41 band">
        <div className="h41-copy">
          <p className="kicker">Inteligencia para tu próximo negocio · Barcelona</p>
          <h1>Tu próximo negocio empieza aquí.</h1>
          <p className="lead">Explora barrios, descubre oportunidades y analiza un local antes de decidir.</p>
          <UniversalSearch />
          {p.loc && <p className="resume small">Sigue donde lo dejaste: <a href="#pasaporte">{locLabel(p.loc).split(' · ')[0]}{p.concept ? ` · ${CONCEPTS[p.concept].short.toLowerCase()}` : ''}</a></p>}
        </div>
        <div className="h41-art"><HeroGrid /></div>
      </section>

      <section className="band h4-sec" aria-labelledby="bx-h">
        <div className="sec-head"><h2 id="bx-h">Explora Barcelona</h2><a href="#explorar-barrios" className="small">Ver todos los barrios</a></div>
        <ul className="bx-grid">
          {FEATURED.map((f, i) => <BarrioCard key={f.slug} b={barrioBySlug(f.slug)!} alias={f.alias} i={i} />)}
        </ul>
        <p className="small muted">Para empezar a explorar, no un ranking. Cada dato es lo que observó el censo municipal; no medimos demanda.</p>
      </section>

      <section className="band h4-sec" aria-labelledby="lx-h">
        <div className="sec-head"><h2 id="lx-h">Descubre oportunidades</h2><a href="#explorar-locales" className="small">Ver en Explorar</a></div>
        <LocationCards />
        <p className="small muted">Clau no publica anuncios ni intermedia. Un local vacío en el censo no significa que esté disponible hoy.</p>
      </section>

      <section className="band h4-sec" aria-labelledby="nv-h">
        <div className="nv">
          <div className="nv-head"><h2 id="nv-h">Lo que no ves en un anuncio</h2><p className="small muted">Un ejemplo real: Consell de Cent 621, en el Clot.</p></div>
          <ol className="nv-grid">
            <li><p className="nv-k">Lo que se observó</p><p>El censo municipal registró hostelería en esta dirección en 2016, 2019 y 2022. En 2024 anotó un local vacío en alquiler.</p></li>
            <li><p className="nv-k">Lo que no sabemos</p><p>Si hay una licencia vigente y para qué actividad. Que hubo un restaurante no significa que puedas abrir otro.</p></li>
            <li><p className="nv-k">El siguiente paso</p><p>Pedir al propietario la licencia o comunicación previa, la nota simple y el plano del local.</p></li>
          </ol>
          <button className="link" onClick={() => start('cc621', p.explore.concept)}>Ver el análisis de este local</button>
        </div>
      </section>

      <section className="band h4-sec" aria-labelledby="hw-h">
        <div className="hw-head"><h2 id="hw-h">De una pregunta a una decisión.</h2><p className="muted">Así funciona Clau.</p></div>
        <ol className="hw-grid">
          <li className="hw y"><span className="hw-top"><span className="hw-n">01 / How it works</span><Ill id="balloon" size={64} /></span><p className="hw-t">Tell us.</p><p>Cuéntanos qué negocio tienes en mente: un barrio, una dirección o un anuncio.</p></li>
          <li className="hw l"><span className="hw-top"><span className="hw-n">02 / How it works</span><Ill id="layers" size={64} /></span><p className="hw-t">We investigate.</p><p>Cruzamos datos, historia y normativa del local, con fuentes y fechas.</p></li>
          <li className="hw m"><span className="hw-top"><span className="hw-n">03 / How it works</span><Ill id="acquire" size={64} /></span><p className="hw-t">Move forward.</p><p>Descubre qué falta comprobar, quién puede resolverlo y cómo avanzar.</p></li>
        </ol>
      </section>

      <section className="band h4-sec" aria-labelledby="ix-h">
        <div className="ix41">
          <div className="ix-head"><h2 id="ix-h">Intelligence meets experience.</h2><p>Tecnología para entender. Especialistas para avanzar.</p></div>
          <ol className="ix-list">
            <li><span className="ix-n">01</span><span><b>Diagnóstico.</b> Entendemos el local y tu proyecto: análisis gratis y Location Report.</span></li>
            <li><span className="ix-n">02</span><span><b>Validación.</b> Un técnico colegiado revisa lo que no se resuelve desde la mesa (Expert Review).</span></li>
            <li><span className="ix-n">03</span><span><b>Ejecución.</b> Find y Acquire, bajo petición. Obra, operación y marca, en preparación.</span></li>
          </ol>
          <p className="ix-more"><a href="#servicios">Ver servicios</a> <span className="muted">·</span> <a href="#servicios-negocio">¿Ya tienes un negocio?</a></p>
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

