/* V4 · Universal search. Classifies what the person typed, locally and deterministically:
   a link, a barrio or district, an address, or an intention («quiero abrir una cafetería en el Clot»).
   Ambiguity returns a short list; nothing is chosen silently. An activity Clau does not analyse keeps its
   own name and is never mapped to hospitality. */
import { barriosOf, findPlaces, type PlaceHit } from '../data/barrios'
import { bcnReady, findStreets, streetTitle } from '../data/bcn'
import { CONCEPTS, type ConceptId } from '../data/model'
import { checkUrl, looksLikeUrl, type UrlCheck } from './listing'

export type SearchResult =
  | { kind: 'empty'; message: string }
  | { kind: 'url'; check: UrlCheck; raw: string }
  | { kind: 'barrio'; hit: PlaceHit; concept: ConceptId | null }
  | { kind: 'places'; options: PlaceHit[]; message: string; concept: ConceptId | null }
  | { kind: 'concept'; concept: ConceptId; zone: PlaceHit | null }
  | { kind: 'unsupported'; activity: string; nearest: ConceptId | null; zone: PlaceHit | null }
  | { kind: 'address'; text: string }

const strip = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim()

/** Activities Clau evaluates today, and the words that name them unambiguously. */
const SUPPORTED: [ConceptId, RegExp][] = [
  ['cafe_brunch', /\bbrunch\b|\bcafe (y|con) brunch\b|\bdesayunos?\b/],
  ['restaurante', /\brestaurantes?\b|\brestaurant\b|\bcocina caliente\b|\bmenu del dia\b/],
  ['cafe_sin_cocina', /\bcafeterias?\b|\bcafe (sin cocina|de especialidad|para llevar)\b|\bcoffee shop\b|^cafe$|\bun cafe\b/],
]
/** Activities people often type that Clau does NOT analyse yet, with the closest analysed concept (offered, never applied). */
const UNSUPPORTED: [RegExp, string, ConceptId | null][] = [
  [/\bbar(es)? de copas\b|\bpub\b|\bdiscoteca\b|\bbar musical\b/, 'bar de copas', null],
  [/\bbar(es)?\b|\bbar de tapas\b|\btaberna\b/, 'bar', 'cafe_sin_cocina'],
  [/\bpanaderias?\b|\bobrador\b|\bpasteleria\b|\bbakery\b/, 'panadería', 'cafe_brunch'],
  [/\bheladerias?\b|\bchocolateria\b/, 'heladería', 'cafe_sin_cocina'],
  [/\bpeluquerias?\b|\bbarberia\b|\bestetica\b/, 'peluquería', null],
  [/\btiendas?\b|\bcomercio\b|\bboutique\b/, 'tienda', null],
  [/\bgimnasios?\b|\bestudio de (yoga|pilates)\b|\byoga\b|\bpilates\b/, 'gimnasio o estudio', null],
  [/\bfarmacias?\b/, 'farmacia', null], [/\blibrerias?\b/, 'librería', null], [/\bfloristerias?\b/, 'floristería', null],
  [/\bacademias?\b|\bescuela\b/, 'academia', null], [/\bclinicas?\b|\bconsulta\b|\bfisioterapia\b/, 'clínica', null],
  [/\boficinas?\b|\bcoworking\b|\bdespacho\b/, 'oficina', null], [/\blavanderias?\b/, 'lavandería', null],
  [/\bsupermercados?\b|\bcolmado\b|\bfruteria\b/, 'alimentación', null], [/\btaller(es)?\b/, 'taller', null],
]
const INTENT = /^(quiero|quisiera|queremos|me gustaria|vamos a|voy a|busco|buscamos|pienso|pensamos|necesito)\s+(abrir|montar|poner|empezar|un local para|local para|emprender)?\s*/

function activity(head: string): { supported: ConceptId | null; unsupported: string | null; nearest: ConceptId | null } {
  const h = strip(head)
  // a named unsupported activity wins over a generic word («bar de tapas con cocina» is still a bar)
  for (const [re, label, nearest] of UNSUPPORTED) if (re.test(h)) {
    const sup = SUPPORTED.find(([, r]) => r.test(h))?.[0] ?? null
    if (sup && label !== 'bar' && label !== 'bar de copas') return { supported: sup, unsupported: null, nearest: null }
    return { supported: null, unsupported: label, nearest }
  }
  const sup = SUPPORTED.find(([, r]) => r.test(h))?.[0] ?? null
  return { supported: sup, unsupported: null, nearest: null }
}

