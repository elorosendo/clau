import { analyze_catchment_area, TOOL_DOCS } from '../engine/tools'
import { CHANGELOG, STATUS_LIST } from '../data/changelog'

const ENTITIES: [string, string][] = [
  ['Parcel', 'id, label, address, barrio, distrito, cadastral_ref, built, inmuebles, zoning, coords, fictional, evidence[]'],
  ['CommercialUnit', 'id, parcel_id, label, access, cadastral_use, surface_m2, census_link{door, confidence, note}, rent_asked, fictional, evidence[]'],
  ['ActivityConcept', 'id (cafe_sin_cocina | cafe_brunch | restaurante), label, cooking, competitor_groups[], complementary_groups[]'],
  ['RegulationVersion', 'id, ref, title, scope, version, status, articles_structured, source, source_url, consulted, fictional'],
  ['Evidence', 'id, claim, source, source_url, locator, observed, valid_until, verification, version, granularity, fictional'],
  ['CensusObservation', 'parcel_id, year, door, activity_raw, name, coverage_note, source'],
  ['MarketAnalysis', 'location_id, concept_id, year, radius_m, observed, by_group, direct_competitors, complementary, vacant, vacancy_pct, rotation, coverage, demand=null'],
  ['Project', 'id, schema, entry, loc, compare, concept, budget, rents, answers, fin{concept: FinHyp}, versions[], snapshots[], tasks[], review, order'],
  ['Assessment', 'id, version, as_of, dimensions{regulatoria, tecnica, comercial, financiera}, rules[], critical_before_signing[], next_action, aggregate_score=null'],
  ['ExpertReview', 'id, stage, version, scope[], gaps[], documents[], trail[], opinion{responsible, license_no, scope, evidence[], date, version, verdict, conditions}'],
]
const OPENAPI = `openapi: 3.1.0   # contrato conceptual, NO operativo
info: { title: Clau Location Intelligence API, version: 0.3.0-draft }
paths:
  /locations:resolve:   { get:  { parameters: [address] } }
  /locations/{location_id}/history:     { get: { parameters: [unit_id] } }
  /locations/{location_id}/regulations: { get: { parameters: [concept_id, as_of] } }
  /locations/{location_id}/catchment:   { get: { parameters: [concept_id, year, radius_m] } }
  /assessments:  { post: { body: { location_id, unit_id, concept_id, answers, as_of } } }
  /viability:    { post: { body: { concept_id, rent, budget, params } } }`
const MCP = `{ "server": "clau-readonly (concepto)", "tools": [${TOOL_DOCS.map(t => `\n  { "name": "${t.name}", "input": "${t.input}" }`).join(',')}\n], "write_tools": [] }`

export function DataView() {
  const dens = analyze_catchment_area({ location_id: 'cc621', concept_id: 'restaurante', year: 2022, radius_m: 50 })
  const n = (dens.by_group.rest ?? 0) + (dens.by_group.bar ?? 0)
  return (
    <main id="main" tabIndex={-1} className="band datos">
      <h1>Datos y API</h1>
      <p className="lead">Cómo está construido el prototipo y qué es real, simulado o pendiente. La API y el servidor MCP son contratos conceptuales: no están operativos.</p>
      <h2>Fuentes</h2>
      <ul className="plain">
        <li><b>Catastro</b> · consulta descriptiva de la referencia 2044112DF3824C. Real, capturada el 08/12/2026.</li>
        <li><b>Cens de locals en planta baixa</b> 2016, 2019, 2022 y 2024 · Open Data BCN, CC BY 4.0. Toda la ciudad (unos 161.000 registros), incluido en la página. 2016 con otra taxonomía y sin puerta; el de 2024 se revisó en la calle entre 2023 y 2024.</li>
        <li><b>Informe urbanístico de la parcela</b> · Ajuntament de Barcelona, sin valor normativo. Normas referenciadas, artículos sin estructurar.</li>
        <li><b>Carrer de la Mostra 14</b> · ficticio en su totalidad, incluido su entorno.</li>
      </ul>
      <h2>Entidades</h2>
      <p className="small muted">IDs persistentes. null significa desconocido, nunca falso. Cada hecho relevante enlaza a una Evidence con fuente, fecha, verificación, versión y granularidad.</p>
      <table className="tbl stack"><thead><tr><th>Entidad</th><th>Campos</th></tr></thead><tbody>{ENTITIES.map(([k, v]) => <tr key={k}><td><code>{k}</code></td><td className="small">{v}</td></tr>)}</tbody></table>
      <h2>Las seis herramientas</h2>
      <table className="tbl stack"><thead><tr><th>Función</th><th>Qué hace</th><th>Entrada</th></tr></thead><tbody>{TOOL_DOCS.map(t => <tr key={t.name}><td><code>{t.name}</code></td><td>{t.description}</td><td><code>{t.input}</code></td></tr>)}</tbody></table>
      <p className="small muted">Validan sus entradas: un concepto, año o radio no válido devuelve error y nunca se sustituye por el valor actual.</p>
      <div className="grid2">
        <div><h3>OpenAPI (borrador conceptual)</h3><pre>{OPENAPI}</pre></div>
        <div><h3>MCP de solo lectura (concepto)</h3><pre>{MCP}</pre></div>
      </div>
      <p className="small muted">Distribución futura: cada pasaporte publicado como HTML semántico con JSON-LD (schema.org Place y Dataset) y el mismo JSON de la exportación. Nada de esto está indexado ni publicado hoy.</p>
      <h2>Regla de densidad: ejemplo aislado</h2>
      <p className="note">Ejemplo FICTICIO que no participa en ninguna evaluación. Cuenta {n} locales de restaurante o bar a ≤50 m en 2022 (dato real del censo) y los compara con un umbral inventado de 3. Clau no evaluará densidad hasta que los artículos de B1806 estén estructurados y revisados.</p>
      <h2>Estado del prototipo</h2>
      <div className="grid3">{STATUS_LIST.map(s => <div key={s.k}><h3>{s.k}</h3><ul className="plain small">{s.items.map(i => <li key={i}>{i}</li>)}</ul></div>)}</div>
      <h2>Changelog</h2>
      <ul className="plain small">{CHANGELOG.map(c => <li key={c}>{c}</li>)}</ul>
    </main>
  )
}
