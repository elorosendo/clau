import { useEffect, useState } from 'react'
import { loadBcn } from './data/bcn'
import { linkCurated } from './data/dynamic'
import { StoreProvider, useRoute, useStore } from './store'
import { Footer, Header, Toast } from './components/Shell'
import { Assistant } from './components/Assistant'
import { Empty } from './components/ui'
import { Analyze, Home } from './screens/Home'
import { BarrioView, Explore, FranchiseView } from './screens/Explore'
import { ImportListing } from './screens/Import'
import { Idea } from './screens/Idea'
import { Checks } from './screens/Checks'
import { Passport } from './screens/Passport'
import { CompareLocations, Scenarios } from './screens/Compare'
import { Report, Review, Services, Workspace } from './screens/Project'
import { Monitor, ProReviews } from './screens/Pro'
import { DataView } from './screens/Data'

const TITLES: Record<string, string> = { inicio: 'Encuentra el lugar para tu próximo negocio', explorar: 'Explorar', barrio: 'Barrio', franquicia: 'Franquicia de ejemplo', analizar: 'Analizar un local', importar: 'Pegar enlace de un anuncio', idea: 'Definir qué local necesito', pasaporte: 'Análisis del local', comprobar: 'Qué necesitas comprobar', escenarios: 'Escenarios', comparar: 'Comparar locales', proyecto: 'Mis proyectos', informe: 'Informe', revision: 'Revisión técnica', servicios: 'Servicios', planes: 'Servicios', pro: 'Área profesional', datos: 'Metodología y fuentes' }
const ALIAS: Record<string, string> = { 'mis-proyectos': 'proyecto', metodologia: 'datos', local: 'pasaporte', explorar: 'explorar-barrios' }
/* Screens that work without the census (shell, home, discovery). The rest wait for it, with a real loading state. */
const NO_CENSUS = ['inicio', 'explorar', 'barrio', 'franquicia', 'analizar', 'importar', 'idea']

function Loading() {
  return (
    <main id="main" tabIndex={-1} className="band boot" aria-live="polite">
      <p className="us-busy" role="status"><span className="dot" aria-hidden="true" /> Cargando el censo de locales de Barcelona…</p>
      <p className="muted small">Unos 161.000 registros de 2016 a 2024. Solo tarda unos segundos la primera vez.</p>
    </main>
  )
}

function Screen({ census }: { census: 'loading' | 'ok' | 'error' }) {
  const raw = useRoute()
  const route = ALIAS[raw] ?? raw
  const base = route.split('-')[0]
  const pro = base === 'pro'
  const { p } = useStore()
  useEffect(() => { document.title = 'Clau · ' + (TITLES[base] ?? 'Prototipo V4') }, [base])
  const needsCensus = !NO_CENSUS.includes(base) && !((base === 'servicios' || base === 'planes') && !p.loc)
  let body
  if (needsCensus && census === 'error') body = <main id="main" tabIndex={-1} className="band"><Empty title="No se pudo cargar el censo" text="Tu navegador no pudo descomprimir los datos. Prueba con una versión reciente de Chrome, Safari o Firefox." to="inicio" cta="Volver al inicio" /></main>
  else if (needsCensus && census === 'loading') body = <Loading />
  else if (route === 'inicio') body = <Home />
  else if (route === 'analizar') body = <Analyze />
  else if (route === 'importar') body = <ImportListing />
  else if (base === 'explorar') body = <Explore route={route} />
  else if (base === 'barrio') body = <BarrioView key={route} slug={route.slice(7)} />
  else if (base === 'franquicia') body = <FranchiseView key={route} id={route.slice(11)} />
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
  // V4: the shell and the home render at once; the census unpacks in the background
  useEffect(() => { loadBcn().then(() => { linkCurated(); setReady('ok') }, e => { console.error(e); setReady('error') }) }, [])
  return <StoreProvider ready={ready === 'ok'}><Screen census={ready} /></StoreProvider>
}
