import { useEffect, useState } from 'react'
import { loadBcn } from './data/bcn'
import { linkCurated } from './data/dynamic'
import { StoreProvider, useRoute } from './store'
import { Footer, Header, Toast } from './components/Shell'
import { Assistant } from './components/Assistant'
import { Empty } from './components/ui'
import { Home } from './screens/Home'
import { Idea } from './screens/Idea'
import { Checks } from './screens/Checks'
import { Passport } from './screens/Passport'
import { CompareLocations, Scenarios } from './screens/Compare'
import { Report, Review, Services, Workspace } from './screens/Project'
import { Monitor, ProReviews } from './screens/Pro'
import { DataView } from './screens/Data'

const TITLES: Record<string, string> = { inicio: '¿Puedes abrir tu negocio en este local?', analizar: '¿Puedes abrir tu negocio en este local?', idea: 'Todavía no tengo local', pasaporte: 'Análisis del local', comprobar: 'Qué necesitas comprobar', escenarios: 'Tres conceptos en este local', comparar: 'Comparar locales', proyecto: 'Mis proyectos', informe: 'Informe', revision: 'Revisión técnica', servicios: 'Servicios', planes: 'Servicios', pro: 'Área profesional', datos: 'Cómo lo sabemos' }

function Screen() {
  const route = useRoute()
  const base = route.split('-')[0]
  const pro = base === 'pro'
  useEffect(() => { document.title = 'Clau · ' + (TITLES[base] ?? 'Prototipo V3') }, [base])
  let body
  if (route === 'inicio' || route === 'analizar') body = <Home key={route} />
  else if (route === 'idea') body = <Idea />
  else if (route === 'comprobar') body = <Checks />
  else if (base === 'pasaporte') body = <Passport route={route} />
  else if (route === 'escenarios') body = <Scenarios />
  else if (route === 'comparar') body = <CompareLocations />
  else if (route === 'proyecto') body = <Workspace />
  else if (route === 'informe') body = <Report />
  else if (route === 'revision') body = <Review />
  else if (base === 'servicios' || base === 'planes') body = <Services route={route} />
  else if (route === 'pro') body = <ProReviews />
  else if (route === 'pro-monitor') body = <Monitor />
  else if (route === 'datos') body = <DataView />
  else body = <main id="main" tabIndex={-1} className="band"><Empty title="Esta página no existe" text="Puede que el enlace sea antiguo." to="inicio" cta="Ir al inicio" /></main>
  return (
    <div className={pro ? 'app is-pro' : 'app'}>
      <a className="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus() }}>Saltar al contenido</a>
      <Header route={route} pro={pro} />
      {body}
      <Footer />
      {!pro && <Assistant />}
      <Toast />
    </div>
  )
}
export default function App() {
  const [ready, setReady] = useState<'loading' | 'ok' | 'error'>('loading')
  useEffect(() => { loadBcn().then(() => { linkCurated(); setReady('ok') }, e => { console.error(e); setReady('error') }) }, [])
  if (ready !== 'ok') return (
    <main id="main" className="band boot" aria-live="polite">
      <p className="wordmark">clau<span>.</span></p>
      <h1>{ready === 'loading' ? 'Cargando el censo de locales de Barcelona…' : 'No se pudo cargar el censo'}</h1>
      <p className="muted">{ready === 'loading' ? 'Unos 161.000 registros de 2016 a 2024. Solo tarda unos segundos la primera vez.' : 'Tu navegador no pudo descomprimir los datos. Prueba con una versión reciente de Chrome, Safari o Firefox.'}</p>
    </main>
  )
  return <StoreProvider><Screen /></StoreProvider>
}
