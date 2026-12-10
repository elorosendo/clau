/* V4.3 · Geographic tools. Same contract as engine/tools.ts: structured results, sources and coverage, never invented numbers.
   - get_neighborhood_profile: barrio boundary + census counts per layer and year.
   - query_commercial_points: census points of one layer/year inside a barrio or a radius (capped list, exact count).
   - get_mobility_observations: mobility data Clau has for an area. Today: none. Returns an explicit «sin datos», never zero.
   - compare_catchments: the engine's catchment for two locations, same concept, year and radius.
   - calculate_required_conversion: break-even clients / relevant passages. No denominator, no result. */
import { BARRIOS, BARRIOS_SOURCE, barrioBySlug, type Year } from '../data/barrios'
import { BARRIO_SHAPES, GEO_SOURCE, bboxOf } from '../data/geo'
import { LAYERS, isLayer, layerCountsAll, layerPoints, pointCard, type LayerId } from '../data/layers'
import { bcnReady, near } from '../data/bcn'
import { analyze_catchment_area, ToolError } from './tools'

const YEARS: Year[] = [2016, 2019, 2022, 2024]
const needYear = (y: unknown): Year => { const n = Number(y ?? 2024); if (!(YEARS as number[]).includes(n)) throw new ToolError('invalid_year', `Año no disponible: ${String(y)}. Años con censo: ${YEARS.join(', ')}.`); return n as Year }
const needCensus = () => { if (!bcnReady()) throw new ToolError('loading', 'El censo todavía se está cargando.') }

export function get_neighborhood_profile(input: { slug?: unknown; year?: unknown }) {
  needCensus()
  const b = barrioBySlug(String(input.slug ?? '')); if (!b) throw new ToolError('not_found', `No existe el barrio «${String(input.slug)}». Hay ${BARRIOS.length} barrios.`)
  const year = needYear(input.year)
  const shape = BARRIO_SHAPES.features.find(f => f.properties.slug === b.slug)
  return {
    area: { id: b.slug, kind: 'barrio', name: b.name, district: b.district, bbox: bboxOf(b.slug), geometry_source: GEO_SOURCE, census_points_inside_pct: shape?.properties.inside ?? null },
    year, counts: layerCountsAll(year).get(b.slug) ?? null,
    layers: LAYERS.map(l => ({ id: l.id, label: l.label, note: l.note })),
    source: BARRIOS_SOURCE, method: 'medido', unit: 'registros del censo en planta baja',
    coverage: year === 2016 ? 'Taxonomía agregada y sin puerta' : 'Ciudad entera; cada local revisado en su propia fecha',
    not_included: ['flujo peatonal', 'tráfico', 'renta', 'alquileres', 'licencias vigentes'],
  }
}

export function query_commercial_points(input: { layer?: unknown; year?: unknown; slug?: unknown; lat?: unknown; lon?: unknown; radius_m?: unknown; limit?: unknown }) {
  needCensus()
  const year = needYear(input.year)
  const layer: LayerId | null = input.layer === undefined || input.layer === null ? null : isLayer(input.layer) ? input.layer : (() => { throw new ToolError('invalid_layer', `Capa desconocida. Capas: ${LAYERS.map(l => l.id).join(', ')}.`) })()
  const limit = Math.min(200, Math.max(1, Number(input.limit ?? 50)))
  let units
  if (input.slug !== undefined) { if (!barrioBySlug(String(input.slug))) throw new ToolError('not_found', 'Barrio desconocido.'); units = layerPoints(layer, year, String(input.slug)) }
  else {
    const lat = Number(input.lat), lon = Number(input.lon), r = Number(input.radius_m ?? 200)
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) throw new ToolError('invalid_area', 'Indica un barrio (slug) o un punto (lat, lon) con radio.')
    if (!(r >= 25 && r <= 200)) throw new ToolError('invalid_radius', 'El radio debe estar entre 25 y 200 m: el índice espacial solo está probado hasta 200 m.')
    const ids = new Set(near(lat, lon, r).map(u => u.i))
    units = layerPoints(layer, year).filter(u => ids.has(u.i))
  }
  return { year, layer, count: units.length, returned: Math.min(limit, units.length), points: units.slice(0, limit).map(u => pointCard(u, year)), method: 'medido', note: 'Observaciones del censo de ese año. No son negocios activos verificados ni locales disponibles.', source: BARRIOS_SOURCE }
}

