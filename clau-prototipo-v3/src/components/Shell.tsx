import { useState } from 'react'
import { staleChanges, useStore } from '../store'
import { Wordmark } from './Art'

/* V3.3: three places only. Everything else lives in the footer. */
const NAV = [['servicios', 'Servicios'], ['proyecto', 'Mis proyectos']] as const
const SECTION: Record<string, string> = { servicios: 'servicios', planes: 'servicios', proyecto: 'proyecto', comprobar: 'proyecto', informe: 'proyecto' }
export function Header({ route, pro }: { route: string; pro: boolean }) {
  if (pro) return (
    <header className="top pro">
      <a href="#pro" className="brand" aria-label="Clau, área profesional"><Wordmark /><span className="pro-tag">Área profesional</span></a>
      <nav aria-label="Profesional" className="nav"><a href="#pro" aria-current={route === 'pro' ? 'page' : undefined}>Revisiones</a><a href="#pro-monitor" aria-current={route === 'pro-monitor' ? 'page' : undefined}>Monitor regulatorio</a><a href="#inicio">Salir al sitio</a></nav>
    </header>
  )
  const here = SECTION[route.split('-')[0]]
  return (
    <header className="top">
      <a href="#inicio" className="brand" aria-label="Clau, inicio" aria-current={route === 'inicio' ? 'page' : undefined}><Wordmark /></a>
      <nav aria-label="Principal" className="nav">
        {NAV.map(([r, l]) => <a key={r} href={'#' + r} aria-current={here === r ? 'page' : undefined}>{l}</a>)}
      </nav>
    </header>
  )
}

export function StaleBanner() {
  const { p } = useStore()
  const stale = p.snapshots.filter(s => staleChanges(p, s.version).length > 0)
  const review = p.review && p.review.stage !== 'borrador' && staleChanges(p, p.review.version).length > 0
  if (!stale.length && !review) return null
  return (
    <div className="stale" role="status">
      <strong>{review ? 'La revisión técnica se pidió con una versión anterior del proyecto.' : `${stale.length} análisis anterior${stale.length > 1 ? 'es' : ''} guardado${stale.length > 1 ? 's' : ''} ya no coincide${stale.length > 1 ? 'n' : ''} con el proyecto actual.`}</strong>
      <span> Cambios desde entonces: {staleChanges(p, review ? p.review!.version : stale[stale.length - 1].version).slice(-3).join(' · ')}.</span> <a href="#proyecto">Ver en Mis proyectos</a>
    </div>
  )
}

export function Footer() {
  const { d, toast, storage } = useStore()
  const [confirm, setConfirm] = useState(false)
  return (
    <footer className="foot band">
      <div className="foot-in">
        <div><Wordmark /><p className="muted small">Te ayudamos a saber qué comprobar antes de firmar por un local en Barcelona. No somos una inmobiliaria ni emitimos licencias o pareceres técnicos.</p></div>
        <nav aria-label="Más de Clau" className="foot-nav small">
          <a href="#datos">Cómo lo sabemos: datos, métodos y API</a>
          <a href="#pro">Área profesional</a>
          <a href="#pro-monitor">Monitor regulatorio</a>
          <a href="#servicios-proximamente">Servicios en preparación</a>
        </nav>
        <div className="small muted foot-legal">
          <p>Cens de locals en planta baixa 2016–2024 de toda Barcelona (Open Data BCN, CC BY 4.0). Para Consell de Cent 621, además, Catastro e informe urbanístico de la parcela (sin valor normativo), consultados el 08/12/2026. Carrer de la Mostra 14 es ficticio. Pagos, envíos y revisiones son simulados.</p>
          <p>{storage ? 'Tu proyecto se guarda solo en este navegador.' : 'Este navegador no permite guardar: el proyecto se perderá al recargar.'} {!confirm ? <button className="link sm" onClick={() => setConfirm(true)}>Reiniciar el prototipo</button>
            : <span className="row" role="group" aria-label="Confirmar reinicio">¿Borrar el proyecto de este navegador? <button className="btn sm quiet" onClick={() => { d({ t: 'reset' }); setConfirm(false); toast('Proyecto reiniciado'); location.hash = 'inicio' }}>Sí, borrar</button><button className="link sm" onClick={() => setConfirm(false)}>Cancelar</button></span>}</p>
        </div>
      </div>
    </footer>
  )
}
export function Toast() { const { msg } = useStore(); return <div className="toast" role="status" aria-live="polite">{msg}</div> }
