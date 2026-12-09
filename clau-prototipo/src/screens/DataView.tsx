import { useState } from 'react'
import { data, finance, useStore } from '../store'
import { Fict } from '../components/ui'

const ROUTES = [
  ['/es/locales/sm-01', 'Pasaporte del local comercial'],
  ['/es/locales/sm-01/licencias', 'Pestaña de licencias (también /tecnica, /historial, /mercado, /finanzas)'],
  ['/es/parcelas/parcel-demo-sm-001', 'Parcela y normas que la afectan'],
  ['/es/proyectos/proj-mi-cafeteria/comparar', 'Comparación del proyecto'],
  ['/es/mapa?actividad=cafeteria&radio=300', 'Mapa de inteligencia'],
]
const API = `GET /v1/commercial-units/unit-sm-01/passport?activity=act-specialty-coffee
Accept: application/json

200 OK
{ "unit_id": "unit-sm-01", "assessment_version": "1.1",
  "status": "viabilidad_por_determinar", "fictional": true, ... }`
const MCP = `{
  "name": "clau_get_location_passport",
  "description": "Devuelve el pasaporte de un local comercial con evidencia, estados y fuentes.",
  "input_schema": {
    "type": "object",
    "properties": {
      "commercial_unit_id": { "type": "string" },
      "activity_id": { "type": "string" }
    },
    "required": ["commercial_unit_id"]
  }
}`

export function DataView() {
  const { s, toast } = useStore()
  const keys = ['passport', 'parcels', 'commercial_units', 'business_project', 'regulations', 'evidence', 'activities', 'assessments', 'history_observations', 'market_snapshots'] as const
  const [k, setK] = useState<typeof keys[number]>('passport')
  const passport = {
    meta: data.meta,
    commercial_unit: data.commercial_units[0],
    parcel: data.parcels[0],
    assessment: data.assessments[data.assessments.length - 1],
    evidence: data.evidence.filter(e => e.unit_id === 'unit-sm-01'),
    history: data.history_observations,
    market: data.market_snapshots[0],
    finance_scenario: { params: s.fin, results: finance(s.fin), note: 'Escenario ilustrativo, no previsión' },
    project_state: { budget: s.budget, saved_unit_ids: s.saved, review_stage: s.review.stage, order: s.order },
  }
  const json = JSON.stringify(k === 'passport' ? passport : k === 'business_project' ? data.business_project : data[k], null, 2)
  const copy = async (t: string) => { try { await navigator.clipboard.writeText(t); toast('Copiado al portapapeles.') } catch { toast('No se pudo copiar. Selecciona el texto a mano.') } }
  return (
    <main id="main" className="datav">
      <div className="ws-head"><div><h1>Datos y API</h1><p>Lo que ves en pantalla existe también como datos estructurados: entidades separadas, ids estables, null para lo desconocido, y fuente, fecha, método y estado en cada afirmación.</p></div></div>
      <div className="data-grid">
        <section className="card">
          <div className="row between"><h2>JSON de demostración</h2><button className="btn ghost sm" onClick={() => copy(json)}>Copiar JSON</button></div>
          <div className="scroll chips">{keys.map(x => <button key={x} className={'chip' + (k === x ? ' on' : '')} aria-pressed={k === x} onClick={() => setK(x)}>{x}</button>)}</div>
          <pre className="code" tabIndex={0} aria-label="JSON">{json}</pre>
        </section>
        <div className="data-side">
          <section className="card"><h2>Rutas permanentes (conceptuales)</h2><ul className="routes">{ROUTES.map(([r, l]) => <li key={r}><code>{r}</code><span>{l}</span></li>)}</ul></section>
          <section className="card"><h2>API futura</h2><p>Misma base para la web, partners y agentes. No implementada.</p><pre className="code">{API}</pre></section>
          <section className="card"><h2>Herramienta MCP (concepto)</h2><p>Un asistente externo podría consultar pasaportes con esta definición. No operativa.</p><pre className="code">{MCP}</pre><button className="btn ghost sm" onClick={() => copy(MCP)}>Copiar definición</button></section>
        </div>
      </div>
      <Fict>Sin backend, sin claves y sin llamadas externas. Nada se envía a terceros.</Fict>
    </main>
  )
}