export function classify(raw: string): SearchResult {
  const q = raw.trim()
  if (!q) return { kind: 'empty', message: 'Escribe un barrio, una dirección o pega un enlace.' }
  if (looksLikeUrl(q)) return { kind: 'url', check: checkUrl(q), raw: q }
  const s = strip(q)
  // a number and no intention: it is an address (also «Carrer de la Farmàcia 3»)
  if (/\d/.test(q) && !INTENT.test(s)) return { kind: 'address', text: q }
  // «… en <zona>»: the tail is a place only if it matches one
  let head = s, zone: PlaceHit | null = null, zoneOpts: PlaceHit[] = [], zoneAmb = false
  const m = s.match(/^(.*?)\s+(?:en|por|cerca de)\s+(.+)$/)
  if (m) {
    const pl = findPlaces(m[2])
    if (pl.length) {
      head = m[1]
      const amb = ambiguous(pl)
      zoneOpts = amb ?? pl; zoneAmb = !!amb; zone = !amb && pl[0].exact ? pl[0] : null
    }
  }
  const intent = INTENT.test(head)
  const act = activity(head.replace(INTENT, ''))
  if (act.supported) {
    if (zoneOpts.length && !zone) return { kind: 'places', options: zoneOpts, message: zoneAmb ? `«${zoneOpts[0].district}» es un distrito y también el nombre de un barrio. ¿Dónde quieres abrir ${CONCEPTS[act.supported].label.toLowerCase()}?` : `¿En qué zona quieres abrir ${CONCEPTS[act.supported].label.toLowerCase()}?`, concept: act.supported }
    return { kind: 'concept', concept: act.supported, zone }
  }
  if (act.unsupported) return { kind: 'unsupported', activity: act.unsupported, nearest: act.nearest, zone }
  if (intent) {
    const what = head.replace(INTENT, '').replace(/^(un|una|el|la|mi)\s+/, '').trim()
    return { kind: 'unsupported', activity: what || 'tu negocio', nearest: null, zone }
  }
  // places: exact barrio (or alias) wins; exact district alone lists its barrios
  const places = findPlaces(q)
  const amb = !/\d/.test(q) ? ambiguous(places) : null
  if (amb) return { kind: 'places', options: amb, message: `«${amb[0].district}» es un distrito y también el nombre de un barrio. ¿Qué quieres explorar?`, concept: null }
  const exactBarrio = places.find(p => p.exact && p.kind === 'barrio')
  if (exactBarrio && !/\d/.test(q)) return { kind: 'barrio', hit: exactBarrio, concept: null }
  const exactDistrict = places.find(p => p.exact && p.kind === 'district')
  if (exactDistrict && !/\d/.test(q)) return { kind: 'places', options: barriosOf(exactDistrict.name).map(b => ({ kind: 'barrio' as const, slug: b.slug, name: b.name, district: b.district, exact: false })), message: `${exactDistrict.name} es un distrito. ¿Qué barrio quieres explorar?`, concept: null }
  if (/\d/.test(q)) return { kind: 'address', text: q }
  if (places.length && !(bcnReady() && findStreets(q).length && !places.some(p => p.exact))) return { kind: 'places', options: places, message: 'Varias zonas encajan. ¿Cuál es?', concept: null }
  return { kind: 'address', text: q } // a street without number: resolve_address asks for it
}

/** A name that is both a district and (the everyday name of) one of its barrios — «Gràcia», «Les Corts», «Sant Andreu».
    Never pick one silently: the barrio first, then the other barrios of the district, then the whole district. */
function ambiguous(places: PlaceHit[]): PlaceHit[] | null {
  const b = places.find(p => p.exact && p.kind === 'barrio'), d = places.find(p => p.exact && p.kind === 'district')
  if (!b || !d || b.district !== d.name) return null
  const rest = barriosOf(d.name).filter(x => x.slug !== b.slug).map(x => ({ kind: 'barrio' as const, slug: x.slug, name: x.name, district: x.district, exact: false }))
  return [b, ...rest, { ...d, exact: false }]
}

export interface Suggestion { type: 'barrio' | 'district' | 'calle' | 'concepto' | 'enlace' | 'ejemplo'; label: string; value: string; hint?: string }
/** V4.2 · sample queries live in the autocomplete (shown when the field is focused and empty), not as page copy. */
export const EXAMPLES: Suggestion[] = [
  { type: 'ejemplo', label: 'Sant Antoni', value: 'Sant Antoni', hint: 'Barrio' },
  { type: 'ejemplo', label: 'Consell de Cent 621', value: 'Consell de Cent 621', hint: 'Dirección' },
  { type: 'ejemplo', label: 'Quiero abrir una cafetería en el Clot', value: 'Quiero abrir una cafetería en el Clot', hint: 'Idea y barrio' },
]
/** Suggestions grouped by type, while typing. Streets only once the census is loaded. */
export function suggest(raw: string): Suggestion[] {
  const q = raw.trim()
  if (q.length < 2) return []
  if (looksLikeUrl(q)) return [{ type: 'enlace', label: 'Importar este anuncio', value: q, hint: 'Clau no lee el anuncio: te pediremos los datos' }]
  const out: Suggestion[] = []
  const base = q.replace(/\s+\d.*$/, '')
  for (const p of findPlaces(base).slice(0, 4)) out.push({ type: p.kind === 'barrio' ? 'barrio' : 'district', label: p.name, value: p.name, hint: p.kind === 'barrio' ? 'Barrio · distrito de ' + p.district : `Distrito · ${barriosOf(p.name).length} barrios` })
  if (bcnReady() && base.length >= 3) {
    const num = q.match(/\d+/)?.[0]
    for (const i of findStreets(base).slice(0, 3)) out.push({ type: 'calle', label: streetTitle(i) + (num ? ' ' + num : ''), value: streetTitle(i) + (num ? ' ' + num : ''), hint: num ? 'Dirección' : 'Calle · añade el número' })
  }
  const act = activity(q)
  if (act.supported) out.push({ type: 'concepto', label: 'Quiero abrir ' + CONCEPTS[act.supported].label.toLowerCase(), value: 'quiero abrir ' + CONCEPTS[act.supported].label.toLowerCase(), hint: 'Explorar barrios con este concepto' })
  return out.slice(0, 8)
}

/** Hand-off between screens inside the page (e.g. the link typed on the home, read by #importar). */
export const handoff: { url: string | null } = { url: null }

/** V4.1 · small session memory (this tab only, never in the URL): last query per search box, the listing link being
    completed (so a reload of #importar keeps it) and Explorar filters. Cleared when the tab closes. */
export const session = {
  get(k: string): string | null { try { return sessionStorage.getItem('clau.' + k) } catch { return null } },
  set(k: string, v: string | null) { try { if (v === null || v === '') sessionStorage.removeItem('clau.' + k); else sessionStorage.setItem('clau.' + k, v) } catch { /* private mode */ } },
}
