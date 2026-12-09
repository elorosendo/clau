import { useId, useState, type ReactNode } from 'react'
import { evidenceById, type Evidence } from '../data/model'
import { STATUS, type Rule, type Status } from '../engine/tools'
import { fmtDate } from '../store'
import { Ill } from './Kit'

export function StatusIcon({ s }: { s: Status }) {
  const p = { width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, 'aria-hidden': true as const }
  if (s === 'bloqueo') return <svg {...p}><circle cx="8" cy="8" r="6.4" /><path d="M4.6 8h6.8" /></svg>
  if (s === 'a_investigar') return <svg {...p}><circle cx="8" cy="8" r="6.4" strokeDasharray="2.2 2" /><path d="M6.3 6.2a1.8 1.8 0 1 1 2.4 1.7c-.5.2-.7.6-.7 1.1M8 11.2v.1" /></svg>
  if (s === 'condicionado') return <svg {...p}><circle cx="8" cy="8" r="6.4" /><path d="M8 4.6V8l2.4 1.5" /></svg>
  return <svg {...p}><circle cx="8" cy="8" r="6.4" /><path d="M5 8.2l2 2 4-4.2" /></svg>
}
export function Badge({ s, small }: { s: Status; small?: boolean }) {
  return <span className={'badge st-' + s + (small ? ' sm' : '')} title={STATUS[s].hint}><StatusIcon s={s} />{STATUS[s].label}</span>
}

const VER: Record<Evidence['verification'], string> = { verificado_fuente: 'Consultado en la fuente', observado: 'Observación de censo', declarado: 'Declarado', estimado: 'Estimación', pendiente: 'Pendiente de verificar', ficticio: 'Ficticio' }
export function Source({ id }: { id: string }) {
  const e = evidenceById(id)
  const [open, setOpen] = useState(false)
  const k = useId()
  if (!e) return null
  return (
    <span className="src">
      <button className="src-btn" aria-expanded={open} aria-controls={k} onClick={() => setOpen(!open)}>{e.fictional ? 'Ficticio' : e.source.split('·')[0].trim()}</button>
      {open && (
        <span className="src-pop" id={k} role="note">
          <strong>{e.claim}</strong>
          <span>{e.source}</span>
          <span>{VER[e.verification]} · {fmtDate(e.observed)}{e.locator ? ' · ' + e.locator : ''} · versión {e.version} · granularidad: {e.granularity}</span>
          {e.source_url && <a href={e.source_url} target="_blank" rel="noreferrer">Abrir la fuente</a>}
        </span>
      )}
    </span>
  )
}

export function RuleCard({ r, compact }: { r: Rule; compact?: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <article className={'rule' + (r.fictional ? ' is-fic' : '')}>
      <header><h4>{r.title}</h4><Badge s={r.status} small /></header>
      <p>{r.text}</p>
      {!compact && <p className="rule-next"><strong>Siguiente paso:</strong> {r.next}</p>}
      {r.evidence.length > 0 && <p className="srcs">Fuentes: {r.evidence.map(id => <Source key={id} id={id} />)}</p>}
      {!compact && (r.adaptations.length > 0 || r.dependencies.length > 0) && (
        <>
          <button className="link" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Ocultar detalle' : 'Adaptaciones, dependencias, coste y plazo'}</button>
          {open && <dl className="kv">
            {r.adaptations.length > 0 && <div><dt>Adaptaciones posibles</dt><dd>{r.adaptations.join(' · ')}</dd></div>}
            {r.dependencies.length > 0 && <div><dt>Depende de</dt><dd>{r.dependencies.join(' · ')}</dd></div>}
            <div><dt>Coste</dt><dd>{r.cost}</dd></div>
            <div><dt>Plazo</dt><dd>{r.time}</dd></div>
            <div><dt>Regla</dt><dd><code>{r.id}</code></dd></div>
          </dl>}
        </>
      )}
    </article>
  )
}

export function Fict({ children = 'Local ficticio de demostración' }: { children?: ReactNode }) {
  return <span className="fict">{children}</span>
}
export function Btn({ to, children, kind = 'primary', onClick, disabled, type = 'button' }: { to?: string; children: ReactNode; kind?: 'primary' | 'ghost' | 'quiet' | 'warm'; onClick?: () => void; disabled?: boolean; type?: 'button' | 'submit' }) {
  if (to) return <a className={'btn ' + kind} href={'#' + to} onClick={onClick}>{children}</a>
  return <button type={type} className={'btn ' + kind} onClick={onClick} disabled={disabled}>{children}</button>
}
export function Empty({ title, text, to, cta }: { title: string; text: string; to: string; cta: string }) {
  return (
    <div className="empty">
      <Ill id="emptyProject" size={104} />
      <h1 className="empty-t">{title}</h1><p>{text}</p><Btn to={to}>{cta}</Btn>
    </div>
  )
}
export function Choice<T extends string>({ legend, value, options, onChange, name }: { legend: string; value: T | null; options: { v: T; l: string; d?: string }[]; onChange: (v: T) => void; name: string }) {
  return (
    <fieldset className="choice">
      <legend>{legend}</legend>
      <div className="opts">
        {options.map(o => (
          <label key={o.v} className={'opt' + (value === o.v ? ' on' : '')}>
            <input type="radio" name={name} checked={value === o.v} onChange={() => onChange(o.v)} />
            <span><b>{o.l}</b>{o.d && <small>{o.d}</small>}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
export function NumField({ label, value, onCommit, unit, unknown = true, id, hint }: { label: string; value: number | null; onCommit: (v: number | null) => void; unit: string; unknown?: boolean; id: string; hint?: string }) {
  const [txt, setTxt] = useState(value === null ? '' : String(value))
  const [err, setErr] = useState<string | null>(null)
  const commit = (s: string) => {
    if (s.trim() === '') { if (unknown) { setErr(null); onCommit(null) } else setErr('Obligatorio'); return }
    const n = Number(s.replace(/\./g, '').replace(',', '.'))
    if (!Number.isFinite(n) || n < 0) { setErr('Introduce un número positivo'); return }
    setErr(null); onCommit(n)
  }
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="inp"><input id={id} inputMode="decimal" value={txt} onChange={e => setTxt(e.target.value)} onBlur={e => commit(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') commit((e.target as HTMLInputElement).value) }} aria-invalid={!!err} aria-describedby={id + '-h'} placeholder={unknown ? 'No lo sé' : ''} /><span>{unit}</span></div>
      <small id={id + '-h'} className={err ? 'err' : 'muted'}>{err ?? hint ?? (unknown ? 'Déjalo vacío si no lo sabes.' : '')}</small>
      {unknown && <button type="button" className="link sm" style={{ visibility: value === null ? 'hidden' : 'visible', justifySelf: 'start' }} tabIndex={value === null ? -1 : 0} onClick={() => { setTxt(''); setErr(null); onCommit(null) }}>Marcar «No lo sé»</button>}
    </div>
  )
}

/** V4 · simple breadcrumbs for results (Explorar › Barrio › Local). */
export function Crumbs({ items }: { items: [string, string | null][] }) {
  return (
    <nav aria-label="Estás en" className="crumbs small">
      <ol>{items.map(([label, to], i) => <li key={i}>{to ? <a href={'#' + to}>{label}</a> : <span aria-current="page">{label}</span>}</li>)}</ol>
    </nav>
  )
}
