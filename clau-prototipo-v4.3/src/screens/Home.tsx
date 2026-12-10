import { useEffect, useRef, useState } from 'react'
import { Ill } from '../components/Kit'
import { UniversalSearch } from '../components/Search'
import { FEATURED, barrioBySlug } from '../data/barrios'
import { HeroGrid } from '../components/Blocks'
import { Photo } from '../components/Photo'
import { FRANCHISES, franchiseById } from '../data/franchises'
import { BarrioCard, FranchiseCard, LocationCards } from '../components/Cards'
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

/* V4.2 · Home. Show more, say less: search first, discovery second, explanation third.
   One orange action (Buscar). Sample queries live in the autocomplete. Consell de Cent 621 appears once. */
const INTENTS: { label: string; href: string }[] = [
  { label: 'Abrir un negocio', href: '#idea' },
  { label: 'Encontrar un local', href: '#explorar-locales' },
  { label: 'Explorar franquicias', href: '#explorar-franquicias' },
  { label: 'Mejorar mi negocio', href: '#servicios-negocio' },
]

export function Home() {
  const { p } = useStore()
  return (
    <main id="main" tabIndex={-1} className="home v42">
      <section className="hero42 band">
        <div className="h42-copy">
          <h1>Tu próximo negocio empieza aquí.</h1>
          <p className="lead">Explora barrios, locales y franquicias.</p>
          <UniversalSearch />
          <p className="map-entry"><a href="#explorar-mapa">Explorar en el mapa <span aria-hidden="true">→</span></a></p>
          {p.loc && <p className="resume small">Sigue con <a href="#pasaporte">{locLabel(p.loc).split(' · ')[0]}{p.concept ? ` · ${CONCEPTS[p.concept].short.toLowerCase()}` : ''}</a></p>}
        </div>
        <div className="h42-art h43"><Photo id="barrio-poblenou" eager sizes="(max-width: 900px) 100vw, 46vw" /><HeroGrid className="h43-blocks" /></div>
      </section>

      <section className="band h42-sec" aria-labelledby="in-h">
        <h2 id="in-h">¿Qué tienes en mente?</h2>
        <ul className="intents">{INTENTS.map(x => <li key={x.href}><a href={x.href}><span>{x.label}</span><span className="arr" aria-hidden="true">→</span></a></li>)}</ul>
      </section>

      <section className="band h42-sec" aria-labelledby="bx-h">
        <div className="sec-head"><h2 id="bx-h">Explora Barcelona.</h2><a href="#explorar-barrios" className="small">Ver los 73 barrios</a></div>
        <ul className="bx-grid v42">
          {FEATURED.map((f, i) => <BarrioCard key={f.slug} b={barrioBySlug(f.slug)!} title={f.title} i={i} />)}
        </ul>
      </section>

      <section className="band h42-sec" aria-labelledby="po-h">
        <div className="sec-head"><h2 id="po-h">Descubre posibilidades.</h2><a href="#explorar-franquicias" className="small">Ver franquicias</a></div>
        <h3 className="sub-h">Franquicias de ejemplo</h3>
        <ul className="fr-grid v42">{FRANCHISES.map((f, i) => <FranchiseCard key={f.id} f={f} i={i} compact />)}</ul>
        <h3 className="sub-h">Ejemplos de análisis</h3>
        <LocationCards withImport={false} row />
      </section>

      <section className="band h42-sec" aria-labelledby="hw-h">
        <h2 id="hw-h">Así funciona Clau.</h2>
        <ol className="hw-grid v42">
          <li className="hw y"><Ill id="balloon" size={72} /><p className="hw-t">Tell us.</p><p>Tu idea. Tu local. Tu negocio.</p></li>
          <li className="hw l"><Ill id="layers" size={72} /><p className="hw-t">We investigate.</p><p>Datos, historia y normativa.</p></li>
          <li className="hw m"><Ill id="openBlock" size={72} /><p className="hw-t">Move forward.</p><p>Decide con más información.</p></li>
        </ol>
      </section>

      <section className="band h42-sec" aria-labelledby="ix-h">
        <div className="ix42">
          <div><h2 id="ix-h">Intelligence meets experience.</h2><p>Tecnología para entender. Especialistas para avanzar.</p></div>
          <a className="btn ink" href="#servicios">Ver servicios</a>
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

