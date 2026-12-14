import { fmtN } from '../util'
/* The six Clau tools, parameterised and validated. UI, assistant and export all call these. */
import { CONCEPTS, EVIDENCE, HISTORY_NOTES, REGULATIONS, isConcept, parcelById, unitById, unitsOf, type ConceptId, type Evidence, type Parcel, type RegulationVersion } from '../data/model'
import { GROUPS, MARKET_YEAR, YEARS, actLabel, groupOf, pointsFor, type Group, type Point, type Year } from '../data/census'
import { bcnReady, findStreets, nearbyNumbers, streetTitle, unitsAt } from '../data/bcn'
import { bcnId, registerBcn } from '../data/dynamic'
import { EXAMPLE_RENT, simulate, type FinHyp } from './finance'
import type { Answers, Project } from './project'

export class ToolError extends Error { code: string; constructor(code: string, msg: string) { super(msg); this.code = code } }
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }

export type Status = 'bloqueo' | 'a_investigar' | 'condicionado' | 'sin_bloqueo'
export const STATUS: Record<Status, { label: string; hint: string; rank: number }> = {
  bloqueo: { label: 'Bloqueo identificado', hint: 'Una fuente indica que algo impide este uso. No se compensa con otros factores.', rank: 3 },
  a_investigar: { label: 'Datos insuficientes', hint: 'Falta información para concluir. No es aprobación ni prohibición.', rank: 2 },
  condicionado: { label: 'Condicionado', hint: 'Posible, si se cumplen condiciones que hay que verificar.', rank: 1 },
  sin_bloqueo: { label: 'Sin bloqueo identificado', hint: 'No vemos impedimento en las fuentes consultadas. No es una autorización.', rank: 0 },
}
export const worst = (xs: Status[]): Status => xs.reduce<Status>((a, s) => STATUS[s].rank > STATUS[a].rank ? s : a, 'sin_bloqueo')

const getParcel = (id: unknown) => {
  const p = typeof id === 'string' ? parcelById(id) : undefined
  if (!p) throw new ToolError('invalid_location', `Ubicación desconocida: «${String(id)}». Resuelve primero la dirección con resolve_address.`)
  return p
}
const getUnit = (parcelId: string, unitId: unknown) => {
  const u = typeof unitId === 'string' ? unitById(unitId) : undefined
  if (u && u.parcel_id !== parcelId) throw new ToolError('invalid_unit', `La unidad «${String(unitId)}» no pertenece a ${parcelId}.`)
  if (!u) throw new ToolError('invalid_unit', `La unidad «${String(unitId)}» no pertenece a ${parcelId}. Unidades válidas: ${unitsOf(parcelId).map(x => x.id).join(', ')}.`)
  return u
}
const needConcept = (c: unknown): ConceptId => {
  if (!isConcept(c)) throw new ToolError('invalid_concept', `Concepto no válido: «${String(c)}». Conceptos disponibles: ${Object.keys(CONCEPTS).join(', ')}. No se sustituye por el concepto actual.`)
  return c
}

/* ---------- 1. resolve_address ---------- */
export type Resolve =
  | { status: 'ok'; parcel_id: string; label: string; fictional: boolean; curated: boolean; units: { id: string; label: string }[]; evidence: string[] }
  | { status: 'link_not_supported' | 'out_of_coverage' | 'needs_number' | 'loading'; message: string }
  | { status: 'ambiguous' | 'not_in_census'; message: string; options: string[] }
const okOf = (p: Parcel): Resolve => ({ status: 'ok', parcel_id: p.id, label: p.label, fictional: p.fictional, curated: !!p.curated || p.fictional, units: unitsOf(p.id).map(u => ({ id: u.id, label: u.label })), evidence: p.evidence })
/** «Carrer del Consell de Cent, 621, 08026 Barcelona» → { street: 'Carrer del Consell de Cent', num: 621 } */
export function splitAddress(raw: string): { street: string; num: number | null } {
  const t = raw.replace(/\b08\d{3}\b/g, ' ').replace(/\b(barcelona|bcn|espa[nñ]a|spain)\b/gi, ' ').replace(/\b(bajos?|baixos?|local|loc|bj)\b.*$/i, ' ')
  const m = /^(.*?[a-zà-ÿ].*?)[\s,]+(?:n(?:[º°o.]|úm\.?|um\.?)?\s*)?(\d{1,4})(?:\s*[-–]\s*\d{1,4})?\s*[a-z]?\b/i.exec(t)
  if (m) return { street: m[1].replace(/[,\s]+$/, '').trim(), num: Number(m[2]) }
  return { street: t.replace(/[,\s]+$/, '').trim(), num: null }
}
export function resolve_address(input: { address?: unknown }): Resolve {
  const raw = String(input.address ?? '').trim()
  if (!raw) throw new ToolError('empty', 'Escribe una dirección, por ejemplo «Consell de Cent 621».')
  if (raw.length > 300) throw new ToolError('too_long', 'La dirección es demasiado larga.')
  if (/^https?:\/\//i.test(raw) || /www\.|idealista|fotocasa|habitaclia/i.test(raw))
    return { status: 'link_not_supported', message: 'Clau no lee anuncios. Usa «Pegar enlace» para guardarlo como fuente, o escribe la dirección del local (calle y número).' }
  const a = raw.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[.,/]/g, ' ')
  if (/\bmostra\b/.test(a)) {
    if (/\b14\b/.test(a)) return okOf(getParcel('fic01'))
    return { status: 'out_of_coverage', message: 'Carrer de la Mostra es una calle inventada para la demo: solo existe el número 14 (ficticio).' }
  }
  if (!bcnReady()) return { status: 'loading', message: 'Todavía estamos cargando el censo de Barcelona. Inténtalo en unos segundos.' }
  const { street, num } = splitAddress(raw)
  const ss = findStreets(street)
  if (!ss.length) return { status: 'out_of_coverage', message: `No encontramos «${street}» en el censo de locales de Barcelona. Revisa el nombre de la calle. Clau solo cubre, por ahora, Barcelona ciudad y locales en planta baja.` }
  if (ss.length > 1) return { status: 'ambiguous', message: `Hay ${ss.length} calles que encajan con «${street}». ¿Cuál es?`, options: ss.slice(0, 6).map(i => `${streetTitle(i)}${num ? ' ' + num : ''}`) }
  const s = ss[0], st = streetTitle(s)
  if (num === null) return { status: 'needs_number', message: `Falta el número en ${st}. Escribe calle y número, por ejemplo «${st} ${nearbyNumbers(s, 1, 1)[0] ?? 1}».` }
  if (/^consell de cent$/i.test(st) && num === 621) return okOf(getParcel('cc621'))
  if (!unitsAt(s, num).length) {
    const opts = nearbyNumbers(s, num)
    return { status: 'not_in_census', message: `El censo no registra locales en planta baja en ${st} ${num}. Puede que el número no tenga locales o que la dirección del censo sea otra.${opts.length ? ' Números cercanos con locales:' : ''}`, options: opts.map(n => `${st} ${n}`) }
  }
  const id = bcnId(s, num)
  registerBcn(id)
  return okOf(getParcel(id))
}

