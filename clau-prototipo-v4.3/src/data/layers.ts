/* V4.3 · Map layers over the census, and the counts behind them. Counts are computed from the census records
   (the same copy the engine uses), never from what the map renders or clusters.
   A census point is an observation of that year: not a business open today, not a verified licence, not a listing. */
import { BARRIOS, type Year } from './barrios'
import { bcnReady, bcnUnits, streetTitle, type BcnUnit } from './bcn'
import { groupOfName, type Group } from './groups'

export type LayerId = 'rest' | 'cafe' | 'com' | 'vac'
export const LAYERS: { id: LayerId; label: string; groups: Group[]; color: string; note: string }[] = [
  { id: 'rest', label: 'Restauración y bares', groups: ['rest', 'bar', 'ocio', 'agg16'], color: '#FF5B2E', note: 'Restaurantes, bares y bares musicales. En 2016 el censo los agrupa en una sola categoría.' },
  { id: 'cafe', label: 'Degustación y panaderías', groups: ['cafe', 'pan'], color: '#B07A2C', note: 'El censo no tiene una categoría «cafetería»: la mayoría de cafeterías figuran como bares. Aquí: degustación, heladerías, chocolaterías, panaderías y pastelerías.' },
  { id: 'com', label: 'Comercio y servicios', groups: ['alim', 'moda', 'otro'], color: '#7E74D0', note: 'Alimentación, moda y el resto de comercios y servicios en planta baja.' },
  { id: 'vac', label: 'Locales vacíos', groups: ['vacio'], color: '#0E0E0E', note: 'Locales sin actividad observada en ese año del censo. No es un local disponible hoy.' },
]
export const layerById = (id: string) => LAYERS.find(l => l.id === id) ?? null
export const isLayer = (v: unknown): v is LayerId => LAYERS.some(l => l.id === v)
export const MAP_YEARS: Year[] = [2016, 2019, 2022, 2024]

const gCache = new Map<string, Group>()
const g = (a: string) => { let x = gCache.get(a); if (!x) gCache.set(a, x = groupOfName(a)); return x }
export const layerOfAct = (a: string | undefined): LayerId | null => { if (a === undefined) return null; const gr = g(a); return LAYERS.find(l => l.groups.includes(gr))?.id ?? null }

const strip = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const canonKey = (s: string) => strip(s).replace(/\s*-\s*|\s{2,}/g, ' ').replace(/\s+/g, ' ').trim()
/** Census barrio label → slug, the same rule as tools/build-barrios.mts. */
export const slugOfCensus = (s: string) => canonKey(s.replace(/\s{2,}/g, ' - ')).replace(/^(el|la|les|els|l')\s*/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** Points of one layer and year, optionally inside one barrio (by the census barrio label, as the engine counts). */
export function layerPoints(layer: LayerId | null, year: Year, slug: string | null = null): BcnUnit[] {
  if (!bcnReady()) return []
  return bcnUnits().filter(u => u.obs[year] !== undefined && (layer === null || layerOfAct(u.obs[year]) === layer) && (!slug || slugOfCensus(u.barri) === slug))
}
/** Counts per layer for a barrio (or the city) and a year. `sin` (sin información) is counted apart, never as zero activity. */
export function layerCounts(year: Year, slug: string | null = null): Record<LayerId | 'sin' | 'total', number> {
  const out: Record<LayerId | 'sin' | 'total', number> = { rest: 0, cafe: 0, com: 0, vac: 0, sin: 0, total: 0 }
  if (!bcnReady()) return out
  for (const u of bcnUnits()) {
    const a = u.obs[year]; if (a === undefined) continue
    if (slug && slugOfCensus(u.barri) !== slug) continue
    out.total++
    const l = layerOfAct(a); if (l) out[l]++; else out.sin++
  }
  return out
}
/** Same counts taken from the published barrio aggregates (barrios.json): used by the tests to prove both agree. */
export function layerCountsFromAggregates(year: Year, slug: string) {
  const b = BARRIOS.find(x => x.slug === slug); if (!b) return null
  const a = b.years[year]; const out: Record<LayerId | 'sin' | 'total', number> = { rest: 0, cafe: 0, com: 0, vac: 0, sin: a.groups.sin ?? 0, total: a.total }
  for (const l of LAYERS) out[l.id] = l.groups.reduce((s, gr) => s + (a.groups[gr] ?? 0), 0)
  return out
}

export interface PointCard { i: number; address: string; door: string; act: string; layer: LayerId | null; name: string | null; barri: string; dist: string; years: { y: Year; act: string }[]; s: number; num: number; lat: number; lon: number }
export function pointCard(u: BcnUnit, year: Year): PointCard {
  const years = MAP_YEARS.filter(y => u.obs[y] !== undefined).map(y => ({ y, act: u.obs[y].replace(/\s+/g, ' ') }))
  const a = u.obs[year]
  return { i: u.i, address: `${streetTitle(u.s)} ${u.fin > u.ini ? `${u.ini}-${u.fin}` : u.ini}`, door: u.door, act: a ? a.replace(/\s+/g, ' ') : '—', layer: layerOfAct(a), name: u.name && layerOfAct(a) !== 'vac' ? u.name : null, barri: u.barri, dist: u.dist, years, s: u.s, num: u.ini, lat: u.lat, lon: u.lon }
}

/** One pass over the census: counts per barrio (by census label) for a year. Cached per year. */
const allCache = new Map<number, Map<string, Record<LayerId | 'sin' | 'total', number>>>()
export function layerCountsAll(year: Year): Map<string, Record<LayerId | 'sin' | 'total', number>> {
  if (!bcnReady()) return new Map()
  let m = allCache.get(year); if (m) return m
  m = new Map(); const slugCache = new Map<string, string>()
  for (const u of bcnUnits()) {
    const a = u.obs[year]; if (a === undefined) continue
    let s = slugCache.get(u.barri); if (s === undefined) slugCache.set(u.barri, s = slugOfCensus(u.barri))
    let r = m.get(s); if (!r) m.set(s, r = { rest: 0, cafe: 0, com: 0, vac: 0, sin: 0, total: 0 })
    r.total++; const l = layerOfAct(a); if (l) r[l]++; else r.sin++
  }
  allCache.set(year, m); return m
}
