/* Clau V3 · entity model and fixtures.
   Real data: Consell de Cent 621 (Catastro + Cens de locals en planta baixa 2016–2024 + informe urbanístico, consulted 08/12/2026).
   Fictional data: everything with fictional:true (the second location FIC-01 and its context). Never mixed. */

export type Verification = 'verificado_fuente' | 'observado' | 'declarado' | 'estimado' | 'pendiente' | 'ficticio'
export type Granularity = 'parcela' | 'unidad' | 'puerta_censo' | 'entorno' | 'proyecto'

/** Every relevant fact carries its provenance. null value = unknown, never false. */
export interface Evidence {
  id: string
  claim: string
  source: string
  source_url: string | null
  locator: string | null // article / page / record id when available
  observed: string // ISO date when observed or consulted
  valid_until: string | null
  verification: Verification
  version: string
  granularity: Granularity
  fictional: boolean
}

export interface Parcel {
  id: string
  label: string
  address: string
  barrio: string
  distrito: string
  cadastral_ref: string | null
  built: number | null
  inmuebles: number | null
  zoning: string | null
  coords: [number, number] | null
  fictional: boolean
  evidence: string[]
  /** street index + number in the city-wide census (set for real parcels) */
  census?: { s: number; num: number } | null
  /** curated parcels carry Catastro + urban-planning data; census-only parcels do not */
  curated?: boolean
}

export interface CommercialUnit {
  id: string
  parcel_id: string
  label: string
  access: string
  cadastral_use: string | null
  surface_m2: number | null
  census_link: { door: string; confidence: 'no_confirmado' | 'probable' | 'confirmado'; note: string } | null
  rent_asked: number | null // €/mes as declared by user/listing; null = unknown
  fictional: boolean
  evidence: string[]
}

export type ConceptId = 'cafe_sin_cocina' | 'cafe_brunch' | 'restaurante'
export interface ActivityConcept {
  id: ConceptId
  label: string
  short: string
  cooking: 'ninguna' | 'ligera' | 'completa'
  description: string
  competitor_groups: string[]
  complementary_groups: string[]
}

export type RegStatus = 'vigente_referenciada' | 'pendiente_estructurar' | 'borrador_simulado' | 'publicada_simulada'
export interface RegulationVersion {
  id: string
  ref: string
  title: string
  scope: string
  version: string
  status: RegStatus
  articles_structured: boolean
  source: string
  source_url: string | null
  consulted: string
  fictional: boolean
  note: string
}

export interface CensusObservation {
  id: string
  parcel_id: string
  year: number
  door: string | null
  activity_raw: string
  name: string | null
  coverage_note: string
  source: string
  fictional: boolean
}

export const CONCEPTS: Record<ConceptId, ActivityConcept> = {
  cafe_sin_cocina: {
    id: 'cafe_sin_cocina', label: 'Cafetería sin cocina caliente', short: 'Cafetería', cooking: 'ninguna',
    description: 'Café, bollería y bocadillos fríos o regenerados. Sin fuegos, plancha ni freidora.',
    competitor_groups: ['bar', 'cafe'], complementary_groups: ['pan', 'alim'],
  },
  cafe_brunch: {
    id: 'cafe_brunch', label: 'Café y brunch', short: 'Brunch', cooking: 'ligera',
    description: 'Desayunos y brunch con plancha u horno. Cocina ligera que puede generar humos o vahos.',
    competitor_groups: ['bar', 'cafe', 'rest'], complementary_groups: ['pan', 'alim'],
  },
  restaurante: {
    id: 'restaurante', label: 'Restaurante con cocina caliente', short: 'Restaurante', cooking: 'completa',
    description: 'Cocina completa con fuegos, horno y posiblemente freidora. Requiere evacuación de humos.',
    competitor_groups: ['rest'], complementary_groups: ['bar', 'cafe', 'ocio'],
  },
}
export const isConcept = (c: unknown): c is ConceptId => typeof c === 'string' && c in CONCEPTS

const CONSULTED = '2026-12-08'
const SRC_CAT = 'Dirección General del Catastro · Consulta descriptiva por referencia'
const SRC_CENS = 'Ajuntament de Barcelona · Cens de locals en planta baixa (Open Data BCN, CC BY 4.0)'
const SRC_URB = 'Ajuntament de Barcelona · «Situación urbanística de la parcela» (sin valor normativo)'