/* ---------- 2. get_location_history ---------- */
export function get_location_history(input: { location_id?: unknown; unit_id?: unknown }) {
  const p = getParcel(input.location_id)
  const unit = input.unit_id ? getUnit(p.id, input.unit_id) : null
  const rows = p.census && bcnReady()
    ? unitsAt(p.census.s, p.census.num).flatMap(x => Object.entries(x.obs).map(([y, act]) => ({ year: Number(y), door: x.door || null, activity: actLabel(act), name: x.name })))
    : []
  return {
    location_id: p.id, unit_id: unit?.id ?? null, fictional: p.fictional,
    observations: HISTORY_NOTES[p.id] ?? [],
    census_rows: rows.sort((a, b) => a.year - b.year),
    unit_link: unit?.census_link ?? { door: null, confidence: 'no_confirmado', note: 'Unidad no indicada: el historial es de la parcela, no de un inmueble concreto.' },
    caveats: [
      'Son observaciones puntuales del censo, no fechas de apertura ni de cierre.',
      'Que un local no aparezca un año no significa que cerrara: el censo es una foto puntual y puede tener errores.',
      'Un cambio de categoría no equivale a fracaso del negocio ni a cambio de propietario.',
      'El uso catastral, la actividad observada en el censo y la licencia vigente son cosas distintas.',
    ],
  }
}

/* ---------- 3. get_regulations ---------- */
export function get_regulations(input: { location_id?: unknown; concept_id?: unknown; as_of?: unknown }, monitor?: Project['regMonitor']) {
  const p = getParcel(input.location_id)
  const concept = input.concept_id === undefined ? null : needConcept(input.concept_id)
  const ids = p.id === 'cc621' ? ['reg-b1806-v1', '3221', 'be201c', 'pecab15'].map(k => k.startsWith('reg') ? k : `reg-${k}-v1`) : p.fictional ? ['reg-fic-pu-v1'] : []
  const regs = ids.map(id => REGULATIONS.find(r => r.id === id)!).map(r => ({ ...r, applies: applicability(r, concept) }))
  return {
    location_id: p.id, zoning: p.zoning, as_of: String(input.as_of ?? today()), fictional: p.fictional, regulations: regs,
    monitor: monitor?.draftPublished ? { b1806_test_version: 'publicada_simulada', note: 'Hay una estructuración de prueba de B1806 publicada en el monitor (simulación). No cambia el resultado: los artículos no están verificados con la fuente oficial.' } : null,
    source: p.fictional ? 'Dato ficticio de demostración' : p.curated ? 'Ajuntament de Barcelona, «Situación urbanística de la parcela», consultado el 08/12/2026, sin valor normativo' : 'Sin incorporar: Clau aún no tiene el informe urbanístico de esta parcela.',
    pending: !p.fictional && !p.curated ? `Consulta la «Situación urbanística de la parcela»${p.cadastral_ref ? ` con la referencia ${p.cadastral_ref}` : ''} en ajuntament.barcelona.cat/informacionurbanistica.` : null,
  }
}
function applicability(r: RegulationVersion, c: ConceptId | null): string {
  if (r.ref === 'PECAB15') return 'En principio no aplica a restauración'
  if (r.ref === 'B1806') return c ? 'Aplica a restauración y cafeterías: artículos sin estructurar' : 'Restauración y cafeterías'
  if (r.ref === '3221') return 'Reformas, fachada e instalaciones'
  return 'General'
}

