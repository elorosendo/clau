import { useEffect, useRef, useState } from 'react'
import { HeroArt } from '../components/Art'
import { CONCEPTS, unitsOf, type ConceptId } from '../data/model'
import { newProject } from '../engine/project'
import { NOUN, preliminary, risks } from '../engine/answer'
import { dossier, flash_insight, resolve_address, ToolError, type Resolve } from '../engine/tools'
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

export function Home() {
  const { p } = useStore()
  const start = useStartAnalysis()
  const [text, setText] = useState('')
  const [pick, setPick] = useState<Pick | null>(null)
  const [res, setRes] = useState<Resolve | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const inp = useRef<HTMLInputElement>(null)
  useEffect(() => { if (location.hash === '#analizar') inp.current?.focus() }, [])
  const submit = (addr = text) => {
    setErr(null); setRes(null)
    try {
      const r = resolve_address({ address: addr })
      if (r.status === 'ok') start(r.parcel_id, pick)
      else setRes(r)
    } catch (e) { setErr(e instanceof ToolError ? e.message : 'No se pudo interpretar la dirección.') }
  }
  const choose = (o: string) => { setText(o); submit(o) }
  return (
    <main id="main" tabIndex={-1} className="home">
      <section className="hero band">
        <div className="hero-copy">
          <h1>¿Puedes abrir tu negocio en este local?</h1>
          <p className="lead">Consulta su historia, los requisitos y lo que debes comprobar antes de firmar.</p>
          <form className="entry" onSubmit={e => { e.preventDefault(); submit() }} noValidate>
            <label htmlFor="q">Dirección en Barcelona</label>
            <input id="q" ref={inp} value={text} onChange={e => { setText(e.target.value); setRes(null); setErr(null) }} placeholder="p. ej. Carrer de Blai 47" autoComplete="street-address" aria-describedby="q-help" aria-invalid={!!err} />
            {err && <p className="err small" role="alert">{err}</p>}
            {res && <AddressIssue r={res} onPick={choose} />}
            <ConceptPicker value={pick} onChange={setPick} />
            <div className="entry-actions">
              <button className="btn warm" type="submit">Ver análisis gratis</button>
              <a className="btn ghost" href="#idea">Todavía no tengo local</a>
            </div>
            <p id="q-help" className="small muted">Gratis y sin registro. Cubrimos Barcelona ciudad, locales en planta baja, con el censo municipal 2016–2024. <button type="button" className="link sm" onClick={() => start('cc621', 'cafe_sin_cocina')}>Ver un ejemplo</button></p>
          </form>
          {p.loc && <p className="resume small">Tienes un análisis en curso: <a href="#pasaporte">{locLabel(p.loc).split(' · ')[0]}{p.concept ? ` · ${CONCEPTS[p.concept].short.toLowerCase()}` : ''}</a></p>}
        </div>
        <div className="hero-pic" aria-hidden="true"><HeroArt /></div>
      </section>
      <Example onOpen={() => start('cc621', 'cafe_sin_cocina')} />
      <section className="band trust" aria-label="Cómo trabajamos">
        <ul>
          <li><b>Con fuentes</b><span>Cada dato dice de dónde sale y de qué fecha es.</span></li>
          <li><b>Sin promesas</b><span>No es una licencia. Te decimos qué comprobar y quién puede confirmarlo.</span></li>
          <li><b>Sin intermediar</b><span>No somos una inmobiliaria ni cobramos por cerrar un alquiler.</span></li>
        </ul>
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

/** What an answer looks like, computed live from the real Consell de Cent 621 case. */
function Example({ onOpen }: { onOpen: () => void }) {
  const ex = dossier({ ...newProject(), loc: { parcel_id: 'cc621', unit_id: 'cc621-unk' }, concept: 'cafe_sin_cocina' })!
  const a = preliminary(ex), ins = flash_insight({ location_id: 'cc621', concept_id: 'cafe_sin_cocina', unit_id: 'cc621-unk' }), rk = risks(ex)
  return (
    <section className="band example" aria-labelledby="ex-h">
      <div className="ex-head">
        <p className="kicker">Así responde Clau</p>
        <h2 id="ex-h">«¿Puedo abrir {NOUN.cafe_sin_cocina} en Consell de Cent 621?»</h2>
      </div>
      <div className="ex-card">
        <p className="ex-answer">{a.headline}</p>
        <p className="small"><b>Lo que encontramos:</b> {ins.headline}</p>
        <p className="small"><b>Antes de firmar:</b> {rk.shown.map(r => r.title).join(' · ')}.</p>
        <button className="link" onClick={onOpen}>Ver el análisis completo de este ejemplo</button>
      </div>
    </section>
  )
}