export const EVIDENCE: Evidence[] = [
  { id: 'ev-cat-parcel', claim: 'Parcela 2044112DF3824C, 26 inmuebles (23 residenciales), construida en 1970.', source: SRC_CAT, source_url: 'https://www1.sedecatastro.gob.es/', locator: 'Ref. 2044112DF3824C', observed: CONSULTED, valid_until: null, verification: 'verificado_fuente', version: 'cat-2026-12-08', granularity: 'parcela', fictional: false },
  { id: 'ev-cat-0001', claim: 'Inmueble 0001: almacén-estacionamiento, 68 m², acceso Consell de Cent 621.', source: SRC_CAT, source_url: 'https://www1.sedecatastro.gob.es/', locator: 'Ref. 2044112DF3824C0001', observed: CONSULTED, valid_until: null, verification: 'verificado_fuente', version: 'cat-2026-12-08', granularity: 'unidad', fictional: false },
  { id: 'ev-cat-0002', claim: 'Inmueble 0002: almacén-estacionamiento, 57 m², acceso Consell de Cent 621.', source: SRC_CAT, source_url: 'https://www1.sedecatastro.gob.es/', locator: 'Ref. 2044112DF3824C0002', observed: CONSULTED, valid_until: null, verification: 'verificado_fuente', version: 'cat-2026-12-08', granularity: 'unidad', fictional: false },
  { id: 'ev-cat-0003', claim: 'Inmueble 0003: almacén-estacionamiento, 24 m², acceso Ptge. Vintró 1.', source: SRC_CAT, source_url: 'https://www1.sedecatastro.gob.es/', locator: 'Ref. 2044112DF3824C0003', observed: CONSULTED, valid_until: null, verification: 'verificado_fuente', version: 'cat-2026-12-08', granularity: 'unidad', fictional: false },
  { id: 'ev-cens-2016', claim: '2016: «Braseria El 8», categoría «Serveis de menjar i begudes» (taxonomía agregada de 2016). Sin número de puerta.', source: SRC_CENS + ' · 2016', source_url: 'https://opendata-ajuntament.barcelona.cat/data/es/dataset/cens-locals-planta-baixa-act-economica', locator: 'Recurso e6e7610c…', observed: CONSULTED, valid_until: null, verification: 'observado', version: 'cens-2016', granularity: 'puerta_censo', fictional: false },
  { id: 'ev-cens-2019', claim: '2019: LOC 20 «Kenji Braseria El 8», Restaurants. LOC 10 «Sense informació».', source: SRC_CENS + ' · 2019', source_url: 'https://opendata-ajuntament.barcelona.cat/data/es/dataset/cens-locals-planta-baixa-act-economica', locator: 'Recurso d5225049…', observed: CONSULTED, valid_until: null, verification: 'observado', version: 'cens-2019', granularity: 'puerta_censo', fictional: false },
  { id: 'ev-cens-2022', claim: '2022: LOC 20 «Kenji Braseria El 8», Restaurants. LOC 10 sin registro.', source: SRC_CENS + ' · 2022', source_url: 'https://opendata-ajuntament.barcelona.cat/data/es/dataset/cens-locals-planta-baixa-act-economica', locator: 'Recurso 99764d55…', observed: CONSULTED, valid_until: null, verification: 'observado', version: 'cens-2022', granularity: 'puerta_censo', fictional: false },
  { id: 'ev-cens-2024', claim: '2024: LOC 20 «Locals buits en lloguer» (local vacío en alquiler), revisado el 08/04/2024. LOC 10 sin registro.', source: SRC_CENS + ' · 2024', source_url: 'https://opendata-ajuntament.barcelona.cat/data/es/dataset/cens-locals-planta-baixa-act-economica', locator: 'Recurso 38babeec…', observed: CONSULTED, valid_until: null, verification: 'observado', version: 'cens-2024', granularity: 'puerta_censo', fictional: false },
  { id: 'ev-urb-informe', claim: 'Zona 13E. Normas asociadas a la parcela: B1806 (plan de usos de Sant Martí), PECAB15, BE201C, 3221 (patrimonio), B1878 / B1649.', source: SRC_URB, source_url: 'https://ajuntament.barcelona.cat/informacionurbanistica/', locator: 'Informe de la parcela 2044112DF3824C', observed: CONSULTED, valid_until: null, verification: 'verificado_fuente', version: 'urb-2026-12-08', granularity: 'parcela', fictional: false },
  { id: 'ev-lic-none', claim: 'No encontramos licencia ni comunicación de actividad vigente en las fuentes públicas consultadas. Eso no significa que no exista.', source: 'Fuentes públicas consultadas en la demo', source_url: null, locator: null, observed: CONSULTED, valid_until: null, verification: 'pendiente', version: 'demo-2026-12-08', granularity: 'parcela', fictional: false },
  // fictional second location
  { id: 'ev-fic-parcel', claim: 'FICTICIO · Parcela de prueba con un único local comercial de 82 m².', source: 'Dato ficticio de demostración', source_url: null, locator: null, observed: CONSULTED, valid_until: null, verification: 'ficticio', version: 'fic-1', granularity: 'parcela', fictional: true },
  { id: 'ev-fic-hist', claim: 'FICTICIO · Panadería observada en 2016 y 2019; local vacío en 2022; sin observación en 2024.', source: 'Dato ficticio de demostración', source_url: null, locator: null, observed: CONSULTED, valid_until: null, verification: 'ficticio', version: 'fic-1', granularity: 'unidad', fictional: true },
  { id: 'ev-fic-plan', claim: 'FICTICIO · Plan de usos de prueba que no admite nuevas actividades con cocina completa en este tramo.', source: 'Dato ficticio de demostración', source_url: null, locator: 'Art. ficticio 4', observed: CONSULTED, valid_until: null, verification: 'ficticio', version: 'fic-1', granularity: 'parcela', fictional: true },
]
export const evidenceById = (id: string) => EVIDENCE.find(e => e.id === id)
export { SRC_CENS, CONSULTED }

