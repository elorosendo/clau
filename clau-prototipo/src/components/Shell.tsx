import { useState, type ReactNode } from 'react'
import { useStore, useT, type Lang } from '../store'
import { Wordmark } from './Art'

export function Header({ route }: { route: string }) {
  const t = useT()
  const { s, d } = useStore()
  const [open, setOpen] = useState(false)
  const links: [string, string, string[]][] = [
    ['intake', t('analyze'), ['intake', 'pasaporte']],
    ['mapa', t('explore'), ['mapa']],
    ['comparar', t('project'), ['comparar', 'informe', 'checkout', 'revision', 'seguimiento']],
    ['panel-tecnico', t('engineer'), ['panel-tecnico']],
    ['datos', t('data'), ['datos']],
  ]
  return (
    <>
      <div className="demo-bar" role="note">{t('demo')}. No es una licencia, un parecer técnico ni una oferta inmobiliaria.</div>
      <header className="top">
        <a href="#inicio" className="brand" aria-label="Clau, inicio"><Wordmark /></a>
        <button className="icon menu" aria-expanded={open} aria-controls="mainnav" onClick={() => setOpen(!open)}>{open ? 'Cerrar' : 'Menú'}</button>
        <nav id="mainnav" className={open ? 'open' : ''} aria-label="Principal">
          {links.map(([to, label, match]) => (
            <a key={to} href={'#' + to} onClick={() => setOpen(false)} aria-current={match.some(m => route.startsWith(m)) ? 'page' : undefined}>{label}</a>
          ))}
          <label className="lang"><span className="sr">Idioma</span>
            <select value={s.lang} onChange={e => d({ t: 'set', patch: { lang: e.target.value as Lang } })}>
              <option value="es">ES</option><option value="en">EN</option><option value="ca">CA</option>
            </select>
          </label>
        </nav>
      </header>
    </>
  )
}

export function Toast() {
  const { s } = useStore()
  return <div className="toast-zone" aria-live="polite">{s.toast && <div className="toast">{s.toast}</div>}</div>
}

export function Footer() {
  const { d, toast } = useStore()
  return (
    <footer className="foot">
      <div><Wordmark /><p>Commercial Location Intelligence. Prototipo navegable, diciembre de 2026.</p></div>
      <p>Datos, locales, fuentes y precios son ficticios. Clau no intermedia alquileres ni traspasos y no sustituye la autorización municipal ni el parecer de un técnico competente.</p>
      <button className="link" onClick={() => { d({ t: 'reset' }); toast('Demo reiniciada: proyecto, pedidos y revisiones vuelven al estado inicial.') }}>Reiniciar demo</button>
    </footer>
  )
}

const WS: [string, string][] = [['comparar', 'Locales y comparación'], ['informe', 'Informe'], ['revision', 'Revisión técnica'], ['seguimiento', 'Seguimiento']]
export function Workspace({ route, children }: { route: string; children: ReactNode }) {
  const { s } = useStore()
  return (
    <div className="ws">
      <aside className="ws-side">
        <p className="ws-proj"><small>Proyecto</small><strong>Mi cafetería</strong><span>Specialty coffee · presupuesto {s.budget.toLocaleString('es-ES')} €</span></p>
        <nav aria-label="Proyecto">
          {WS.map(([to, l]) => <a key={to} href={'#' + to} aria-current={route.startsWith(to) || (to === 'informe' && route === 'checkout') ? 'page' : undefined}>{l}</a>)}
          <a href="#pasaporte">Pasaporte SM-01</a>
        </nav>
      </aside>
      <div className="ws-main">{children}</div>
    </div>
  )
}
