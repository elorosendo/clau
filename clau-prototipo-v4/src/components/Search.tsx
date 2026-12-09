/* V4 · Universal search: one field for a barrio, an address, a listing link or an intention.
   Census-dependent steps wait for the real census load and say so (no fake timers). */
import { useEffect, useId, useRef, useState } from 'react'
import { bcnReady, loadBcn } from '../data/bcn'
import { linkCurated } from '../data/dynamic'
import { CONCEPTS, type ConceptId } from '../data/model'
import { classify, handoff, suggest, type SearchResult, type Suggestion } from '../engine/search'
import { resolve_address, ToolError, type Resolve } from '../engine/tools'
import { go, useStore } from '../store'
import { useStartAnalysis } from '../screens/Home'

const TYPE: Record<Suggestion['type'], string> = { barrio: 'Barrios', district: 'Distritos', calle: 'Direcciones', concepto: 'Qué quieres abrir', enlace: 'Enlace' }

export function UniversalSearch({ autoFocus = false, examples = true, id = 'q' }: { autoFocus?: boolean; examples?: boolean; id?: string }) {
  const { p, d } = useStore()
  const start = useStartAnalysis()
  const [text, setText] = useState('')
  const [res, setRes] = useState<SearchResult | null>(null)
  const [addr, setAddr] = useState<Resolve | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [focus, setFocus] = useState(false)
  const inp = useRef<HTMLInputElement>(null)
  const sid = useId()
  useEffect(() => { if (autoFocus) inp.current?.focus() }, [autoFocus])
  const reset = () => { setRes(null); setAddr(null); setErr(null) }

  const runAddress = async (q: string, concept: ConceptId | null) => {
    if (!bcnReady()) {
      setBusy('Cargando el censo de locales de Barcelona para encontrar la dirección…')
      try { await loadBcn(); linkCurated() } catch { setBusy(null); setErr('No se pudo cargar el censo en este navegador.'); return }
    }
    setBusy(null)
    try {
      const r = resolve_address({ address: q })
      if (r.status === 'ok') start(r.parcel_id, concept)
      else setAddr(r)
    } catch (e) { setErr(e instanceof ToolError ? e.message : 'No se pudo interpretar la dirección.') }
  }
  const submit = (q = text) => {
    reset(); setFocus(false)
    const r = classify(q)
    switch (r.kind) {
      case 'empty': setErr(r.message); return
      case 'url': handoff.url = r.raw; go('importar'); return
      case 'barrio': if (r.concept) d({ t: 'exploreConcept', c: r.concept }); go('barrio-' + r.hit.slug); return
      case 'concept': d({ t: 'exploreConcept', c: r.concept }); go(r.zone?.slug ? 'barrio-' + r.zone.slug : 'explorar-barrios'); return
      case 'address': void runAddress(r.text, p.explore.concept); return
      default: setRes(r)
    }
  }
  const sugs = focus && !res && !addr ? suggest(text) : []
  const groups = [...new Set(sugs.map(s => s.type))]
  const pickSug = (s: Suggestion) => {
    if (s.type === 'calle' && !/\d/.test(s.value)) { setText(s.value + ' '); inp.current?.focus(); return }
    setText(s.value); submit(s.value)
  }
  return (
    <div className="usearch">
      <form className="us-form" role="search" onSubmit={e => { e.preventDefault(); submit() }} noValidate>
        <label htmlFor={id} className="sr">Busca un barrio, una dirección o pega un enlace de un anuncio</label>
        <div className="us-row">
          <input id={id} ref={inp} value={text} autoComplete="off" placeholder="Un barrio, una dirección o un enlace de Idealista…"
            onChange={e => { setText(e.target.value); reset() }} onFocus={() => setFocus(true)} onBlur={() => setTimeout(() => setFocus(false), 150)}
            aria-describedby={sid + '-h'} aria-invalid={!!err} aria-controls={sid + '-s'} />
          <button className="btn warm" type="submit">Buscar</button>
        </div>
        {sugs.length > 0 && (
          <div className="us-sugs" id={sid + '-s'} aria-label="Sugerencias">
            {groups.map(g => <div key={g} className="us-g"><p className="us-gt">{TYPE[g]}</p>
              <ul>{sugs.filter(s => s.type === g).map(s => <li key={s.type + s.value}><button type="button" onMouseDown={e => e.preventDefault()} onClick={() => pickSug(s)}><b>{s.label}</b>{s.hint && <span>{s.hint}</span>}</button></li>)}</ul></div>)}
          </div>
        )}
      </form>
      <div aria-live="polite" className="us-out">
        {busy && <p className="us-busy small" role="status"><span className="dot" aria-hidden="true" /> {busy}</p>}
        {err && <p className="err small" role="alert">{err}</p>}
        {addr && addr.status !== 'ok' && <div className="issue"><p className="small">{addr.message}</p>{'options' in addr && addr.options.length > 0 && <div className="row">{addr.options.map(o => <button type="button" key={o} className="chip" onClick={() => { setText(o); submit(o) }}>{o}</button>)}</div>}</div>}
        {res?.kind === 'places' && <div className="issue"><p className="small">{res.message}</p><div className="row">{res.options.map(o => <button type="button" key={o.name} className="chip" onClick={() => { if (res.concept) d({ t: 'exploreConcept', c: res.concept }); go(o.kind === 'barrio' ? 'barrio-' + o.slug : 'explorar-barrios') }}>{o.name}<span className="muted"> · {o.kind === 'barrio' ? o.district : 'distrito'}</span></button>)}</div></div>}
        {res?.kind === 'unsupported' && <Unsupported r={res} />}
      </div>
      {examples && <p id={sid + '-h'} className="us-ex small">Prueba: <button type="button" className="link sm" onClick={() => { setText('Gràcia'); submit('Gràcia') }}>Gràcia</button> · <button type="button" className="link sm" onClick={() => { setText('Consell de Cent 621'); submit('Consell de Cent 621') }}>Consell de Cent 621</button> · <a className="sm" href="#importar">Pegar enlace</a> · <button type="button" className="link sm" onClick={() => { setText('Quiero abrir una cafetería en el Clot'); submit('Quiero abrir una cafetería en el Clot') }}>Quiero abrir una cafetería</button></p>}
    </div>
  )
}

/** An activity Clau does not analyse: keep its name, say what we can and cannot do, offer honest paths. */
function Unsupported({ r }: { r: Extract<SearchResult, { kind: 'unsupported' }> }) {
  const { d } = useStore()
  const where = r.zone?.slug ? 'barrio-' + r.zone.slug : 'explorar-barrios'
  return (
    <div className="issue unsup">
      <p><b>Aún no analizamos «{r.activity}».</b> Hoy Clau evalúa normas, técnica y números para cafeterías sin cocina caliente, café y brunch y restaurantes. Para «{r.activity}» podemos enseñarte el barrio y la historia de un local, no si tu actividad cabe.</p>
      <div className="row small">
        <button type="button" className="link sm" onClick={() => { d({ t: 'exploreConcept', c: null }); location.hash = where }}>{r.zone ? `Explorar ${r.zone.name} sin concepto` : 'Explorar barrios sin concepto'}</button>
        <a href="#analizar">Analizar una dirección</a>
        {r.nearest && <button type="button" className="link sm" onClick={() => { d({ t: 'exploreConcept', c: r.nearest }); location.hash = where }}>Usar «{CONCEPTS[r.nearest].label.toLowerCase()}» (no es lo mismo)</button>}
        <a href="#servicios">Pedir una investigación a medida</a>
      </div>
    </div>
  )
}