export const PARCELS: Parcel[] = [
  { id: 'cc621', label: 'Consell de Cent 621', address: 'Carrer del Consell de Cent, 621, 08026 Barcelona', barrio: 'el Clot', distrito: 'Sant Martí', cadastral_ref: '2044112DF3824C', built: 1970, inmuebles: 26, zoning: '13E', coords: [41.40648, 2.18605], fictional: false, evidence: ['ev-cat-parcel', 'ev-urb-informe'], curated: true },
  { id: 'fic01', label: 'Carrer de la Mostra 14 (ficticio)', address: 'Carrer de la Mostra, 14 · dirección inventada', barrio: 'Barrio de prueba', distrito: 'Distrito de prueba', cadastral_ref: null, built: 1985, inmuebles: 9, zoning: 'Z-FIC', coords: null, fictional: true, evidence: ['ev-fic-parcel'] },
]

export const UNITS: CommercialUnit[] = [
  { id: 'cc621-0001', parcel_id: 'cc621', label: 'Inmueble 0001 · 68 m²', access: 'Consell de Cent 621', cadastral_use: 'Almacén-estacionamiento', surface_m2: 68, census_link: { door: 'LOC 10 o LOC 20', confidence: 'no_confirmado', note: 'El censo usa puertas (LOC 10, LOC 20) y el Catastro inmuebles. No sabemos cuál corresponde a cuál.' }, rent_asked: null, fictional: false, evidence: ['ev-cat-0001'] },
  { id: 'cc621-0002', parcel_id: 'cc621', label: 'Inmueble 0002 · 57 m²', access: 'Consell de Cent 621', cadastral_use: 'Almacén-estacionamiento', surface_m2: 57, census_link: { door: 'LOC 10 o LOC 20', confidence: 'no_confirmado', note: 'El censo usa puertas (LOC 10, LOC 20) y el Catastro inmuebles. No sabemos cuál corresponde a cuál.' }, rent_asked: null, fictional: false, evidence: ['ev-cat-0002'] },
  { id: 'cc621-0003', parcel_id: 'cc621', label: 'Inmueble 0003 · 24 m² (Ptge. Vintró 1)', access: 'Passatge de Vintró 1', cadastral_use: 'Almacén-estacionamiento', surface_m2: 24, census_link: null, rent_asked: null, fictional: false, evidence: ['ev-cat-0003'] },
  { id: 'cc621-unk', parcel_id: 'cc621', label: 'Inmueble sin identificar', access: 'Consell de Cent 621', cadastral_use: null, surface_m2: null, census_link: null, rent_asked: null, fictional: false, evidence: [] },
  { id: 'fic01-a', parcel_id: 'fic01', label: 'Local A · 82 m² (ficticio)', access: 'Carrer de la Mostra 14', cadastral_use: 'Comercial (ficticio)', surface_m2: 82, census_link: { door: 'LOC 10', confidence: 'confirmado', note: 'Vínculo ficticio de demostración.' }, rent_asked: 1900, fictional: true, evidence: ['ev-fic-parcel'] },
]
/* Census-only parcels («bcn:<street>:<number>») are built on demand by data/dynamic.ts. */
let hook: ((id: string) => void) | null = null
export const setParcelHook = (h: (id: string) => void) => { hook = h }
const ensure = (parcelId: string) => { if (parcelId.startsWith('bcn:') && !PARCELS.some(p => p.id === parcelId)) hook?.(parcelId) }
export const parcelById = (id: string) => { ensure(id); return PARCELS.find(p => p.id === id) }
export const unitById = (id: string) => { ensure(id.split('|')[0]); return UNITS.find(u => u.id === id) }
export const unitsOf = (parcelId: string) => { ensure(parcelId); return UNITS.filter(u => u.parcel_id === parcelId) }

