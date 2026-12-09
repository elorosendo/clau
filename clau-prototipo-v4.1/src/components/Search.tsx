/* V4 · Universal search: one field for a barrio, an address, a listing link or an intention.
   V4.1 · accessible combobox (arrows, Enter, Escape), clear button, helpers Barrio / Dirección / Pegar enlace,
   visible concept filter with «Quitar», query kept for this tab. Census-dependent steps wait for the real load. */
import { useEffect, useId, useRef, useState } from 'react'
import { bcnReady, loadBcn } from '../data/bcn'
import { linkCurated } from '../data/dynamic'
import { CONCEPTS, type ConceptId } from '../data/model'
import { classify, handoff, session, suggest, type SearchResult, type Suggestion } from '../engine/search'
import { barriosOf, type PlaceHit } from '../data/barrios'
import { Investigating } from './Blocks'
import { resolve_address, ToolError, type Resolve } from '../engine/tools'
import { go, useStore } from '../store'
import { useStartAnalysis } from '../screens/Home'

const TYPE: Record<Suggestion['type'], string> = { barrio: 'Barrios', district: 'Distritos', calle: 'Direcciones', concepto: 'Qué quieres abrir', enlace: 'Enlace de un anuncio' }

type Mode = 'todo' | 'barrio' | 'direccion'
const PH: Record<Mode, string> = { todo: '¿Qué estás buscando?', barrio: 'Un barrio: Gràcia, Sant Antoni, el Clot…', direccion: 'Calle y número: Consell de Cent 621' }

