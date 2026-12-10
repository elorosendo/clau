/* Census points around a location, normalised. Real (Open Data BCN, whole city) for every non-fictional parcel;
   generated and labelled for the fictional fic01. Activities are carried by NAME, grouped with groups.ts. */
import { near, streetTitle } from './bcn'
import { GROUPS, groupOfName, type Group } from './groups'
import type { Parcel } from './model'
export { GROUPS, type Group }

export interface Point { id: string; street: string; num: string; door: string; s: number; ini: number; fin: number; x: number; y: number; d: number; obs: Record<number, string>; name: string | null; lat?: number; lon?: number }
export const YEARS = [2016, 2019, 2022, 2024] as const
export type Year = typeof YEARS[number]
/** Year used for summaries: the most recent census (revised on the street in 2023–2024, whole city). */
export const MARKET_YEAR = 2024

const gCache = new Map<string, Group>()
export const groupOf = (act: string | undefined): Group => {
  if (act === undefined) return 'sin'
  let g = gCache.get(act); if (!g) gCache.set(act, g = groupOfName(act)); return g
}
export const actLabel = (a: string | undefined) => a === undefined ? '—' : a.replace(/\s+/g, ' ')

/* deterministic fictional neighbourhood for fic01 */
function fake(): Point[] {
  let s = 7
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647 }
  const pool = ['Restaurants', 'Restaurants', 'Bars / CIBERCAFÈ', 'Bars / CIBERCAFÈ', 'Bars / CIBERCAFÈ', 'Xocolateries / Geladeries / Degustació', 'Pa, pastisseria i làctics', 'Autoservei / Supermercat', 'Fruites i verdures', 'Vestir', 'Locals buits en venda i lloguer', 'Locals buits en lloguer', 'Sense informació', 'Serveis a les empreses i oficines', 'Perruqueries', 'Sanitat i assistència', "Centres d'estètica", 'Farmàcies', 'Material equipament llar', 'Llibres, diaris i revistes']
  const out: Point[] = []
  for (let i = 0; i < 130; i++) {
    const a = rnd() * Math.PI * 2, d = 12 + Math.sqrt(rnd()) * 186
    const base = pool[Math.floor(rnd() * pool.length)]
    const g = groupOfName(base)
    const obs: Record<number, string> = { 2016: g === 'rest' || g === 'bar' ? 'Serveis de menjar i begudes' : base, 2019: base, 2022: rnd() < 0.15 ? 'Locals buits en venda i lloguer' : base }
    if (rnd() < 0.85) obs[2024] = obs[2022]
    out.push({ id: 'fic-' + i, street: 'Calle ficticia ' + (1 + (i % 6)), num: String(2 + i * 2), door: 'LOC 10', s: -1, ini: 2 + i * 2, fin: 0, x: Math.cos(a) * d, y: Math.sin(a) * d, d, obs, name: null })
  }
  return out
}
const cache = new Map<string, Point[]>()
export function pointsFor(p: Parcel): Point[] {
  let pts = cache.get(p.id)
  if (pts) return pts
  if (p.fictional) pts = fake()
  else if (!p.coords) pts = []
  else pts = near(p.coords[0], p.coords[1], 200).map(u => ({
    id: 'bcn-' + u.i, street: streetTitle(u.s), num: u.fin > u.ini ? `${u.ini}-${u.fin}` : String(u.ini), door: u.door, s: u.s, ini: u.ini, fin: u.fin,
    x: u.x, y: u.y, d: u.d, obs: u.obs, name: u.name, lat: u.lat, lon: u.lon,
  }))
  cache.set(p.id, pts)
  return pts
}