export const REGULATIONS: RegulationVersion[] = [
  { id: 'reg-b1806-v1', ref: 'B1806', title: 'Plan especial de usos de Sant Martí', scope: 'Restauración, bares y cafeterías: condiciones de implantación, densidad y distancias.', version: 'v1 · referencia', status: 'pendiente_estructurar', articles_structured: false, source: SRC_URB, source_url: 'https://ajuntament.barcelona.cat/informacionurbanistica/', consulted: CONSULTED, fictional: false, note: 'Aparece asociada a la parcela. Sus artículos aún no están estructurados ni revisados en Clau, así que no evaluamos densidad ni distancias.' },
  { id: 'reg-3221-v1', ref: '3221', title: 'Patrimonio', scope: 'Posibles condicionantes en reformas, fachada e instalaciones.', version: 'v1 · referencia', status: 'vigente_referenciada', articles_structured: false, source: SRC_URB, source_url: 'https://ajuntament.barcelona.cat/informacionurbanistica/', consulted: CONSULTED, fictional: false, note: 'Referenciada en el informe. Alcance concreto para esta finca sin verificar.' },
  { id: 'reg-be201c-v1', ref: 'BE201C', title: 'Usos (general)', scope: 'Regulación general de usos.', version: 'v1 · referencia', status: 'vigente_referenciada', articles_structured: false, source: SRC_URB, source_url: 'https://ajuntament.barcelona.cat/informacionurbanistica/', consulted: CONSULTED, fictional: false, note: 'Referenciada en el informe.' },
  { id: 'reg-pecab15-v1', ref: 'PECAB15', title: 'Comercio alimentario', scope: 'Establecimientos alimentarios según formato y superficie.', version: 'v1 · referencia', status: 'vigente_referenciada', articles_structured: false, source: SRC_URB, source_url: 'https://ajuntament.barcelona.cat/informacionurbanistica/', consulted: CONSULTED, fictional: false, note: 'No aplica en principio a restauración; se lista por estar asociada.' },
  { id: 'reg-fic-pu-v1', ref: 'PU-FIC', title: 'Plan de usos de prueba (ficticio)', scope: 'FICTICIO · No admite nuevas actividades con cocina completa en el tramo; cafeterías sin cocina, sí con condiciones.', version: 'v1', status: 'vigente_referenciada', articles_structured: true, source: 'Dato ficticio de demostración', source_url: null, consulted: CONSULTED, fictional: true, note: 'Regla inventada para probar cómo un bloqueo regulatorio no se compensa con buen mercado.' },
]

/** History notes per parcel: curated for cc621 and fic01, generated from the census for the rest (data/dynamic.ts). */
export const HISTORY_NOTES: Record<string, { year: number; text: string; coverage: string; evidence: string }[]> = {
  cc621: [
    { year: 2016, text: 'Braseria El 8 · «Serveis de menjar i begudes». La taxonomía de 2016 agrupa toda la restauración y no da puerta.', coverage: 'Cobertura completa del barrio', evidence: 'ev-cens-2016' },
    { year: 2019, text: 'LOC 20: Kenji Braseria El 8 · Restaurants. LOC 10: sin información.', coverage: 'Cobertura completa del barrio', evidence: 'ev-cens-2019' },
    { year: 2022, text: 'LOC 20: Kenji Braseria El 8 · Restaurants. LOC 10 sin registro.', coverage: 'Cobertura completa del barrio', evidence: 'ev-cens-2022' },
    { year: 2024, text: 'LOC 20: local vacío en alquiler («Locals buits en lloguer»), revisado el 08/04/2024. LOC 10 sin registro.', coverage: 'Cobertura completa del barrio (922 locales en el Clot, 904 en 2022)', evidence: 'ev-cens-2024' },
  ],
  fic01: [
    { year: 2016, text: 'FICTICIO · Panadería.', coverage: 'Ficticio', evidence: 'ev-fic-hist' },
    { year: 2019, text: 'FICTICIO · Panadería.', coverage: 'Ficticio', evidence: 'ev-fic-hist' },
    { year: 2022, text: 'FICTICIO · Local vacío.', coverage: 'Ficticio', evidence: 'ev-fic-hist' },
    { year: 2024, text: 'FICTICIO · Sin observación.', coverage: 'Ficticio', evidence: 'ev-fic-hist' },
  ],
}