export function UniversalSearch({ autoFocus = false, examples = true, id = 'q' }: { autoFocus?: boolean; examples?: boolean; id?: string }) {
  const { p, d } = useStore()
  const start = useStartAnalysis()
  const [text, setTextRaw] = useState(() => session.get('q.' + id) ?? '')
  const [mode, setMode] = useState<Mode>('todo')
  const [res, setRes] = useState<SearchResult | null>(null)
  const [addr, setAddr] = useState<Resolve | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const inp = useRef<HTMLInputElement>(null)
  const sid = useId().replace(/:/g, '')
  useEffect(() => { if (autoFocus) inp.current?.focus() }, [autoFocus])
  const setText = (v: string) => { setTextRaw(v); session.set('q.' + id, v) }
  const reset = () => { setRes(null); setAddr(null); setErr(null) }

  const runAddress = async (q: string, concept: ConceptId | null) => {
    if (!bcnReady()) {
      setBusy(true)
      try { await loadBcn(); linkCurated() } catch { setBusy(false); setErr('No se pudo cargar el censo en este navegador.'); return }
    }
    setBusy(false)
    try {
      const r = resolve_address({ address: q })
      if (r.status === 'ok') start(r.parcel_id, concept)
      else setAddr(r)
    } catch (e) { setErr(e instanceof ToolError ? e.message : 'No se pudo interpretar la dirección.') }
  }
  const submit = (q = text) => {
    reset(); setOpen(false); setActive(-1)
    const r = classify(q)
    switch (r.kind) {
      case 'empty': setErr(mode === 'direccion' ? 'Escribe una calle y un número.' : r.message); inp.current?.focus(); return
      case 'url': handoff.url = r.raw; session.set('import.url', r.raw); go('importar'); return
      case 'barrio': if (r.concept) d({ t: 'exploreConcept', c: r.concept }); go('barrio-' + r.hit.slug); return
      case 'concept': d({ t: 'exploreConcept', c: r.concept }); go(r.zone?.slug ? 'barrio-' + r.zone.slug : 'explorar-barrios'); return
      case 'address': void runAddress(r.text, p.explore.concept); return
      default: setRes(r)
    }
  }
  const sugs = open && !res && !addr ? suggest(text) : []
  const groups = [...new Set(sugs.map(s => s.type))]
  const flat = groups.flatMap(g => sugs.filter(s => s.type === g)) // listbox order = visual order
  const optId = (i: number) => `${sid}-o${i}`
  const pickSug = (s: Suggestion) => {
    if (s.type === 'calle' && !/\d/.test(s.value)) { setText(s.value + ' '); setOpen(true); setActive(-1); inp.current?.focus(); return }
    setText(s.value); submit(s.value)
  }
  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (!open) setOpen(true); setActive(a => flat.length ? (a + 1) % flat.length : -1) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => flat.length ? (a <= 0 ? flat.length - 1 : a - 1) : -1) }
    else if (e.key === 'Enter' && open && active >= 0 && flat[active]) { e.preventDefault(); pickSug(flat[active]) }
    else if (e.key === 'Escape') { if (open && flat.length) { e.preventDefault(); setOpen(false); setActive(-1) } else if (text) { e.preventDefault(); setText(''); reset() } }
  }
  const helper = (m: Mode) => { setMode(m); reset(); setOpen(false); inp.current?.focus() }
  const goPlace = (o: PlaceHit, concept: ConceptId | null) => {
    if (concept) d({ t: 'exploreConcept', c: concept })
    if (o.kind === 'barrio') go('barrio-' + o.slug)
    else { session.set('ex.dist', o.name); session.set('ex.name', null); go('explorar-barrios') }
  }
  const expanded = flat.length > 0
  return (
    <div className="usearch">
      <form className="us-form" role="search" onSubmit={e => { e.preventDefault(); submit() }} noValidate>
        <label htmlFor={id} className="sr">Busca un barrio, una dirección, un enlace de un anuncio o lo que quieres abrir</label>
        <div className="us-row">
          <div className="us-field">
            <input id={id} ref={inp} value={text} autoComplete="off" spellCheck={false} placeholder={PH[mode]}
              role="combobox" aria-autocomplete="list" aria-expanded={expanded} aria-controls={sid + '-s'} aria-activedescendant={expanded && active >= 0 ? optId(active) : undefined}
              onChange={e => { setText(e.target.value); reset(); setOpen(true); setActive(-1) }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)} onKeyDown={onKey}
              aria-describedby={sid + '-h'} aria-invalid={!!err} />
            {text && <button type="button" className="us-clear" aria-label="Borrar búsqueda" onClick={() => { setText(''); reset(); setMode('todo'); inp.current?.focus() }}>×</button>}
          </div>
          <button className="btn warm" type="submit">Buscar</button>
        </div>
        <div className="us-sugs" id={sid + '-s'} role="listbox" aria-label="Sugerencias" hidden={!expanded}>
          {groups.map(g => <div key={g} role="group" aria-labelledby={`${sid}-g-${g}`} className="us-g"><p className="us-gt" id={`${sid}-g-${g}`}>{TYPE[g]}</p>
            {flat.map((s, i) => s.type !== g ? null : (
              <div key={s.type + s.value} id={optId(i)} role="option" aria-selected={i === active} className={'us-opt' + (i === active ? ' on' : '')} onMouseDown={e => e.preventDefault()} onMouseEnter={() => setActive(i)} onClick={() => pickSug(s)}>
                <b>{s.label}</b>{s.hint && <span>{s.hint}</span>}
              </div>))}
          </div>)}
        </div>
      </form>
      <div className="us-modes" role="group" aria-label="Qué tienes">
        <button type="button" className="chip" aria-pressed={mode === 'barrio'} onClick={() => helper(mode === 'barrio' ? 'todo' : 'barrio')}>Barrio</button>
        <button type="button" className="chip" aria-pressed={mode === 'direccion'} onClick={() => helper(mode === 'direccion' ? 'todo' : 'direccion')}>Dirección</button>
        <a className="chip" href="#importar">Pegar enlace</a>
      </div>
      {p.explore.concept && (
        <p className="us-ctx small" role="status">Buscando para: <b>{CONCEPTS[p.explore.concept].label.toLowerCase()}</b>. <button type="button" className="link sm" onClick={() => d({ t: 'exploreConcept', c: null })}>Quitar</button></p>
      )}
      <div aria-live="polite" className="us-out">
        {busy && <Investigating title="Buscando la dirección en el censo…" />}
        {err && <p className="err small" role="alert">{err}</p>}
        {addr && addr.status !== 'ok' && <div className="issue"><p className="small">{addr.message}</p>{'options' in addr && addr.options.length > 0 && <div className="row">{addr.options.map(o => <button type="button" key={o} className="chip" onClick={() => { setText(o); submit(o) }}>{o}</button>)}</div>}</div>}
        {res?.kind === 'places' && <div className="issue"><p className="small">{res.message}</p><div className="row">{res.options.map(o => <button type="button" key={o.kind + o.name} className="chip" onClick={() => goPlace(o, res.concept)}>{o.kind === 'barrio' ? o.name : `Todo el distrito de ${o.name}`}<span className="muted"> · {o.kind === 'barrio' ? 'barrio' : `${barriosOf(o.name).length} barrios`}</span></button>)}</div></div>}
        {res?.kind === 'unsupported' && <Unsupported r={res} />}
      </div>
      {examples && <p id={sid + '-h'} className="us-ex small">Prueba: <button type="button" className="link sm" onClick={() => { setText('Sant Antoni'); submit('Sant Antoni') }}>Sant Antoni</button> · <button type="button" className="link sm" onClick={() => { setText('Consell de Cent 621'); submit('Consell de Cent 621') }}>Consell de Cent 621</button> · <button type="button" className="link sm" onClick={() => { setText('Quiero abrir una cafetería en el Clot'); submit('Quiero abrir una cafetería en el Clot') }}>Quiero abrir una cafetería en el Clot</button></p>}
      {!examples && <span id={sid + '-h'} hidden />}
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
