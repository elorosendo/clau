import { useEffect } from 'react'
import { StoreProvider, useRoute, useStore } from './store'
import { Footer, Header, Toast, Workspace } from './components/Shell'
import { Home } from './screens/Home'
import { SKIN } from './skin'
import { Intake } from './screens/Intake'
import { Passport } from './screens/Passport'
import { MapView } from './screens/MapView'
import { Checkout, Compare, Report, Review, Tracking } from './screens/Project'
import { Engineer } from './screens/Engineer'
import { DataView } from './screens/DataView'
import { Empty } from './components/ui'
import { Dock } from './components/Dock'

const TITLES: Record<string, string> = { inicio: 'Inicio', intake: 'Analizar un local', pasaporte: 'Pasaporte SM-01', mapa: 'Mapa', comparar: 'Comparar', informe: 'Informe', checkout: 'Checkout', revision: 'Revisión técnica', seguimiento: 'Seguimiento', 'panel-tecnico': 'Panel técnico', datos: 'Datos y API' }

function Screen() {
  const [route] = useRoute()
  const { s } = useStore()
  useEffect(() => { document.documentElement.lang = s.lang }, [s.lang])
  useEffect(() => { document.title = 'Clau · ' + (TITLES[route.split('-')[0]] ?? TITLES[route] ?? 'Prototipo') }, [route])
  let body
  if (route === 'inicio') body = <Home />
  else if (route === 'intake') body = <Intake />
  else if (route.startsWith('pasaporte')) body = <Passport route={route} />
  else if (route === 'mapa') body = <MapView />
  else if (['comparar', 'informe', 'checkout', 'revision', 'seguimiento'].includes(route)) body = (
    <main id="main"><Workspace route={route}>
      {route === 'comparar' && <Compare />}{route === 'informe' && <Report />}{route === 'checkout' && <Checkout />}{route === 'revision' && <Review />}{route === 'seguimiento' && <Tracking />}
    </Workspace></main>)
  else if (route === 'panel-tecnico') body = <Engineer />
  else if (route === 'datos') body = <DataView />
  else body = <main id="main" className="band"><Empty title="Esta página no existe" text="Puede que el enlace sea antiguo. Vuelve al inicio para seguir explorando." to="inicio" cta="Ir al inicio" /></main>
  return (<><a className="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus() }}>Saltar al contenido</a><Header route={route} />{body}<Footer />{SKIN === 'v2' && <Dock route={route} />}<Toast /></>)
}
export default function App() { return <StoreProvider><Screen /></StoreProvider> }