/* ---------- 4. analyze_catchment_area ---------- */
export const RADII = [50, 100, 200] as const
export function analyze_catchment_area(input: { location_id?: unknown; concept_id?: unknown; year?: unknown; radius_m?: unknown }) {
  const p = getParcel(input.location_id)
  const c = needConcept(input.concept_id)
  const year = Number(input.year ?? MARKET_YEAR)
  if (!(YEARS as readonly number[]).includes(year)) throw new ToolError('invalid_year', `Año no disponible: ${String(input.year)}. Años con censo: ${YEARS.join(', ')}.`)
  const radius = Number(input.radius_m ?? 200)
  if (!Number.isFinite(radius) || radius < 25 || radius > 200) throw new ToolError('invalid_radius', 'El radio debe estar entre 25 y 200 m: no hay datos cargados más allá de 200 m.')
  const concept = CONCEPTS[c]
  const self = p.census
  const isSelf = (x: Point) => !!self && x.s === self.s && (x.ini === self.num || (x.fin > x.ini && self.num >= x.ini && self.num <= x.fin && (self.num - x.ini) % 2 === 0))
  const all = pointsFor(p).filter(x => x.d <= radius && !isSelf(x))
  const inYear = all.filter(x => x.obs[year] !== undefined)
  const byGroup: Partial<Record<Group, number>> = {}
  inYear.forEach(x => { const g = groupOf(x.obs[year]); byGroup[g] = (byGroup[g] ?? 0) + 1 })
  const comparable = year !== 2016
  const direct = comparable ? inYear.filter(x => concept.competitor_groups.includes(groupOf(x.obs[year]))) : []
  const compl = comparable ? inYear.filter(x => concept.complementary_groups.includes(groupOf(x.obs[year]))) : []
  const vacant = inYear.filter(x => groupOf(x.obs[year]) === 'vacio').length
  const prev = year === 2022 ? 2019 : year === 2024 ? 2022 : null
  let rotation: { from: number; to: number; changed: number; base: number; pct: number | null } | null = null
  if (prev) {
    const both = all.filter(x => x.door && x.obs[prev] !== undefined && x.obs[year] !== undefined && groupOf(x.obs[prev]) !== 'sin' && groupOf(x.obs[year]) !== 'sin')
    const changed = both.filter(x => groupOf(x.obs[prev]) !== groupOf(x.obs[year])).length
    rotation = { from: prev, to: year, changed, base: both.length, pct: both.length ? Math.round(100 * changed / both.length) : null }
  }
  const coverage = Object.fromEntries(YEARS.map(y => [y, all.filter(x => x.obs[y] !== undefined).length])) as Record<Year, number>
  const warnings: string[] = []
  if (year === 2024 && coverage[2022] > 0 && coverage[2024] < 0.7 * coverage[2022]) warnings.push(`En este entorno el censo 2024 registra bastantes menos locales que el de 2022 (${coverage[2024]} frente a ${coverage[2022]}). Revisa la cobertura antes de comparar.`)
  if (year === 2024) warnings.push('El censo «2024» se revisó en la calle entre 2023 y 2024: cada local tiene su propia fecha de revisión.')
  if (year === 2016) warnings.push('La taxonomía de 2016 agrupa bares y restaurantes en «Serveis de menjar i begudes»: no separamos competidores directos ese año.')
  if (p.fictional) warnings.push('Entorno FICTICIO generado para la demo. No son datos de ningún barrio real.')
  return {
    location_id: p.id, concept_id: c, year, radius_m: radius, fictional: p.fictional,
    distance: 'Distancia en línea recta aproximada desde el centro de la parcela. No es distancia caminable ni un criterio normativo.',
    observed: inYear.length,
    by_group: byGroup,
    direct_competitors: comparable ? direct.length : null,
    complementary: comparable ? compl.length : null,
    vacant, vacancy_pct: inYear.length ? Math.round(100 * vacant / inYear.length) : null,
    rotation,
    coverage,
    nearest: direct.sort((a, b) => a.d - b.d).slice(0, 6).map(x => ({ name: x.name, address: `${x.street} ${x.num}`, distance_m: Math.round(x.d / 5) * 5, activity: actLabel(x.obs[year]), group: GROUPS[groupOf(x.obs[year])].label })),
    demand: null as null,
    demand_note: 'Sin datos de flujo peatonal, renta ni consumo en esta demo. Oferta observada no equivale a demanda.',
    warnings,
    points: inYear.map(x => ({ id: x.id, x: x.x, y: x.y, lat: x.lat ?? null, lon: x.lon ?? null, g: groupOf(x.obs[year]), name: x.name, label: `${x.street} ${x.num}${x.door ? ' · ' + x.door : ''}`, act: actLabel(x.obs[year]) })),
  }
}
export type Catchment = ReturnType<typeof analyze_catchment_area>

