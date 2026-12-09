/* Builds census-only parcels («bcn:<street>:<number>») from the city-wide census, on demand.
   They carry only what the census says: doors, activities by year, census cadastral ref, barrio.
   Catastro surfaces and the urban-planning report are NOT incorporated for them, and the UI says so. */
import { CONSULTED, EVIDENCE, HISTORY_NOTES, PARCELS, SRC_CENS, UNITS, setParcelHook, type CommercialUnit, type Evidence, type Parcel } from './model'
import { bcnReady, findStreets, streetTitle, unitsAt, type BcnUnit } from './bcn'
import { groupOfName, GROUPS } from './groups'
import { YEARS } from './census'

const CENS_URL = 'https://opendata-ajuntament.barcelona.cat/data/es/dataset/cens-locals-planta-baixa-act-economica'
const LOCATOR: Record<number, string> = { 2016: 'Recurso e6e7610c…', 2019: 'Recurso d5225049…', 2022: 'Recurso 99764d55…', 2024: 'Recurso 38babeec…' }
export const bcnId = (s: number, num: number) => `bcn:${s}:${num}`
const mode = <T,>(xs: T[]): T | null => { const m = new Map<T, number>(); xs.forEach(x => m.set(x, (m.get(x) ?? 0) + 1)); return [...m.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null }
const act = (a: string) => a.replace(/\s+/g, ' ')
const describe = (u: BcnUnit, y: number) => { const a = u.obs[y]; if (a === undefined) return null; const g = groupOfName(a); return `${u.door || 'sin puerta'}: ${u.name && g !== 'vacio' ? `${u.name} · ` : ''}${act(a)}` }

/** Last observed activity of a door, for unit labels. */
function lastSeen(u: BcnUnit): { year: number; label: string } | null {
  const y = [...YEARS].reverse().find(y => u.obs[y] !== undefined)
  if (!y) return null
  const g = groupOfName(u.obs[y])
  return { year: y, label: g === 'otro' || g === 'sin' ? act(u.obs[y]) : GROUPS[g].label }
}

export function registerBcn(id: string): boolean {
  if (PARCELS.some(p => p.id === id)) return true
  const m = /^bcn:(\d+):(\d+)$/.exec(id)
  if (!m || !bcnReady()) return false
  const s = Number(m[1]), num = Number(m[2])
  const rows = unitsAt(s, num)
  if (!rows.length) return false
  const street = streetTitle(s)
  const label = `${street} ${num}`
  const ref = mode(rows.map(r => r.ref).filter((r): r is string => !!r))
  const barri = mode(rows.map(r => r.barri)) ?? '—', dist = mode(rows.map(r => r.dist)) ?? '—'
  const lat = rows.reduce((a, r) => a + r.lat, 0) / rows.length, lon = rows.reduce((a, r) => a + r.lon, 0) / rows.length
  const doors = rows.filter(r => r.door)
  const ev: Evidence[] = []
  const evId = (k: string) => `ev-${id}-${k}`
  for (const y of YEARS) {
    const seen = rows.map(r => describe(r, y)).filter(Boolean) as string[]
    ev.push({ id: evId('cens-' + y), claim: `${y}: ${seen.length ? seen.join('. ') : 'sin observación en esta dirección'}.${y === 2016 ? ' La taxonomía de 2016 es distinta y no da puerta.' : ''}`,
      source: `${SRC_CENS} · ${y}`, source_url: CENS_URL, locator: LOCATOR[y], observed: CONSULTED, valid_until: null, verification: 'observado', version: `cens-${y}`, granularity: 'puerta_censo', fictional: false })
  }
  ev.push({ id: evId('cens'), claim: `${label}: ${doors.length ? `${doors.length} puerta${doors.length > 1 ? 's' : ''} en planta baja en el censo (${doors.map(d => d.door).join(', ')})` : 'solo observaciones de 2016, sin puerta'}. ${ref ? `Referencia catastral según el censo: ${ref}.` : 'Sin referencia catastral en el censo.'} ${barri}, ${dist}.`,
    source: SRC_CENS, source_url: CENS_URL, locator: null, observed: CONSULTED, valid_until: null, verification: 'observado', version: 'cens-2016-2024', granularity: 'parcela', fictional: false })
  ev.push({ id: evId('urb'), claim: 'Clau aún no ha incorporado el Catastro ni el informe urbanístico de esta parcela: no conocemos superficies, uso catastral, zona ni planes de usos.',
    source: 'Cobertura de datos de Clau', source_url: 'https://ajuntament.barcelona.cat/informacionurbanistica/', locator: ref ? `Ref. ${ref}` : null, observed: CONSULTED, valid_until: null, verification: 'pendiente', version: 'demo-2026-12-08', granularity: 'parcela', fictional: false })
  EVIDENCE.push(...ev)

  const parcel: Parcel = { id, label, address: `${label}, Barcelona`, barrio: barri, distrito: dist, cadastral_ref: ref, built: null, inmuebles: null, zoning: null,
    coords: [lat, lon], fictional: false, evidence: [evId('cens'), evId('urb')], census: { s, num }, curated: false }
  PARCELS.push(parcel)
  const units: CommercialUnit[] = doors.sort((a, b) => a.door.localeCompare(b.door, 'es', { numeric: true })).map(r => {
    const last = lastSeen(r)
    return { id: `${id}|${r.door}`, parcel_id: id, label: `${r.door}${last ? ` · ${last.label} (${last.year})` : ''}`, access: label + (r.fin > r.ini ? ` (${r.ini}-${r.fin})` : ''),
      cadastral_use: null, surface_m2: null,
      census_link: { door: r.door, confidence: 'confirmado', note: 'La unidad es la puerta del censo. No sabemos a qué inmueble catastral corresponde ni su superficie.' },
      rent_asked: null, fictional: false, evidence: YEARS.filter(y => r.obs[y] !== undefined).map(y => evId('cens-' + y)) }
  })
  units.push({ id: `${id}|unk`, parcel_id: id, label: 'Puerta sin identificar', access: label, cadastral_use: null, surface_m2: null, census_link: null, rent_asked: null, fictional: false, evidence: [] })
  UNITS.push(...units)
  HISTORY_NOTES[id] = YEARS.map(y => {
    const seen = rows.map(r => describe(r, y)).filter(Boolean) as string[]
    return { year: y, text: seen.length ? seen.join('. ') + '.' : 'Sin observación en esta dirección.', coverage: y === 2016 ? 'Taxonomía distinta y sin puerta' : 'Censo municipal de toda la ciudad', evidence: evId('cens-' + y) }
  })
  return true
}
setParcelHook(id => { registerBcn(id) })

/** After the census loads, link the curated Consell de Cent 621 to its census street. */
export function linkCurated() {
  const cc = PARCELS.find(p => p.id === 'cc621')
  if (cc && !cc.census) { const s = findStreets('Consell de Cent')[0]; if (s !== undefined) cc.census = { s, num: 621 } }
}
