/* Project context: the single source of truth for UI, assistant and export. */
import type { ConceptId } from '../data/model'
import { DEFAULT_FIN, type FinHyp } from './finance'
import type { ListingReference } from './listing'

export interface Answers {
  prep: 'sin_coccion' | 'plancha_horno' | 'fuegos' | null
  equipment: string[]
  extraction: 'si' | 'no' | null // existing smoke extraction to roof
  step: 'si' | 'no' | null // step at the entrance
  toilets: 'ninguno' | 'uno' | 'uno_adaptado' | 'dos_o_mas' | null
  capacity: number | null
  power_kw: number | null
}
export const EMPTY_ANSWERS: Answers = { prep: null, equipment: [], extraction: null, step: null, toilets: null, capacity: null, power_kw: null }
export const EQUIPMENT = [
  { id: 'espresso', label: 'Cafetera espresso' },
  { id: 'horno_regen', label: 'Horno de regeneración (bollería precocinada)' },
  { id: 'plancha', label: 'Plancha' },
  { id: 'horno_conv', label: 'Horno de convección' },
  { id: 'freidora', label: 'Freidora' },
  { id: 'fogones', label: 'Fogones (gas o inducción)' },
  { id: 'campana', label: 'Campana extractora' },
]

export interface Loc { parcel_id: string; unit_id: string }
export interface Snapshot { id: string; version: number; at: string; concept: ConceptId; loc: Loc; reason: string; dims: Record<string, string>; budget: number | null }
export interface VersionEntry { v: number; at: string; change: string; material: boolean }
export interface Task { id: string; text: string; done: boolean; from?: string }

export type ReviewStage = 'borrador' | 'solicitada' | 'asignada' | 'en_revision' | 'emitida' | 'devuelta'
export interface Opinion { responsible: string; license_no: string; scope: string; evidence: string[]; date: string; version: number; verdict: 'favorable_condiciones' | 'desfavorable' | 'no_concluyente' | ''; conditions: string }
export interface ReviewRequest {
  id: string; stage: ReviewStage; created: string; version: number; concept: ConceptId; loc: Loc
  scope: string[]; gaps: string[]; documents: string[]; note: string
  trail: { at: string; who: string; what: string }[]
  opinion: Opinion | null
}
export interface Order { id: string; plan: string; extras: string[]; at: string; kind?: 'compra' | 'propuesta' | 'gratis' }
export interface Proposal { id: string; kind: 'concept' | 'budget' | 'fin'; label: string; patch: Record<string, unknown>; from: 'asistente' }

export interface Project {
  schema: 'clau.project/3'
  id: string
  name: string
  created: string
  entry: 'local' | 'idea' | 'negocio' | null
  loc: Loc | null
  compare: Loc | null
  concept: ConceptId | null
  /** «Todavía no tengo local»: optional area of interest, free text (V3.3). */
  zone: string | null
  budget: number | null
  rents: Record<string, number | null>
  answers: Answers
  fin: Record<ConceptId, FinHyp>
  versions: VersionEntry[]
  snapshots: Snapshot[]
  tasks: Task[]
  review: ReviewRequest | null
  order: Order | null
  regMonitor: { draftPublished: boolean; reviewer: string | null; at: string | null }
  /** V4: listing the person found elsewhere (data typed by them; Clau never reads the listing). */
  listing: ListingReference | null
  /** V4: saved items by type, all in the same project. */
  saved: { barrios: string[]; franquicias: string[] }
  /** V4: Explorar filter, kept so that «back» preserves it. */
  explore: { concept: ConceptId | null; franchise?: string | null }
}

export const newProject = (): Project => ({
  schema: 'clau.project/3', id: 'prj-' + Math.random().toString(36).slice(2, 8), name: 'Mi proyecto', created: new Date().toISOString(),
  entry: null, loc: null, compare: null, concept: null, zone: null, budget: null, rents: {}, answers: { ...EMPTY_ANSWERS, equipment: [] },
  fin: JSON.parse(JSON.stringify(DEFAULT_FIN)), versions: [{ v: 1, at: new Date().toISOString(), change: 'Proyecto creado', material: false }],
  snapshots: [], tasks: [], review: null, order: null, regMonitor: { draftPublished: false, reviewer: null, at: null },
  listing: null, saved: { barrios: [], franquicias: [] }, explore: { concept: null },
})
export const versionOf = (p: Project) => p.versions[p.versions.length - 1]?.v ?? 1
