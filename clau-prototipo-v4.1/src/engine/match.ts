/* V4 · MatchAssessment: does a (fictional) franchise profile fit the place being analysed?
   Criterion by criterion, with reasons and gaps. No score and no success percentage.
   Unknown requirements are never treated as met. */
import { franchiseById, type FranchiseConcept } from '../data/franchises'
import { getListing } from './listing'
import { parcelById, unitById } from '../data/model'
import type { Project } from './project'
import { check_activity_feasibility, type Status } from './tools'
import { fmtN } from '../util'

export type MatchState = 'compatible' | 'condicionado' | 'insuficiente' | 'incompatible'
export const MATCH: Record<MatchState, { label: string; hint: string; rank: number }> = {
  incompatible: { label: 'Incompatibilidad identificada', hint: 'Un criterio conocido no encaja. No se compensa con otros.', rank: 3 },
  insuficiente: { label: 'Información insuficiente', hint: 'Faltan datos clave para decir si encaja.', rank: 2 },
  condicionado: { label: 'Condicionado', hint: 'Podría encajar si se cumplen condiciones por verificar.', rank: 1 },
  compatible: { label: 'Compatible con los criterios conocidos', hint: 'Los criterios que conocemos encajan. Las lagunas siguen abiertas.', rank: 0 },
}
export interface Criterion { id: string; label: string; state: MatchState | 'desconocido'; text: string }
export interface MatchAssessment { franchise_id: string; parcel_id: string; unit_id: string; state: MatchState; criteria: Criterion[]; gaps: string[]; as_of: string; fictional: true; note: string }

const fromStatus = (s: Status): MatchState | 'desconocido' => s === 'bloqueo' ? 'incompatible' : s === 'a_investigar' ? 'desconocido' : s === 'condicionado' ? 'condicionado' : 'compatible'

export function matchFranchise(p: Project, fid: string): MatchAssessment | null {
  const f: FranchiseConcept | null = franchiseById(fid)
  if (!f || !p.loc) return null
  const parcel = parcelById(p.loc.parcel_id), unit = unitById(p.loc.unit_id)
  if (!parcel || !unit) return null
  const feas = check_activity_feasibility({ location_id: parcel.id, unit_id: unit.id, concept_id: f.concept, answers: p.answers }, p.regMonitor)
  const C: Criterion[] = []
  // 1 · activity and licence, from the same rules as the passport
  const reg = fromStatus(feas.regulatory)
  C.push({ id: 'actividad', label: 'Actividad y licencia', state: reg, text: reg === 'desconocido' ? `No sabemos si se puede abrir ${f.sector.toLowerCase()} aquí: ${feas.rules.filter(r => r.dimension === 'regulatoria' && r.status === 'a_investigar').map(r => r.title).join(', ') || 'faltan datos'}.` : reg === 'incompatible' ? `Bloqueo para esta actividad: ${feas.rules.find(r => r.dimension === 'regulatoria' && r.status === 'bloqueo')?.title ?? 'norma aplicable'}.` : 'Sin bloqueo en las normas consultadas. No es una licencia.' })
  // 2 · installations, from the technical rules of the closest concept
  const tec = fromStatus(feas.technical)
  const humos = feas.rules.find(r => r.id === 'TEC-HUMOS')
  C.push({ id: 'instalaciones', label: 'Instalaciones', state: tec, text: tec === 'incompatible' ? `${humos?.status === 'bloqueo' ? humos.title : 'Un requisito técnico no encaja'}.` : tec === 'desconocido' ? `Preguntas técnicas abiertas${humos && humos.status === 'a_investigar' ? ', entre ellas la salida de humos' : ''}.` : 'Las respuestas técnicas conocidas encajan, a confirmar por un técnico.' })
  // 3 · surface: cadastral (known unit), declared in a listing (unverified) or unknown
  const lst = getListing(p)
  const declared = lst && lst.parcel_id === parcel.id ? lst.fields.surface_m2 : null
  const s = unit.surface_m2 ?? declared
  const sSrc = unit.surface_m2 !== null ? 'Catastro' : declared !== null ? 'declarada en el anuncio, sin verificar' : null
  if (s === null) C.push({ id: 'superficie', label: 'Superficie', state: 'desconocido', text: `No sabemos la superficie del local. El perfil pide ${f.surface.min}–${f.surface.max} m².` })
  else {
    const st: MatchState = s < f.surface.min * 0.9 || s > f.surface.max * 1.25 ? 'incompatible' : s < f.surface.min || s > f.surface.max || sSrc !== 'Catastro' ? 'condicionado' : 'compatible'
    C.push({ id: 'superficie', label: 'Superficie', state: st, text: `${fmtN(s)} m² (${sSrc}) frente a ${f.surface.min}–${f.surface.max} m² del perfil.` })
  }
  // 4 · budget, only if the person gave one
  if (p.budget === null) C.push({ id: 'presupuesto', label: 'Presupuesto', state: 'desconocido', text: `Sin presupuesto indicado. Rango ilustrativo: ${fmtN(f.investment.min)}–${fmtN(f.investment.max)} €, sin alquiler ni traspaso.` })
  else C.push({ id: 'presupuesto', label: 'Presupuesto', state: p.budget < f.investment.min ? 'incompatible' : p.budget < f.investment.max ? 'condicionado' : 'compatible', text: `${fmtN(p.budget)} € frente a ${fmtN(f.investment.min)}–${fmtN(f.investment.max)} € (rango ilustrativo, sin alquiler ni traspaso).` })
  // 5 · territory: never known in the prototype
  C.push({ id: 'territorio', label: 'Territorio', state: 'desconocido', text: 'Sin confirmar. Solo la franquiciadora puede decir si hay hueco en esta zona.' })
  const known = C.filter(c => c.state !== 'desconocido') as (Criterion & { state: MatchState })[]
  const state: MatchState = known.some(c => c.state === 'incompatible') ? 'incompatible'
    : C.find(c => c.id === 'actividad')!.state === 'desconocido' || C.find(c => c.id === 'instalaciones')!.state === 'desconocido' ? 'insuficiente'
      : known.some(c => c.state === 'condicionado') ? 'condicionado' : 'compatible'
  return { franchise_id: f.id, parcel_id: parcel.id, unit_id: unit.id, state, criteria: C, gaps: [...C.filter(c => c.state === 'desconocido').map(c => c.label), ...f.unknown.filter(u => !/Territorio/.test(u))], as_of: new Date().toISOString().slice(0, 10), fictional: true, note: 'Franquicia ficticia. Comparación con criterios, no una predicción de éxito ni una oferta.' }
}
