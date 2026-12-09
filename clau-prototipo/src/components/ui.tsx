import { useState, type ReactNode } from 'react'
import type { Evidence, Status } from '../data/types'
import { fmtDate, go } from '../store'

export const STATUS: Record<Status, { label: string; hint: string }> = {
  verificado: { label: 'Verificado', hint: 'Contrastado con una fuente. En esta demo, simulado.' },
  declarado: { label: 'Declarado', hint: 'Lo afirma el anunciante o el usuario. No contrastado.' },
  pendiente: { label: 'Pendiente de verificar', hint: 'Sabemos qué comprobar, aún no está comprobado.' },
  restriccion: { label: 'Restricción identificada', hint: 'Una norma limita algo. Lee a qué afecta.' },
  insuficiente: { label: 'Datos insuficientes', hint: 'No hay información para concluir.' },
}

export function StatusIcon({ s }: { s: Status }) {
  const p = { width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, 'aria-hidden': true }
  switch (s) {
    case 'verificado': return <svg {...p}><circle cx="8" cy="8" r="6.5" /><path d="M5 8.2l2 2 4-4.2" /></svg>
    case 'declarado': return <svg {...p}><path d="M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2z" /></svg>
    case 'pendiente': return <svg {...p}><circle cx="8" cy="8" r="6.5" /><path d="M8 4.5V8l2.5 1.5" /></svg>
    case 'restriccion': return <svg {...p}><circle cx="8" cy="8" r="6.5" /><path d="M4.5 8h7" /></svg>
    case 'insuficiente': return <svg {...p}><circle cx="8" cy="8" r="6.5" strokeDasharray="2 2" /><path d="M6.3 6.2a1.8 1.8 0 1 1 2.4 1.7c-.5.2-.7.6-.7 1.1M8 11.2v.1" /></svg>
  }
}

export function Badge({ s, demo = true }: { s: Status; demo?: boolean }) {
  return (
    <span className={'badge st-' + s} title={STATUS[s].hint}>
      <StatusIcon s={s} />{STATUS[s].label}{demo && s === 'verificado' ? ' (simulado)' : ''}
    </span>
  )
}

export function EvidenceItem({ e, open: o = false }: { e: Evidence; open?: boolean }) {
  const [open, setOpen] = useState(o)
  return (
    <article className="ev">
      <div className="ev-head">
        <h4>{e.claim}</h4>
        <Badge s={e.status} />
      </div>
      <p className="ev-exp">{e.explanation}</p>
      {e.paths && (
        <div className="ev-paths">
          <strong>Caminos posibles, a validar por un técnico</strong>
          <ul>{e.paths.map(p => <li key={p}>{p}</li>)}</ul>
        </div>
      )}
      <button className="link" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Ocultar evidencia' : 'Ver evidencia'}</button>
      {open && (
        <dl className="ev-meta">
          <div><dt>Fuente</dt><dd>{e.source}</dd></div>
          <div><dt>Fecha</dt><dd>{fmtDate(e.date)}</dd></div>
          <div><dt>Método</dt><dd>{e.method}</dd></div>
          <div><dt>Naturaleza</dt><dd>Dato ficticio de demostración · id {e.id}</dd></div>
        </dl>
      )}
    </article>
  )
}

export function Legend() {
  return (
    <ul className="legend" aria-label="Leyenda de estados">
      {(Object.keys(STATUS) as Status[]).map(s => <li key={s}><Badge s={s} demo={false} /><span>{STATUS[s].hint}</span></li>)}
    </ul>
  )
}

export function Btn({ to, children, kind = 'primary', onClick, type = 'button', disabled }: { to?: string; children: ReactNode; kind?: 'primary' | 'ghost' | 'dark' | 'quiet'; onClick?: () => void; type?: 'button' | 'submit'; disabled?: boolean }) {
  if (to) return <a className={'btn ' + kind} href={'#' + to}>{children}</a>
  return <button type={type} className={'btn ' + kind} onClick={onClick} disabled={disabled}>{children}</button>
}

export function Fict({ children = 'Datos ficticios de demostración' }: { children?: ReactNode }) {
  return <p className="fict"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5l6.5 12H1.5z" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M8 6v3.5M8 11.3v.2" stroke="currentColor" strokeWidth="1.5" /></svg>{children}</p>
}

export function Empty({ title, text, to, cta }: { title: string; text: string; to: string; cta: string }) {
  return (
    <div className="empty">
      <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="18" width="48" height="38" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M8 28h48M16 18V8h32v10" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M14 34h36M14 40h36M14 46h36" stroke="currentColor" strokeWidth="1" opacity=".5" /></svg>
      <h3>{title}</h3><p>{text}</p><Btn to={to}>{cta}</Btn>
    </div>
  )
}

export function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return <div className="stat"><span>{label}</span><strong>{value}</strong>{note && <small>{note}</small>}</div>
}

export const nav = (r: string) => () => go(r)