/* ---------- 5. check_activity_feasibility ---------- */
export interface Rule {
  id: string; dimension: 'regulatoria' | 'tecnica'; title: string; status: Status; text: string
  evidence: string[]; reg: string | null; adaptations: string[]; dependencies: string[]; cost: string; time: string; next: string; fictional: boolean
  suggest?: { concept: ConceptId; why: string }
}
const HOT = ['plancha', 'freidora', 'fogones', 'horno_conv']
export function check_activity_feasibility(input: { location_id?: unknown; unit_id?: unknown; concept_id?: unknown; answers?: Partial<Answers>; as_of?: unknown }, monitor?: Project['regMonitor']) {
  const p = getParcel(input.location_id)
  const u = getUnit(p.id, input.unit_id)
  const c = needConcept(input.concept_id)
  const a: Answers = { prep: null, equipment: [], extraction: null, step: null, toilets: null, capacity: null, power_kw: null, ...(input.answers ?? {}) }
  const R: Rule[] = []
  const fic = p.fictional
  const unknownCost = 'Desconocido hasta visita técnica'
  if (p.id === 'cc621') {
    R.push({ id: 'REG-B1806', dimension: 'regulatoria', title: 'Plan de usos de Sant Martí (B1806)', status: 'a_investigar',
      text: 'La parcela tiene asociada la norma B1806, que regula restauración y cafeterías. Clau aún no tiene sus artículos estructurados ni revisados, así que no evaluamos densidad, distancias ni admisibilidad.' + (monitor?.draftPublished ? ' Existe una estructuración de prueba publicada en el monitor (simulación): no cambia este resultado.' : ''),
      evidence: ['ev-urb-informe'], reg: 'reg-b1806-v1', adaptations: [], dependencies: ['Texto oficial de B1806 y clasificación de la actividad'], cost: 'Sin coste en consulta previa municipal (orientativo)', time: 'Desconocido', next: 'Consultar al Ajuntament si la actividad es admisible en este emplazamiento, con la clasificación exacta.', fictional: false })
    R.push({ id: 'REG-USO', dimension: 'regulatoria', title: 'Uso catastral, censo y licencia no coinciden', status: 'a_investigar',
      text: `El Catastro registra la planta baja como almacén-estacionamiento${u.surface_m2 ? ` (este inmueble: ${u.surface_m2} m²)` : ''}. El censo observó un restaurante en la puerta LOC 20 en 2019 y 2022 (y «Braseria El 8» en 2016); en 2024 la misma puerta aparece como local vacío en alquiler. No sabemos qué inmueble catastral corresponde a esa puerta.`,
      evidence: ['ev-cat-0001', 'ev-cat-0002', 'ev-cens-2019', 'ev-cens-2022', 'ev-cens-2024'], reg: null, adaptations: [], dependencies: ['Escrituras o nota simple', 'Plano del local'], cost: 'Nota simple: coste registral reducido (orientativo)', time: 'Días', next: 'Pedir al propietario nota simple, plano y la licencia o comunicación con la que operó el restaurante.', fictional: false })
    R.push({ id: 'REG-LICENCIA', dimension: 'regulatoria', title: c === 'restaurante' ? 'Licencia previa y cambio de titularidad' : 'Licencia nueva o cambio de titularidad', status: 'a_investigar',
      text: (c === 'restaurante'
        ? 'Si existe una licencia vigente de restaurante para este inmueble, podría tramitarse un cambio de titularidad para la misma actividad. '
        : 'Aunque existiera una licencia de restaurante, una cafetería es otra actividad: puede requerir una comunicación o licencia nueva. ') + 'No encontramos licencia en las fuentes públicas consultadas, y eso no significa que no exista.',
      evidence: ['ev-lic-none'], reg: null, adaptations: [], dependencies: ['Copia de la licencia o comunicación vigente', 'Que la actividad y la superficie coincidan'], cost: unknownCost, time: 'Semanas a meses según el trámite (estimación)', next: 'Pedir copia de la licencia al propietario antes de negociar.', fictional: false })
    R.push({ id: 'REG-3221', dimension: 'regulatoria', title: 'Patrimonio (3221)', status: 'condicionado',
      text: 'El informe asocia la norma 3221 a la parcela. Puede condicionar obras de fachada, rótulos y el paso de instalaciones como la salida de humos.', evidence: ['ev-urb-informe'], reg: 'reg-3221-v1',
      adaptations: ['Proyecto de fachada y rótulo compatible', 'Trazado de instalaciones por el interior'], dependencies: ['Alcance de la protección en esta finca'], cost: unknownCost, time: 'Desconocido', next: 'Verificar el nivel de protección de la finca en el catálogo municipal.', fictional: false })
  } else if (!fic) {
    const doorUnits = p.census ? unitsAt(p.census.s, p.census.num) : []
    const mine = u.census_link ? doorUnits.filter(r => r.door === u.census_link!.door) : doorUnits
    const lastFood = [2024, 2022, 2019].map(y => ({ y, r: mine.find(r => r.obs[y] !== undefined && ['rest', 'bar', 'cafe', 'ocio'].includes(groupOf(r.obs[y]))) })).find(x => x.r)
    const last = [2024, 2022, 2019].map(y => ({ y, r: mine.find(r => r.obs[y] !== undefined) })).find(x => x.r)
    const seen = last ? `En ${last.y} el censo observó «${actLabel(last.r!.obs[last.y])}»${u.census_link ? ` en la puerta ${u.census_link.door}` : ' en esta dirección'}.` : ''
    const evs = p.evidence.filter(e => e.endsWith('-cens'))
    R.push({ id: 'REG-NORMAS', dimension: 'regulatoria', title: 'Planeamiento y plan de usos', status: 'a_investigar',
      text: 'Clau aún no ha incorporado el informe urbanístico de esta parcela: no sabemos la zona ni si un plan especial de usos limita restauración, bares o cafeterías aquí (en Barcelona hay planes de este tipo en varios distritos). No es aprobación ni prohibición.',
      evidence: p.evidence.filter(e => e.endsWith('-urb')), reg: null, adaptations: [], dependencies: ['Informe urbanístico de la parcela', 'Clasificación exacta de la actividad'], cost: 'Consulta gratuita en línea', time: 'Minutos (consulta) · días o semanas (consulta previa)',
      next: `Consultar la «Situación urbanística de la parcela»${p.cadastral_ref ? ` con la referencia ${p.cadastral_ref}` : ''} y, si hay plan de usos, pedir consulta previa al Ajuntament.`, fictional: false })
    R.push({ id: 'REG-LICENCIA', dimension: 'regulatoria', title: c === 'restaurante' ? 'Licencia previa y cambio de titularidad' : 'Licencia nueva o cambio de titularidad', status: 'a_investigar',
      text: seen + ' ' + (lastFood
        ? (c === 'restaurante' || groupOf(lastFood.r!.obs[lastFood.y]) !== 'rest'
          ? `Hubo actividad de restauración (${lastFood.y}). Si su licencia sigue vigente y es la misma actividad, podría bastar un cambio de titularidad. `
          : `Hubo restauración (${lastFood.y}), pero otra actividad puede requerir una comunicación o licencia nueva. `)
        : 'No vemos restauración previa en el censo: probablemente haga falta una licencia o comunicación nueva. ') + 'Clau no consulta todavía el registro de licencias.',
      evidence: evs, reg: null, adaptations: [], dependencies: ['Copia de la licencia o comunicación vigente', 'Que la actividad y la superficie coincidan'], cost: unknownCost, time: 'Semanas a meses según el trámite (estimación)', next: 'Pedir al propietario la licencia o comunicación vigente, la nota simple y un plano.', fictional: false })
  } else {
    const st: Status = c === 'restaurante' ? 'bloqueo' : c === 'cafe_brunch' ? 'condicionado' : 'sin_bloqueo'
    R.push({ id: 'REG-FIC-PU', dimension: 'regulatoria', title: 'Plan de usos de prueba (FICTICIO)', status: st,
      text: c === 'restaurante' ? 'FICTICIO · El plan de usos de prueba no admite nuevas actividades con cocina completa en este tramo. Un buen mercado no compensa este bloqueo.' : c === 'cafe_brunch' ? 'FICTICIO · Cocina ligera admitida si no requiere salida de humos a cubierta.' : 'FICTICIO · Cafeterías sin cocina admitidas en el tramo.',
      evidence: ['ev-fic-plan'], reg: 'reg-fic-pu-v1', adaptations: [], dependencies: [], cost: '—', time: '—', next: c === 'restaurante' ? 'Descartar restaurante aquí o cambiar de concepto.' : 'Confirmar en la consulta previa (ficticio).', fictional: true })
    R.push({ id: 'REG-FIC-LIC', dimension: 'regulatoria', title: 'Licencia anterior (FICTICIO)', status: 'a_investigar', text: 'FICTICIO · La panadería anterior tenía licencia de comercio alimentario, no de restauración. Haría falta una nueva comunicación.', evidence: ['ev-fic-hist'], reg: null, adaptations: [], dependencies: [], cost: '—', time: '—', next: 'Pedir la licencia anterior (ficticio).', fictional: true })
  }
  // technical
  R.push(u.surface_m2 === null
    ? { id: 'TEC-UNIDAD', dimension: 'tecnica', title: 'Qué inmueble es', status: 'a_investigar', text: p.id === 'cc621' ? 'No has indicado el inmueble. En esta parcela la planta baja tiene inmuebles de 68, 57 y 24 m² (superficie catastral, no útil).' : `${u.census_link ? `Sabemos la puerta (${u.census_link.door}) pero no` : 'No sabemos qué local es ni'} su superficie: el censo no la recoge y Clau aún no ha consultado el Catastro de esta parcela. De la superficie dependen aforo, aseos y cocina.`, evidence: p.id === 'cc621' ? ['ev-cat-0001', 'ev-cat-0002', 'ev-cat-0003'] : p.evidence.filter(e => e.endsWith('-urb')), reg: null, adaptations: [], dependencies: [], cost: '—', time: '—', next: 'Confirmar con el propietario qué inmueble se alquila y su superficie útil.', fictional: fic }
    : { id: 'TEC-UNIDAD', dimension: 'tecnica', title: 'Superficie', status: c === 'restaurante' && u.surface_m2 < 40 ? 'condicionado' : 'condicionado', text: `Superficie ${fic ? 'ficticia' : 'catastral'} de ${u.surface_m2} m². La superficie útil suele ser menor; de ella dependen aforo, aseos y cocina.${c === 'restaurante' && u.surface_m2 < 40 ? ' Con menos de 40 m² es difícil encajar cocina, sala y aseo: verificar.' : ''}`, evidence: u.evidence, reg: null, adaptations: [], dependencies: ['Plano acotado'], cost: '—', time: '—', next: 'Medir la superficie útil o pedir plano.', fictional: fic })
  const hot = a.equipment.filter(e => HOT.includes(e))
  const cooking = c === 'cafe_sin_cocina' ? (hot.length || a.prep === 'fuegos' || a.prep === 'plancha_horno' ? 'conflicto' : 'ninguna') : CONCEPTS[c].cooking
  if (cooking === 'conflicto') R.push({ id: 'TEC-HUMOS', dimension: 'tecnica', title: 'Humos: el equipamiento no encaja con el concepto', status: 'a_investigar', text: `Has marcado ${hot.length ? hot.join(', ') : 'cocción'}: con eso ya no es una cafetería sin cocina caliente. Revisa el concepto o el equipamiento.`, evidence: [], reg: null, adaptations: ['Quitar equipos de cocción', 'Pasar a «Café y brunch»'], dependencies: [], cost: '—', time: '—', next: 'Decidir el equipamiento antes de evaluar la salida de humos.', fictional: fic, suggest: { concept: 'cafe_brunch', why: 'El equipamiento indicado corresponde a cocina ligera.' } })
  else if (cooking === 'ninguna') R.push({ id: 'TEC-HUMOS', dimension: 'tecnica', title: 'Humos y ventilación', status: 'condicionado', text: 'Sin cocción no debería generar humos de cocina, pero hay que confirmar con un técnico que el equipamiento (por ejemplo, un horno de regeneración) no exige evacuación. La ventilación general del local se revisa igualmente.', evidence: [], reg: null, adaptations: ['Elegir equipos sin emisión de humos'], dependencies: ['Lista definitiva de equipos'], cost: '—', time: '—', next: 'Enviar la lista de equipos al técnico.', fictional: fic })
  else {
    const st: Status = a.extraction === null ? 'a_investigar' : 'condicionado'
    R.push({ id: 'TEC-HUMOS', dimension: 'tecnica', title: 'Salida de humos', status: st,
      text: (a.extraction === null ? 'No sabemos si el local tiene salida de humos a cubierta. ' : a.extraction === 'si' ? 'Indicas que hay salida de humos: hay que verificar estado, recorrido y que cumpla la normativa. ' : 'Indicas que no hay salida de humos: habría que instalarla, lo que depende de la comunidad de propietarios, del recorrido hasta cubierta y de patrimonio. ')
        + `Con cocina ${cooking} es imprescindible evaluarlo. Una campana extractora no resuelve por sí sola la licencia.`,
      evidence: [], reg: p.id === 'cc621' ? 'reg-3221-v1' : null, adaptations: ['Conducto por patio interior hasta cubierta', 'Equipos sin humos (si el concepto lo permite)'], dependencies: ['Permiso de la comunidad de propietarios', 'Restricciones de patrimonio en fachada'], cost: 'Desconocido: depende del recorrido', time: 'Desconocido', next: 'Visita técnica para ver patio, cubierta y conductos existentes.', fictional: fic })
  }
  R.push({ id: 'TEC-ACCES', dimension: 'tecnica', title: 'Accesibilidad', status: a.step === null ? 'a_investigar' : a.step === 'si' ? 'condicionado' : 'sin_bloqueo',
    text: a.step === null ? 'No sabemos si hay escalón en la entrada. Un local de pública concurrencia debe ser accesible.' : a.step === 'si' ? 'Hay escalón: habría que resolver el acceso (rampa u obra), si la acera y la fachada lo permiten.' : 'Declaras acceso sin escalón. Falta verificar anchos de paso y recorrido interior.',
    evidence: [], reg: null, adaptations: ['Rampa interior', 'Rebaje del umbral'], dependencies: ['Patrimonio si afecta a fachada'], cost: '—', time: '—', next: 'Comprobar en la visita el desnivel de la entrada.', fictional: fic })
  R.push({ id: 'TEC-ASEOS', dimension: 'tecnica', title: 'Aseos', status: a.toilets === null ? 'a_investigar' : a.toilets === 'uno_adaptado' || a.toilets === 'dos_o_mas' ? 'sin_bloqueo' : 'condicionado',
    text: a.toilets === null ? 'No sabemos cuántos aseos hay ni si alguno es adaptado. El número exigible depende del aforo.' : a.toilets === 'ninguno' ? 'Sin aseos: habría que construir al menos uno, probablemente adaptado.' : a.toilets === 'uno' ? 'Un aseo no adaptado: verificar si debe adaptarse según aforo y normativa.' : 'Declaras aseos suficientes. Verificar dimensiones de adaptado.',
    evidence: [], reg: null, adaptations: ['Reformar aseo existente a adaptado'], dependencies: ['Aforo', 'Saneamiento'], cost: '—', time: '—', next: 'Ver aseos en la visita y medirlos.', fictional: fic })
  R.push({ id: 'TEC-AFORO', dimension: 'tecnica', title: 'Aforo', status: a.capacity === null ? 'a_investigar' : 'condicionado',
    text: a.capacity === null ? 'No has indicado cuántas personas quieres acoger. El aforo lo calcula el técnico según superficie útil y evacuación.' : `Quieres ${a.capacity} personas${u.surface_m2 ? ` en unos ${u.surface_m2} m² catastrales` : ''}. El técnico debe confirmar que es viable con la evacuación y los aseos.`,
    evidence: [], reg: null, adaptations: [], dependencies: ['Superficie útil', 'Salidas'], cost: '—', time: '—', next: 'Incluir el aforo deseado en la revisión técnica.', fictional: fic })
  R.push({ id: 'TEC-INSTAL', dimension: 'tecnica', title: 'Instalaciones eléctricas y de gas', status: a.power_kw === null ? 'a_investigar' : 'condicionado',
    text: a.power_kw === null ? `No sabemos la potencia contratada.${c !== 'cafe_sin_cocina' ? ' Con cocina, la potencia y el posible gas son críticos.' : ' Cafetera y hornos suman bastante potencia.'}` : `Potencia indicada: ${a.power_kw} kW. Un instalador debe confirmar si cubre el equipamiento previsto.`,
    evidence: [], reg: null, adaptations: ['Ampliar potencia'], dependencies: ['Distribuidora eléctrica'], cost: '—', time: 'Semanas (estimación)', next: 'Pedir boletín eléctrico y última factura.', fictional: fic })
  const reg = R.filter(r => r.dimension === 'regulatoria'), tec = R.filter(r => r.dimension === 'tecnica')
  return { location_id: p.id, unit_id: u.id, concept_id: c, as_of: String(input.as_of ?? today()), fictional: fic, regulatory: worst(reg.map(r => r.status)), technical: worst(tec.map(r => r.status)), rules: R }
}
export type Feasibility = ReturnType<typeof check_activity_feasibility>

