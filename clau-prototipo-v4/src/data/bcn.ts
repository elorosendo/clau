/* Barcelona-wide «Cens de locals en planta baixa» (2016, 2019, 2022, 2024), Open Data BCN, CC BY 4.0.
   Built by tools/build-bcn.mts, shipped gzipped + base64 inside the page, unpacked once at start. */
import B64 from './bcn.b64?raw'
import { key, parts, title } from './street'

export interface BcnUnit { i: number; s: number; ini: number; fin: number; door: string; lat: number; lon: number; ref: string | null; barri: string; dist: string; obs: Record<number, string>; name: string | null }
interface Raw { v: number; built: string; base: [number, number]; counts: Record<string, number>; streets: string[]; keys: string[]; acts: string[]; barris: string[]; refs: string[]; units: [number, number, number, string, number, number, number, number, string, string][] }
interface DB { built: string; counts: Record<string, number>; streets: string[]; keys: string[]; units: BcnUnit[]; byStreet: Map<number, BcnUnit[]>; grid: Map<string, BcnUnit[]>; byKey: Map<string, number> }
let D: DB | null = null
let loading: Promise<void> | null = null

const CELL = 500 // 1/500 degree ≈ 220 m (lat) × 167 m (lon)
const cell = (lat: number, lon: number) => `${Math.floor(lat * CELL)}:${Math.floor(lon * CELL)}`

async function gunzip(b64: string): Promise<string> {
  const bin = Uint8Array.from(atob(b64.trim()), c => c.charCodeAt(0))
  const ds = new DecompressionStream('gzip')
  const stream = new Blob([bin]).stream().pipeThrough(ds)
  return await new Response(stream).text()
}

export function loadBcn(): Promise<void> {
  if (D) return Promise.resolve()
  if (loading) return loading
  loading = (async () => {
    const R = JSON.parse(await gunzip(B64)) as Raw
    const [bl, bo] = R.base
    const units: BcnUnit[] = R.units.map((u, i) => {
      const obs: Record<number, string> = {}
      if (u[8]) for (const p of u[8].split(',')) { const [y, a] = p.split(':'); obs[2000 + Number(y)] = R.acts[Number(a)] }
      const [barri, dist] = (R.barris[u[7]] ?? '|').split('|')
      return { i, s: u[0], ini: u[1], fin: u[2], door: u[3], lat: bl + u[4] / 1e5, lon: bo + u[5] / 1e5, ref: u[6] >= 0 ? R.refs[u[6]] : null, barri, dist, obs, name: u[9] || null }
    })
    const byStreet = new Map<number, BcnUnit[]>(), grid = new Map<string, BcnUnit[]>()
    for (const u of units) {
      let a = byStreet.get(u.s); if (!a) byStreet.set(u.s, a = []); a.push(u)
      const c = cell(u.lat, u.lon); let g = grid.get(c); if (!g) grid.set(c, g = []); g.push(u)
    }
    const keys = R.keys ?? R.streets.map(key)
    D = { built: R.built, counts: R.counts ?? {}, streets: R.streets, keys, units, byStreet, grid, byKey: new Map(keys.map((k, i) => [k, i])) }
  })()
  return loading
}
export const bcnReady = () => D !== null
const db = () => { if (!D) throw new Error('Censo no cargado'); return D }
export const bcnInfo = () => { const d = db(); return { built: d.built, counts: d.counts, units: d.units.length, streets: d.streets.length } }
export const streetTitle = (s: number) => title(db().streets[s])

/** Streets matching what the person typed. Exact key first, then same name with another type, then contains. */
export function findStreets(q: string): number[] {
  const d = db()
  const k = key(q)
  if (!k) return []
  const exact = d.byKey.get(k)
  if (exact !== undefined) return [exact]
  const { type, base } = parts(q)
  if (!base) return type ? d.keys.map((x, i) => [x, i] as const).filter(([x]) => x.startsWith(type + ' ')).map(([, i]) => i).slice(0, 8) : []
  const sameBase = d.keys.map((x, i) => [x, i] as const).filter(([x]) => x === base || x.endsWith(' ' + base) && x.split(' ').length === base.split(' ').length + 1).map(([, i]) => i)
  if (sameBase.length) return sameBase
  const words = base.split(' ')
  return d.keys.map((x, i) => [x, i] as const).filter(([x]) => words.every(w => (' ' + x + ' ').includes(' ' + w + ' ') || (w.length >= 4 && x.includes(w)))).map(([, i]) => i).slice(0, 8)
}

const hits = (u: BcnUnit, n: number) => u.ini === n || (u.fin > u.ini && n >= u.ini && n <= u.fin && (n - u.ini) % 2 === 0)
export function unitsAt(s: number, n: number): BcnUnit[] { return (db().byStreet.get(s) ?? []).filter(u => hits(u, n)) }
export function nearbyNumbers(s: number, n: number, k = 4): number[] {
  const nums = [...new Set((db().byStreet.get(s) ?? []).map(u => u.ini))]
  return nums.sort((a, b) => Math.abs(a - n) - Math.abs(b - n) || (a % 2 === n % 2 ? -1 : 1)).slice(0, k).sort((a, b) => a - b)
}

/** Units within r metres of a point, with local metric offsets (x east, y north). */
export function near(lat: number, lon: number, r = 200): (BcnUnit & { x: number; y: number; d: number })[] {
  const d = db(), out: (BcnUnit & { x: number; y: number; d: number })[] = []
  const cl = Math.floor(lat * CELL), co = Math.floor(lon * CELL)
  const kx = 111320 * Math.cos(lat * Math.PI / 180), ky = 110574
  for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (const u of d.grid.get(`${cl + a}:${co + b}`) ?? []) {
    const x = (u.lon - lon) * kx, y = (u.lat - lat) * ky, dd = Math.hypot(x, y)
    if (dd <= r) out.push({ ...u, x, y, d: dd })
  }
  return out
}
