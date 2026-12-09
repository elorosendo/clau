/* V3.3 · The decision layer on top of the dossier. It adds NO new data and NO new rules:
   it only orders what the six tools already return, in the order a person needs it.
   - preliminary(): one cautious sentence. Never «probable», never a score, never «puedes abrir».
   - risks(): the critical checks, blocks first and never hidden.
   - checks(): every open check, with who can resolve it (for the checklist and Mis proyectos). */
import { CONCEPTS, type ConceptId } from '../data/model'
import { DEFAULT_FIN } from './finance'
import { STATUS, estimate_business_viability, flash_insight, type Dossier, type Rule, type Status } from './tools'
import { EXAMPLE_RENT } from './finance'

export const NOUN: Record<ConceptId, string> = { cafe_sin_cocina: 'una cafetería sin cocina caliente', cafe_brunch: 'un café con brunch', restaurante: 'un restaurante con cocina caliente' }

export interface Prelim { tone: Status; headline: string; why: string; scope: string }
export function preliminary(dos: Dossier): Prelim {
  const rules = dos.feas.rules
  const blocks = rules.filter(r => r.status === 'bloqueo')
  const ins = flash_insight({ location_id: dos.parcel.id, concept_id: dos.concept.id, unit_id: dos.unit.id })
  const scope = dos.parcel.fictional ? 'Caso ficticio de demostración. No describe un local real.'
    : 'Análisis preliminar con datos públicos. No es una licencia ni un parecer técnico.'
  if (blocks.length) return { tone: 'bloqueo', scope, headline: `Hay un bloqueo identificado para ${NOUN[dos.concept.id]} aquí.`, why: blocks.map(b => b.text).join(' ') }
  const reg = dos.feas.regulatory
  const open = rules.filter(r => r.dimension === 'regulatoria' && r.status === 'a_investigar').length
  if (reg === 'a_investigar') {
    const hint = ins.had_food ? `Hay indicios de actividad hostelera anterior ${ins.granularity === 'puerta' ? 'en esta puerta' : 'en esta dirección'}, pero eso no confirma licencia ni uso permitido.` : 'El censo no muestra hostelería anterior aquí, así que probablemente no haya una licencia de restauración que aprovechar.'
    return { tone: 'a_investigar', scope, headline: `Aún no podemos confirmar si puedes abrir ${NOUN[dos.concept.id]} aquí.`, why: `${hint} Faltan ${open} comprobaciones de licencia y normas.` }
  }
  if (reg === 'condicionado') {
    const cond = rules.filter(r => r.dimension === 'regulatoria' && r.status === 'condicionado').map(r => r.title)
    return { tone: 'condicionado', scope, headline: `Podría encajar, si se cumplen condiciones que hay que verificar.`, why: `Condiciones: ${cond.join('; ')}.` }
  }
  return { tone: 'sin_bloqueo', scope, headline: 'No vemos impedimentos en las fuentes consultadas.', why: 'Eso no es una licencia: la confirma el Ajuntament, y quedan comprobaciones técnicas.' }
}

/** Who can close each check. Plain words, no product names. */
export function owner(r: Rule): string {
  if (r.fictional) return 'Caso ficticio'
  if (r.id === 'REG-B1806' || r.id === 'REG-NORMAS') return 'Tú, con una consulta al Ajuntament (o un técnico)'
  if (r.id === 'REG-USO' || r.id === 'REG-LICENCIA') return 'El propietario, con sus documentos'
  if (r.id === 'REG-3221') return 'Un arquitecto o técnico'
  if (r.id === 'TEC-UNIDAD') return 'El propietario (plano y superficie)'
  if (r.id === 'TEC-INSTAL') return 'Un instalador o técnico'
  return 'Un técnico colegiado'
}

const rank = (r: Rule) => STATUS[r.status].rank
/** Critical checks: every block, then the most serious open ones, up to `max`. Blocks are never cut. */
export function risks(dos: Dossier, max = 3): { shown: Rule[]; more: number; total: number } {
  const all = [...dos.critical].sort((a, b) => rank(b) - rank(a))
  const blocks = all.filter(r => r.status === 'bloqueo')
  const shown = [...blocks, ...all.filter(r => r.status !== 'bloqueo')].slice(0, Math.max(max, blocks.length))
  const total = checks(dos).length
  return { shown, more: total - shown.length, total }
}

/** Everything still to verify for this project: critical first, then the rest of the open rules. */
export function checks(dos: Dossier): Rule[] {
  const crit = [...dos.critical].sort((a, b) => rank(b) - rank(a))
  const rest = dos.feas.rules.filter(r => !crit.includes(r) && r.status !== 'sin_bloqueo').sort((a, b) => rank(b) - rank(a))
  return [...crit, ...rest]
}
export const checkKey = (parcelId: string, ruleId: string) => `chk:${parcelId}:${ruleId}`
export const firstSentence = (t: string) => { const m = /^(.+?[.!?])(\s|$)/.exec(t.replace(/^FICTICIO · /, '')); return m ? m[1] : t }

/* ---------- «Todavía no tengo local»: what to look for, from the same rules the engine applies ---------- */
export function ideaGuide(c: ConceptId) {
  const cooking = CONCEPTS[c].cooking
  const fin = estimate_business_viability({ concept_id: c, rent: EXAMPLE_RENT, budget: null }, DEFAULT_FIN[c])
  return {
    concept: CONCEPTS[c],
    look: [
      { t: 'Plan de usos', d: 'Antes de visitar, consulta la «Situación urbanística» de la dirección: en varios distritos de Barcelona hay planes de usos que limitan restauración, bares y cafeterías.' },
      { t: 'Licencia anterior', d: c === 'restaurante' ? 'Un local con licencia vigente de restaurante puede permitir un cambio de titularidad para la misma actividad. Pide copia antes de negociar.' : 'Pregunta con qué licencia funcionaba. Una licencia de restaurante no siempre sirve para otra actividad: puede hacer falta una nueva.' },
      { t: 'Humos', d: cooking === 'ninguna' ? 'Sin cocina caliente no deberías necesitar salida de humos a cubierta. Confírmalo con tu lista de equipos.' : cooking === 'ligera' ? 'Con plancha u horno, la salida de humos puede decidirlo todo. Prioriza locales que ya la tengan.' : 'Imprescindible: salida de humos a cubierta. Sin ella, instalarla depende de la comunidad de propietarios y de patrimonio.' },
      { t: 'Acceso y aseos', d: 'Entrada sin escalón y espacio para un aseo adaptado. Corregirlo después cuesta obra.' },
      { t: 'Superficie', d: c === 'restaurante' ? 'Con menos de 40 m² es difícil encajar cocina, sala y aseo.' : 'La superficie útil decide aforo y aseos. Pide un plano acotado.' },
    ],
    numbers: fin.ok ? { investment: fin.investment.total, breakeven: fin.breakeven.clients_day, rent: EXAMPLE_RENT } : null,
  }
}