/* ---------- 6. estimate_business_viability ---------- */
export function rentFor(pr: Project, unitId: string): { rent: number; example: boolean } {
  const v = pr.rents[unitId]
  if (typeof v === 'number') return { rent: v, example: false }
  const u = unitById(unitId)
  if (u?.rent_asked != null) return { rent: u.rent_asked, example: false }
  return { rent: EXAMPLE_RENT, example: true }
}
export function estimate_business_viability(input: { concept_id?: unknown; rent?: unknown; budget?: unknown; params?: Partial<FinHyp> }, base: FinHyp) {
  const c = needConcept(input.concept_id)
  const h = { ...base, ...(input.params ?? {}) }
  const budget = input.budget === null || input.budget === undefined ? null : Number(input.budget)
  if (budget !== null && (!Number.isFinite(budget) || budget < 0)) throw new ToolError('invalid_budget', 'Presupuesto no válido.')
  return { concept_id: c, ...simulate(h, Number(input.rent), budget) }
}

/* ---------- dossier: composition of the six tools ---------- */
export type DimKey = 'regulatoria' | 'tecnica' | 'comercial' | 'financiera'
export const DIM_LABEL: Record<DimKey, string> = { regulatoria: 'Regulatoria', tecnica: 'Técnica', comercial: 'Comercial', financiera: 'Financiera' }
export function dossier(pr: Project, loc = pr.loc, concept = pr.concept) {
  if (!loc || !concept) return null
  const parcel = getParcel(loc.parcel_id), unit = getUnit(parcel.id, loc.unit_id)
  const hist = get_location_history({ location_id: parcel.id, unit_id: unit.id })
  const regs = get_regulations({ location_id: parcel.id, concept_id: concept }, pr.regMonitor)
  const feas = check_activity_feasibility({ location_id: parcel.id, unit_id: unit.id, concept_id: concept, answers: pr.answers }, pr.regMonitor)
  const market = analyze_catchment_area({ location_id: parcel.id, concept_id: concept, year: MARKET_YEAR, radius_m: 200 })
  const rent = rentFor(pr, unit.id)
  const fin = estimate_business_viability({ concept_id: concept, rent: rent.rent, budget: pr.budget }, pr.fin[concept])
  const finStatus: Status = !fin.ok ? 'a_investigar' : (fin.scenarios[1].operating_result < 0 || fin.budget.within === false) ? 'condicionado' : rent.example ? 'a_investigar' : 'sin_bloqueo'
  const finText = !fin.ok ? 'Hay hipótesis no válidas: corrígelas para calcular.'
    : [fin.scenarios[1].operating_result < 0 ? `En el escenario base no se cubren los costes fijos (faltan ${fmtN(Math.abs(fin.scenarios[1].operating_result))} € al mes).` : `En el escenario base el resultado operativo simplificado es de ${fmtN(fin.scenarios[1].operating_result)} € al mes.`,
      fin.budget.within === false ? `La inversión estimada supera tu presupuesto en ${fmtN(Math.abs(fin.budget.gap!))} €.` : fin.budget.within === null ? 'Sin presupuesto indicado.' : 'La inversión estimada cabe en tu presupuesto.',
      rent.example ? `Alquiler de ejemplo (${fmtN(rent.rent)} €/mes): introduce el real.` : ''].filter(Boolean).join(' ')
  const comText = market.fictional ? 'Entorno ficticio: sirve para probar la comparación, no para decidir.' : `${market.direct_competitors} competidores directos y ${market.complementary} complementarios observados a ≤200 m en el censo ${MARKET_YEAR}. Sin datos de demanda: son hipótesis a validar en la calle.`
  const dims: Record<DimKey, { status: Status; text: string }> = {
    regulatoria: { status: feas.regulatory, text: feas.rules.filter(r => r.dimension === 'regulatoria' && r.status !== 'sin_bloqueo').map(r => r.title).join(' · ') || 'Sin bloqueo identificado en las fuentes consultadas.' },
    tecnica: { status: feas.technical, text: feas.rules.filter(r => r.dimension === 'tecnica' && r.status === 'a_investigar').length + ' preguntas técnicas abiertas' },
    comercial: { status: 'a_investigar', text: comText },
    financiera: { status: finStatus, text: finText },
  }
  const open = feas.rules.filter(r => r.status === 'a_investigar' || r.status === 'bloqueo')
  const critical = feas.rules.filter(r => r.status === 'bloqueo' || ['REG-B1806', 'REG-NORMAS', 'REG-LICENCIA', 'REG-USO', 'TEC-HUMOS'].includes(r.id) && r.status !== 'sin_bloqueo')
  const known: { text: string; ev: Evidence | undefined }[] = [
    ...parcel.evidence.map(id => EVIDENCE.find(e => e.id === id)).map(e => ({ text: e!.claim, ev: e })),
    ...(unit.evidence.length ? unit.evidence.map(id => ({ text: EVIDENCE.find(e => e.id === id)!.claim, ev: EVIDENCE.find(e => e.id === id) })) : []),
    ...hist.observations.slice(-1).map(o => ({ text: `${o.year}: ${o.text}`, ev: EVIDENCE.find(e => e.id === o.evidence) })),
  ]
  const blocked = feas.rules.find(r => r.status === 'bloqueo')
  const next = blocked ? { title: 'Replantear el concepto o el local', text: blocked.next }
    : parcel.id === 'cc621' ? { title: 'Pide tres documentos al propietario', text: 'Licencia o comunicación con la que operó el restaurante, nota simple y plano del local. Con eso se resuelven tres de las preguntas críticas.' }
      : !parcel.fictional ? { title: 'Completa lo que el censo no dice', text: `Consulta la situación urbanística de la parcela${parcel.cadastral_ref ? ` (ref. ${parcel.cadastral_ref})` : ''} y pide al propietario licencia, nota simple y plano. Con eso sabremos si hay plan de usos, la superficie y qué licencia hay.` }
      : { title: 'Consulta previa (ficticio)', text: open[0]?.next ?? 'Revisar condiciones.' }
  return { parcel, unit, concept: CONCEPTS[concept], hist, regs, feas, market, fin, rent, dims, open, critical, known, next }
}
export type Dossier = NonNullable<ReturnType<typeof dossier>>

