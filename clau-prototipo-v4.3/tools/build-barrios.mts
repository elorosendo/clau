/* Builds src/data/barrios.json: observed aggregates per barrio and census year, computed from the same
   census copy the page ships (src/data/bcn.b64). Auditable: every number is a count of census records.
   Usage: node --experimental-strip-types tools/build-barrios.mts src/data/bcn.b64 src/data/barrios.json
   Rules:
   - one record = one ground-floor premises in that year's census (2016 has no doors and an aggregated taxonomy);
   - groups come from the activity NAME (src/data/groups.ts), the same rule as the market map;
   - years are separate snapshots: never add them up or read them as a continuous stock;
   - vacant = «Locals buits» in that year; it is an observation, not a list of premises available today. */
import fs from 'node:fs'
import zlib from 'node:zlib'
import { groupOfName, FOOD } from '../src/data/groups.ts'

const [src, out] = process.argv.slice(2)
const R = JSON.parse(zlib.gunzipSync(Buffer.from(fs.readFileSync(src, 'utf8').trim(), 'base64')).toString())
const YEARS = [2016, 2019, 2022, 2024]
const strip = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const canonKey = (s: string) => strip(s).replace(/\s*-\s*|\s{2,}/g, ' ').replace(/\s+/g, ' ').trim()
const slugOf = (s: string) => canonKey(s).replace(/^(el|la|les|els|l')\s*/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const pretty = (s: string) => s.replace(/\s{2,}/g, ' - ')

type Agg = { total: number; food: number; vacant: number; noinfo: number; groups: Record<string, number> }
const by = new Map<string, { name: string; dist: string; years: Record<number, Agg> }>()
const acts: string[] = R.acts
const actGroup = acts.map(a => groupOfName(a))
for (const u of R.units) {
  const [barri, dist] = (R.barris[u[7]] ?? '|').split('|')
  if (!barri) continue
  const k = canonKey(barri)
  let b = by.get(k)
  if (!b) by.set(k, b = { name: pretty(barri), dist, years: Object.fromEntries(YEARS.map(y => [y, { total: 0, food: 0, vacant: 0, noinfo: 0, groups: {} }])) as Record<number, Agg> })
  // prefer the lower-case article / « - » spelling for display
  if (/^[a-z]/.test(barri) && /^[A-Z]/.test(b.name)) b.name = pretty(barri)
  if (u[8]) for (const p of String(u[8]).split(',')) {
    const [yy, a] = p.split(':'); const y = 2000 + Number(yy); const g = actGroup[Number(a)]
    const A = b.years[y]; if (!A) continue
    A.total++; A.groups[g] = (A.groups[g] ?? 0) + 1
    if (g === 'vacio') A.vacant++
    else if (g === 'sin') A.noinfo++
    else if ((FOOD as string[]).includes(g)) A.food++
  }
}
const list = [...by.values()].map(b => ({ slug: slugOf(b.name), name: b.name, district: b.dist, years: b.years })).sort((a, b) => a.name.localeCompare(b.name, 'es'))
const dup = list.map(b => b.slug).filter((s, i, a) => a.indexOf(s) !== i)
if (dup.length) throw new Error('slugs duplicados: ' + dup.join(', '))
const outJson = { built: R.built, source: 'Cens de locals en planta baixa 2016, 2019, 2022 y 2024 · Open Data BCN (CC BY 4.0) · copia del ' + R.built, years: YEARS, barrios: list }
fs.writeFileSync(out, JSON.stringify(outJson))
console.log(list.length, 'barrios ·', (JSON.stringify(outJson).length / 1024).toFixed(0), 'KB')
for (const s of ['vila-de-gracia', 'sant-antoni', 'clot', 'poblenou']) { const b = list.find(x => x.slug === s); console.log(s, b ? JSON.stringify(b.years[2024]) : 'NO') }
