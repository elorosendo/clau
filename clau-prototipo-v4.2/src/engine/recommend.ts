/* Next paid step, chosen by what the project is missing, never by default upsell.
   Critical alerts stay visible for free; this only says who can close each gap.
   V3.3: the launch filter (data/launch.ts) applies here, so no path can recommend
   a service that is not offered at launch. */
import { offerById, type Offer } from '../data/offer'
import { inLaunch, LAUNCH_MODE } from '../data/launch'
import { CONCEPTS } from '../data/model'
import { fmtN } from '../util'
import type { Project } from './project'
import type { Dossier } from './tools'

export interface Rec { offer: Offer; why: string }
/** Services that are not launched are replaced by the launched one that covers the same gap, or dropped. */
const SWAP: Record<string, string | null> = { fit: 'report', compare: null, discovery: null, operate: null, brand: null, build: null, c360: null, plus: null, pass: null }

export function recommend(p: Project, dos: Dossier | null): Rec[] {
  const out: { id: string; why: string }[] = []
  const add = (raw: string, why: string) => {
    const id = LAUNCH_MODE && raw in SWAP ? SWAP[raw] : raw
    if (!id || !inLaunch(id) || out.some(o => o.id === id)) return
    out.push({ id, why })
  }
  if (!dos) {
    if (p.entry === 'idea') add('find', 'Aún no tienes local: Clau Find define criterios de búsqueda y revisa hasta cinco locales que traigas tú o tu agencia.')
    else if (p.entry === 'negocio') { add('operate', 'Ya tienes negocio: ordenar la operación es lo que más rinde.'); add('brand', 'Una marca alineada con tu entorno y tu público.') }
    else add('report', 'Analiza un local para ver qué te recomendamos.')
    return out.map(o => ({ offer: offerById(o.id)!, why: o.why }))
  }
  const rules = dos.feas.rules
  const blocked = rules.find(r => r.status === 'bloqueo')
  const licUnknown = rules.some(r => ['REG-LICENCIA', 'REG-NORMAS', 'REG-B1806', 'REG-USO'].includes(r.id) && r.status === 'a_investigar')
  const techOpen = rules.filter(r => r.dimension === 'tecnica' && r.status === 'a_investigar')
  const hot = CONCEPTS[dos.concept.id].cooking !== 'ninguna'
  if (blocked) add('find', `«${blocked.title}» bloquea este concepto aquí. Find te ayuda a definir dónde buscar sin repetir el problema.`)
  if (p.compare) add('compare', 'Ya estás comparando dos locales: el mismo análisis, con los mismos supuestos, para los dos.')
  if (p.entry === 'negocio') add('operate', 'Ya tienes un negocio: preparar la operación y medirla.')
  if (licUnknown && !blocked) {
    if (p.budget !== null) add('report', `Tienes ${fmtN(p.budget)} € en juego y no sabemos qué licencia hay. El informe investiga normas y licencia, y dice si las cuentas salen.`)
    else add('fit', 'No sabemos qué licencia hay ni qué normas aplican a tu concepto. El informe lo investiga por ti, con fuentes.')
  }
  if (hot && rules.some(r => r.id === 'TEC-HUMOS' && r.status === 'a_investigar')) add('expert', 'Con cocina, la salida de humos decide la viabilidad. Solo un técnico puede confirmarla.')
  if (p.budget !== null || !dos.rent.example) add('report', p.budget !== null ? `Tienes ${fmtN(p.budget)} € en juego: conviene saber si vale la pena antes de firmar.` : 'Con un alquiler real, el informe dice si las cuentas salen y qué riesgos quedan.')
  if (techOpen.length >= 3) add('expert', `${techOpen.length} preguntas técnicas abiertas que no se resuelven desde la mesa.`)
  if (dos.parcel.id !== 'fic01' && /traspaso/i.test(p.name)) add('acquire', 'Un traspaso necesita revisar la operación entera, no solo el local.')
  add('report', 'Una investigación con evidencias antes de comprometer dinero.')
  return out.slice(0, 2).map(o => ({ offer: offerById(o.id)!, why: o.why }))
}