/* ---------- tool registry (assistant, AI and the documented API share it) ---------- */
export const TOOL_DOCS = [
  { name: 'resolve_address', description: 'Resuelve una dirección de Barcelona con el censo de locales de toda la ciudad. Devuelve ambiguous (varias calles), not_in_census (con números cercanos) u out_of_coverage.', input: '{ address: string }' },
  { name: 'get_location_history', description: 'Observaciones del censo de locales 2016–2024 para la parcela, con cobertura y advertencias.', input: '{ location_id, unit_id? }' },
  { name: 'get_regulations', description: 'Zonificación y normas asociadas, con versión y estado de estructuración.', input: '{ location_id, concept_id?, as_of? }' },
  { name: 'analyze_catchment_area', description: 'Oferta observada alrededor: competidores directos, complementarios, vacíos y rotación, para un año y radio.', input: '{ location_id, concept_id, year: 2016|2019|2022|2024, radius_m: 25–200 }' },
  { name: 'check_activity_feasibility', description: 'Motor de reglas determinista: estados regulatorio y técnico con cada regla, fuente y siguiente paso.', input: '{ location_id, unit_id, concept_id, answers?, as_of? }' },
  { name: 'estimate_business_viability', description: 'Simulador financiero: escenarios, punto de equilibrio e inversión frente a presupuesto.', input: '{ concept_id, rent, budget?, params? }' },
]