export const MOBILITY_CANDIDATES = [
  { id: 'tmb-gtfs', label: 'Paradas y líneas TMB (GTFS)', measures: 'Oferta de transporte', not: 'No es volumen de peatones', status: 'sin incorporar' },
  { id: 'aforos-bcn', label: 'Aforos de movilidad del Ajuntament', measures: 'Vehículos y bicicletas en puntos de medida', not: 'No cuenta peatones; solo cubre los puntos con equipo', status: 'sin incorporar' },
  { id: 'imd-atm', label: 'Intensidad media diaria (ATM)', measures: 'Vehículos en días laborables por punto de medida', not: 'No cubre todas las calles', status: 'sin incorporar' },
  { id: 'trafico-tramos', label: 'Estado del tráfico por tramos', measures: 'Congestión', not: 'La congestión no es un número de coches', status: 'sin incorporar' },
  { id: 'ine-renta', label: 'Renta por sección censal (INE)', measures: 'Renta de los residentes', not: 'No es consumo ni facturación del comercio', status: 'sin incorporar' },
  { id: 'peatones-proveedor', label: 'Flujo peatonal de proveedores (TC Street, MyTraffic…)', measures: 'Peatones estimados por calle', not: 'Estimación: método, error y licencia por validar', status: 'pendiente de contacto' },
] as const
export function get_mobility_observations(input: { slug?: unknown; lat?: unknown; lon?: unknown }) {
  return { area: input.slug ?? (input.lat !== undefined ? { lat: input.lat, lon: input.lon } : null), observations: [] as never[], coverage: 'sin_datos' as const, message: 'Clau no tiene todavía datos de movilidad para esta zona. No mostramos ceros ni estimaciones.', candidates: MOBILITY_CANDIDATES }
}

export function compare_catchments(input: { a?: unknown; b?: unknown; concept_id?: unknown; year?: unknown; radius_m?: unknown }) {
  const year = needYear(input.year)
  const run = (id: unknown) => analyze_catchment_area({ location_id: id, concept_id: input.concept_id, year, radius_m: input.radius_m ?? 200 })
  const A = run(input.a), B = run(input.b)
  const pick = (m: typeof A) => ({ location_id: m.location_id, fictional: m.fictional, observed: m.observed, direct_competitors: m.direct_competitors, complementary: m.complementary, vacant: m.vacant })
  return { year, radius_m: A.radius_m, concept_id: A.concept_id, a: pick(A), b: pick(B), note: 'Misma regla, año y radio para los dos. Radio en línea recta, no a pie.' }
}

/** Conversion needed to break even: clients per day ÷ relevant passages per day (same days and hours). */
export function calculate_required_conversion(input: { clients_day?: unknown; passages_day?: unknown; passages_method?: unknown }) {
  const c = input.clients_day === null || input.clients_day === undefined || input.clients_day === '' ? NaN : Number(input.clients_day)
  const p = input.passages_day === null || input.passages_day === undefined || input.passages_day === '' ? NaN : Number(input.passages_day)
  if (!Number.isFinite(c) || c <= 0) return { status: 'sin_equilibrio' as const, required_pct: null, message: 'Sin un punto de equilibrio en clientes al día no se puede calcular.' }
  if (!Number.isFinite(p) || p <= 0) return { status: 'sin_denominador' as const, required_pct: null, message: 'Falta el número de pasos de personas por delante del local. Sin ese dato no calculamos la conversión.' }
  const pct = Math.round(c / p * 1000) / 10
  return { status: 'ok' as const, required_pct: pct, clients_day: c, passages_day: p, method: String(input.passages_method ?? 'declarado por la persona usuaria'),
    message: pct > 100 ? 'Necesitarías más clientes que personas pasando: con este conteo, el equilibrio no es alcanzable solo con quien pasa por delante.' : `De cada 100 personas que pasan, ${String(pct).replace('.', ',')} tendrían que comprar. Es una hipótesis a validar, no una previsión.`,
    caveats: ['Una persona que pasa no es un cliente.', 'Usa los mismos días y franjas para el conteo y para los clientes.', 'Los coches que pasan no son clientes.'] }
}

export const GEO_TOOL_DOCS = [
  { name: 'get_neighborhood_profile', description: 'Límite oficial del barrio y registros del censo por capa y año, con fuente, método y lo que no incluye.', input: '{ slug, year? }' },
  { name: 'query_commercial_points', description: 'Puntos del censo de una capa y un año dentro de un barrio o de un radio (25–200 m). Cuenta exacta, lista limitada.', input: '{ layer?, year?, slug? | lat, lon, radius_m? , limit? }' },
  { name: 'get_mobility_observations', description: 'Datos de movilidad de una zona. Hoy devuelve «sin datos» y las fuentes candidatas, nunca ceros.', input: '{ slug? | lat, lon }' },
  { name: 'compare_catchments', description: 'Compara la oferta observada alrededor de dos locales con la misma regla, año y radio.', input: '{ a, b, concept_id, year?, radius_m? }' },
  { name: 'calculate_required_conversion', description: 'Conversión necesaria = clientes de equilibrio al día ÷ pasos relevantes al día. Sin denominador no calcula.', input: '{ clients_day, passages_day, passages_method? }' },
]
