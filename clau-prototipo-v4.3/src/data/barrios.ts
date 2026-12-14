/* V4 · Neighbourhood profiles. Numbers come only from barrios.json, which tools/build-barrios.mts computes
   from the census copy shipped with the page. No demand, no ranking, no «best barrio». */
import RAW from './barrios.json'
import { CONCEPTS, type ConceptId } from './model'
import { GROUPS, type Group } from './groups'

export type Year = 2016 | 2019 | 2022 | 2024
export interface Agg { total: number; food: number; vacant: number; noinfo: number; groups: Partial<Record<Group, number>> }
export interface Barrio { slug: string; name: string; district: string; years: Record<Year, Agg> }
export const BARRIOS_SOURCE: string = RAW.source
export const BARRIOS_BUILT: string = RAW.built
export const BARRIOS: Barrio[] = RAW.barrios as unknown as Barrio[]
export const LAST: Year = 2024

/** Featured on the home: discovery destinations, not a ranking. Editorial line is limited to facts in the data. */
export const FEATURED: { slug: string; alias: string; title: string }[] = [
  { slug: 'vila-de-gracia', alias: 'Gràcia', title: 'Vila de Gràcia' },
  { slug: 'sant-antoni', alias: 'Sant Antoni', title: 'Sant Antoni' },
  { slug: 'clot', alias: 'el Clot', title: 'El Clot' },
  { slug: 'poblenou', alias: 'el Poblenou', title: 'El Poblenou' },
]
/** Study cases linked to a barrio (no listings: Clau does not publish premises for rent). */
export const CASES: Record<string, string[]> = { clot: ['cc621'] }

export const barrioBySlug = (s: string) => BARRIOS.find(b => b.slug === s) ?? null
export const DISTRICTS = [...new Set(BARRIOS.map(b => b.district))].sort((a, b) => a.localeCompare(b, 'es'))
export const barriosOf = (district: string) => BARRIOS.filter(b => b.district === district)

const strip = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, "'").replace(/\s*-\s*/g, ' ').replace(/\s+/g, ' ').trim()
const bare = (s: string) => strip(s).replace(/^(el|la|les|els|l')\s*/, '').replace(/^de(l)?\s+/, '')
/** Common names people type for a barrio. Only where the everyday name is unambiguous. */
const ALIAS: Record<string, string> = { gracia: 'vila-de-gracia', 'vila de gracia': 'vila-de-gracia', poblenou: 'poblenou', 'poble nou': 'poblenou', clot: 'clot', 'sant antoni': 'sant-antoni', gotic: 'barri-gotic', 'barri gotic': 'barri-gotic', born: 'sant-pere-santa-caterina-i-la-ribera', 'el born': 'sant-pere-santa-caterina-i-la-ribera', 'poble sec': 'poble-sec', 'sagrada familia': 'sagrada-familia', raval: 'raval', barceloneta: 'barceloneta' }

export interface PlaceHit { kind: 'barrio' | 'district'; slug?: string; name: string; district: string; exact: boolean }
/** Barrios and districts that match what was typed. Exact (or alias) first; partial matches only from 3 letters. */
export function findPlaces(q: string): PlaceHit[] {
  const k = strip(q), b = bare(q)
  if (!k) return []
  const out: PlaceHit[] = []
  const alias = ALIAS[k] ?? ALIAS[b]
  for (const x of BARRIOS) {
    const exact = strip(x.name) === k || bare(x.name) === b || x.slug === alias
    const partial = !exact && b.length >= 3 && (bare(x.name).startsWith(b) || bare(x.name).includes(' ' + b))
    if (exact || partial) out.push({ kind: 'barrio', slug: x.slug, name: x.name, district: x.district, exact })
  }
  for (const d of DISTRICTS) {
    const exact = strip(d) === k
    const partial = !exact && b.length >= 3 && strip(d).startsWith(b)
    if (exact || partial) out.push({ kind: 'district', name: d, district: d, exact })
  }
  return out.sort((x, y) => Number(y.exact) - Number(x.exact) || (x.kind === 'barrio' ? -1 : 1)).slice(0, 6)
}

export const pct = (n: number, d: number) => d > 0 ? Math.round(n / d * 100) : null
export const fmt = (n: number) => n.toLocaleString('es-ES')

/** One factual sentence, generated from the numbers. */
export function synthesis(b: Barrio, y: Year = LAST): string {
  const a = b.years[y]
  const food = pct(a.food, a.total), vac = pct(a.vacant, a.total)
  return `En ${y} el censo municipal anotó ${fmt(a.total)} locales en planta baja en ${b.name}: ${fmt(a.food)} de restauración y bares (${food} %) y ${fmt(a.vacant)} vacíos (${vac} %).`
}

/** Observed supply for a concept (its competitor groups) in one year. 2016 is not comparable (aggregated taxonomy). */
export function conceptSupply(b: Barrio, c: ConceptId, y: Year = LAST): { n: number | null; groups: string } {
  const gs = CONCEPTS[c].competitor_groups as Group[]
  const groups = gs.map(g => GROUPS[g].label.toLowerCase()).join(', ')
  if (y === 2016) return { n: null, groups }
  return { n: gs.reduce((s, g) => s + (b.years[y].groups[g] ?? 0), 0), groups }
}

/** Composition for one year, largest first, without «sin información». */
export function composition(b: Barrio, y: Year = LAST): { g: Group; label: string; n: number; pct: number | null }[] {
  const a = b.years[y]
  return (Object.entries(a.groups) as [Group, number][]).filter(([g]) => g !== 'sin').map(([g, n]) => ({ g, label: GROUPS[g].label, n, pct: pct(n, a.total) })).sort((x, z) => z.n - x.n)
}

/** Planning conditions we can state from data already in Clau; everything else is a generic check. */
export function conditions(b: Barrio): string[] {
  const out = ['Barcelona tiene planes de usos por distrito que pueden limitar nuevas licencias de restauración. Se comprueba por dirección: «Situación urbanística» del Ajuntament o un técnico.']
  if (b.slug === 'clot') out.unshift('La parcela de Consell de Cent 621 tiene asociada la norma B1806 (Plan de usos de Sant Martí), según su informe urbanístico. Otras parcelas del barrio pueden tenerla: compruébalo en cada dirección.')
  out.push('Que haya habido restauración en un local no confirma que su licencia siga vigente ni que sirva para tu actividad.')
  return out
}

/** Barrio of a parcel, from the census barrio name (null for fictional parcels). */
export const barrioByName = (name: string | null | undefined) => {
  if (!name) return null
  const k = strip(name)
  return BARRIOS.find(b => strip(b.name) === k) ?? null
}