/* ---------- first insight: what the municipal census saw at this address (V3.3) ----------
   Years are listed one by one (never as a range: the census is a snapshot, not continuity).
   Granularity is explicit: a census door only when the unit is linked to exactly one door,
   otherwise the whole address. Nothing here says anything about licences or today. */
const FOOD_G = ['rest', 'bar', 'cafe', 'ocio', 'agg16']
const whatOf = (activity: string) => {
  const g = groupOf(activity)
  if (g === 'vacio') return /lloguer/i.test(activity) && !/venda/i.test(activity) ? 'local vacío en alquiler' : /venda/i.test(activity) && !/lloguer/i.test(activity) ? 'local vacío en venta' : 'local vacío'
  if (g === 'agg16') return 'restauración o bar (categoría agregada de 2016)'
  if (g === 'otro' || g === 'sin') return actLabel(activity)
  return GROUPS[g].label.toLowerCase()
}
const YEAR_PICK = (rows: { year: number; activity: string; name: string | null; door: string | null }[], y: number) => {
  const r = rows.filter(x => x.year === y)
  if (!r.length) return null
  const food = r.find(x => FOOD_G.includes(groupOf(x.activity)))
  const pick = food ?? r.find(x => groupOf(x.activity) === 'vacio') ?? r[0]
  const g = groupOf(pick.activity)
  return { what: whatOf(pick.activity), name: g === 'vacio' || g === 'sin' ? null : pick.name, door: pick.door, food: !!food, others: r.length - 1 }
}
const listYears = (ys: number[]) => ys.length <= 1 ? ys.join('') : ys.slice(0, -1).join(', ') + ' y ' + ys[ys.length - 1]
export function flash_insight(input: { location_id?: unknown; concept_id?: unknown; unit_id?: unknown }) {
  const p = getParcel(input.location_id)
  const concept = input.concept_id === undefined || input.concept_id === null ? null : needConcept(input.concept_id)
  const unit = input.unit_id ? getUnit(p.id, input.unit_id) : null
  const h = get_location_history({ location_id: p.id })
  const door = unit?.census_link?.door && !/\so\s/.test(unit.census_link.door) ? unit.census_link.door : null
  const atDoor = door ? h.census_rows.filter(r => r.door === door) : []
  const rows = atDoor.length ? atDoor : h.census_rows
  const granularity: 'puerta' | 'direccion' = atDoor.length ? 'puerta' : 'direccion'
  const where = granularity === 'puerta' ? `en la puerta ${door}` : 'en esta dirección'
  const years = YEARS.map(y => {
    if (p.fictional) { const t = HISTORY_NOTES[p.id]?.find(o => o.year === y)?.text.replace('FICTICIO · ', ''); return t ? { year: y, what: t.replace(/\.$/, '').toLowerCase(), name: null, door: null, food: /restaur|bar\b|cafeter/i.test(t), others: 0 } : null }
    const k = YEAR_PICK(rows, y); return k ? { year: y, ...k } : null
  }).filter((x): x is NonNullable<typeof x> => !!x)
  const foodYears = years.filter(y => y.food).map(y => y.year)
  const last = years[years.length - 1]
  let headline: string
  if (!years.length) headline = `El censo municipal no tiene observaciones ${where}.`
  else if (foodYears.length) headline = `El censo municipal registró hostelería ${where} en ${listYears(foodYears)}.` + (last && !last.food ? ` En ${last.year} anotó ${/^local vac/.test(last.what) ? 'un ' : ''}${last.what}.` : '')
  else headline = `El censo municipal no registró hostelería ${where} en ${listYears(years.map(y => y.year))}. En ${last.year} anotó ${/^local vac/.test(last.what) ? 'un ' : ''}${last.what}.`
  const detail = years.map(y => `${y.year}: ${y.what}${y.name ? ` «${y.name}»` : ''}${y.door && granularity === 'direccion' ? ` (${y.door})` : ''}${y.others ? ` y ${y.others} puerta${y.others > 1 ? 's' : ''} más` : ''}`)
  const m = analyze_catchment_area({ location_id: p.id, concept_id: concept ?? 'cafe_brunch', year: MARKET_YEAR, radius_m: 200 })
  const g = m.by_group
  const food = (g.rest ?? 0) + (g.bar ?? 0) + (g.cafe ?? 0) + (g.ocio ?? 0)
  const unknown = p.curated ? 'si hay licencia vigente, a qué inmueble corresponde cada puerta y qué dice el plan de usos para tu concepto' : p.fictional ? 'nada: es un caso inventado' : 'la superficie, el plan de usos y si hay licencia vigente'
  return {
    location_id: p.id, label: p.label, area: `${p.barrio}, ${p.distrito}`, fictional: p.fictional, concept_id: concept,
    granularity, door: granularity === 'puerta' ? door : null, doors_at_address: new Set(h.census_rows.map(r => r.door ?? '')).size,
    headline, years: detail, had_food: foodYears.length > 0, food_years: foodYears,
    history: detail.join(' · ') || 'Sin observaciones del censo en esta dirección.',
    caveat: p.fictional ? 'Historia inventada para la demo.' : `Observaciones puntuales del censo ${granularity === 'puerta' ? 'en esa puerta' : 'en la dirección, no en un local concreto'}. No indican licencia, continuidad entre años ni la situación de hoy.`,
    evidence: p.fictional ? ['ev-fic-hist'] : (HISTORY_NOTES[p.id] ?? []).filter(o => years.some(y => y.year === o.year)).map(o => o.evidence),
    around: concept && m.direct_competitors !== null ? `A 200 m (censo ${MARKET_YEAR}): ${m.direct_competitors} competidores directos para ${CONCEPTS[concept].short.toLowerCase()}, ${m.complementary ?? 0} comercios complementarios y ${m.vacant} locales vacíos de ${m.observed}.` : `A 200 m (censo ${MARKET_YEAR}): ${food} bares, restaurantes y cafeterías, ${g.alim ?? 0} comercios de alimentación y ${m.vacant} locales vacíos de ${m.observed}.`,
    unknown: `Aún no sabemos ${unknown}.`,
  }
}
