import { useEffect, useRef, useState } from 'react'
import { data, fmtDate, go, useStore, type Idea } from '../store'

/* "Mis ideas" — a bottom sheet of stacked folders. One folder per idea the user started.
   Collapsed, only the folder tabs peek above the bottom edge; a tab opens its folder. */
const COLORS = ['var(--lilac)', 'var(--yellow)', 'var(--verm)', 'var(--mint)', 'var(--olive)']
const PROJECT = ['pasaporte', 'comparar', 'informe', 'checkout', 'revision', 'seguimiento']
const LABEL: Record<string, string> = { intake: 'Intake', pasaporte: 'Pasaporte', 'pasaporte-licencias': 'Licencias', 'pasaporte-tecnica': 'Viabilidad técnica', 'pasaporte-historial': 'Historial', 'pasaporte-mercado': 'Mercado', 'pasaporte-finanzas': 'Finanzas', comparar: 'Comparar locales', informe: 'Informe', checkout: 'Checkout', revision: 'Revisión técnica', seguimiento: 'Seguimiento' }
const unit = data.commercial_units[0]
export const CAFE: Idea = { id: 'cafeteria', title: 'Mi cafetería', sub: `${unit.code} · ${unit.district}`, route: 'pasaporte', last: 'pasaporte', at: '' }

export function Dock({ route }: { route: string }) {
  const { s, d } = useStore()
  const [active, setActive] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const tabs = useRef<HTMLDivElement>(null)
  const hidden = route === 'panel-tecnico'

  // Track where the user was in the demo idea, so the folder can take them back.
  useEffect(() => {
    if (PROJECT.some(p => route.startsWith(p))) d({ t: 'idea', idea: { ...CAFE, last: route, at: s.ideas.find(i => i.id === 'cafeteria')?.at || new Date().toISOString() } })
    setOpen(false)
  }, [route])
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }; addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [])
  const on = s.ideas.length > 0 && !hidden
  useEffect(() => { document.documentElement.classList.toggle('has-dock', on) }, [on])
  useEffect(() => { document.documentElement.classList.toggle('dock-open', open && on) }, [open, on])
  if (!on) return null

  const cur = s.ideas.find(i => i.id === active) ?? s.ideas[s.ideas.length - 1]
  const ci = s.ideas.indexOf(cur)
  const isCafe = cur.id === 'cafeteria'
  const steps: [string, boolean, string][] = isCafe ? [
    ['Idea', true, 'inicio'],
    ['Intake', s.intakeDone, 'intake'],
    ['Pasaporte', true, 'pasaporte'],
    ['Comparación', s.saved.length > 1, 'comparar'],
    ['Informe', !!s.order, 'informe'],
    ['Revisión', s.review.stage !== 'none', 'revision'],
  ] : [['Idea', true, 'inicio'], ['Intake', false, 'intake'], ['Pasaporte', false, 'intake']]
  const done = steps.filter(x => x[1]).length
  const toggle = (id: string) => { if (open && cur.id === id) setOpen(false); else { setActive(id); setOpen(true) } }

  return (
    <aside className={'dock' + (open ? ' open' : '')} aria-label="Mis ideas" style={{ ['--cur' as string]: COLORS[ci % COLORS.length] }}>
      <div className="dock-tabs" role="tablist" ref={tabs} onKeyDown={e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
        const b = [...(tabs.current?.querySelectorAll('button') ?? [])]; const i = b.indexOf(document.activeElement as HTMLButtonElement)
        b[(i + (e.key === 'ArrowRight' ? 1 : b.length - 1)) % b.length]?.focus()
      }}>
        <span className="dock-label">Mis ideas</span>
        {s.ideas.map((i, k) => (
          <button key={i.id} role="tab" aria-selected={cur.id === i.id} aria-expanded={open && cur.id === i.id} aria-controls="dock-panel"
            className={'ftab' + (cur.id === i.id ? ' cur' : '')} style={{ background: COLORS[k % COLORS.length], zIndex: cur.id === i.id ? 20 : 10 - k }} onClick={() => toggle(i.id)}>
            <small>{String(k + 1).padStart(2, '0')}</small>{i.title}
          </button>
        ))}
      </div>
      <div id="dock-panel" role="tabpanel" className="dock-body" style={{ background: COLORS[ci % COLORS.length] }} hidden={!open}>
        {open && (
          <>
            {isCafe && (
              <div className="papers" aria-label="Documentos de la idea">
                <a href="#pasaporte" className="paper p1"><b>Pasaporte</b><span>SM-01 · v1.1</span></a>
                <a href="#comparar" className="paper p2"><b>Comparación</b><span>{s.saved.length} locales</span></a>
                <a href="#seguimiento" className="paper p3"><b>Seguimiento</b><span>{s.review.stage === 'none' ? 'Sin revisión' : 'Revisión en curso'}</span></a>
              </div>
            )}
            <div className="dock-in">
              <div className="dock-head">
                <div><h2>{cur.title}</h2><p>{cur.sub}{cur.at && <> · empezada el {fmtDate(cur.at)}</>}</p></div>
                <button className="icon" onClick={() => setOpen(false)} aria-label="Cerrar carpeta">×</button>
              </div>
              <ol className="dock-steps" aria-label={`${done} de ${steps.length} pasos hechos`}>
                {steps.map(([l, ok, to]) => <li key={l} className={ok ? 'ok' : ''}><a href={'#' + to}>{ok ? '✓ ' : ''}{l}</a></li>)}
              </ol>
              <div className="row">
                <button className="btn dark" onClick={() => { setOpen(false); go(cur.last || cur.route) }}>Volver a {LABEL[cur.last] ?? 'la idea'}</button>
                {isCafe && <a className="btn ghost" href="#seguimiento">Ver seguimiento</a>}
                <button className="link" onClick={() => { d({ t: 'dropIdea', id: cur.id }); setActive(null); setOpen(false) }}>Quitar de mis ideas</button>
              </div>
            </div>
          </>
        )}
      </div>
    </aside>
  )
}
