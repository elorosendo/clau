/* V4 · ListingReference: a pointer to a listing the person found elsewhere. Clau does not read listings
   (no authorised access, no scraping): it validates the link and keeps the data the person types, with
   source and date. A listing never says anything about licences. Independent of CommercialUnit. */
import type { Project } from './project'

export interface ListingFields { address: string; rent_eur_month: number | null; surface_m2: number | null; transfer_price_eur: number | null; declared_activity: string | null }
export interface ListingReference {
  id: string
  url: string | null
  host: string | null
  portal: string | null
  read_status: 'not_read'          // always: the prototype never reads the listing
  fields: ListingFields
  fields_source: 'declarado por la persona usuaria'
  saved_at: string
  parcel_id: string | null          // link to the analysed address, when resolved
  link_confidence: 'declarada' | 'aproximada' | null
  zone_slug: string | null          // when only a barrio could be identified
}

/** Portals we recognise by name. Recognising a host is not reading it. */
const PORTALS: [RegExp, string][] = [[/(^|\.)idealista\.com$/, 'Idealista'], [/(^|\.)fotocasa\.es$/, 'Fotocasa'], [/(^|\.)habitaclia\.com$/, 'Habitaclia'], [/(^|\.)milanuncios\.com$/, 'Milanuncios'], [/(^|\.)wallapop\.com$/, 'Wallapop'], [/(^|\.)pisos\.com$/, 'pisos.com']]

export type UrlCheck = { ok: true; url: string; host: string; portal: string | null } | { ok: false; reason: string }
export const looksLikeUrl = (s: string) => /^\s*(https?:\/\/|www\.)\S+/i.test(s) || /^\s*[a-z0-9-]+\.(com|es|cat|net|org)\/\S*/i.test(s)
export function checkUrl(raw: string): UrlCheck {
  const s = raw.trim()
  if (!s) return { ok: false, reason: 'Pega el enlace del anuncio.' }
  if (s.length > 2000) return { ok: false, reason: 'El enlace es demasiado largo.' }
  let u: URL
  try { u = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s) } catch { return { ok: false, reason: 'No parece un enlace válido.' } }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return { ok: false, reason: 'Solo aceptamos enlaces http o https.' }
  if (u.username || u.password) return { ok: false, reason: 'El enlace no puede llevar usuario ni contraseña.' }
  const host = u.hostname.toLowerCase()
  if (/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|\[|0\.)/.test(host) || /\.(local|internal|localhost)$/.test(host) || !host.includes('.')) return { ok: false, reason: 'Ese enlace apunta a una dirección interna: no es un anuncio.' }
  const portal = PORTALS.find(([re]) => re.test(host))?.[1] ?? null
  return { ok: true, url: u.toString(), host, portal }
}
export const getListing = (p: Project): ListingReference | null => p.listing ?? null
