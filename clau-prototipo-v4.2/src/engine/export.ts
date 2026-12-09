import { fmtN } from '../util'
/* Export: JSON (machine-readable) and the readable report come from the same dossier. */
import { EVIDENCE, REGULATIONS } from '../data/model'
import { DIM_LABEL, STATUS, dossier, type DimKey } from './tools'
import { versionOf, type Project } from './project'
import { recommend } from './recommend'
import { LAUNCH_MODE, priceOf } from '../data/launch'
import { preliminary, risks } from './answer'
import { FRANCHISES } from '../data/franchises'
import { matchFranchise } from './match'

export function buildExport(p: Project) {
  const d = dossier(p)
  if (!d) return null
  const evIds = new Set<string>([...d.parcel.evidence, ...d.unit.evidence, ...d.feas.rules.flatMap(r => r.evidence), ...d.hist.observations.map(o => o.evidence)])
  return {
    '@context': 'https://schema.org',
    schema: 'clau.export/4',
    generated: new Date().toISOString(),
    disclaimer: 'Prototipo. No es una licencia, autorización municipal ni parecer técnico. Las hipótesis financieras son editables y no son datos de mercado.',
    project: { id: p.id, schema: p.schema, version: versionOf(p), entry: p.entry, concept_id: d.concept.id, budget_eur: p.budget, location: p.loc, unit_known: !/unk$/.test(d.unit.id), compare_with: p.compare, answers: p.answers, checks_done: p.tasks.filter(t => t.id.startsWith('chk:') && t.done).map(t => t.id.split(':').pop()) },
    parcel: { ...d.parcel, '@type': 'Place' },
    commercial_unit: d.unit,
    activity_concept: d.concept,
    assessment: {
      id: `asm-${p.id}-v${versionOf(p)}`,
      version: versionOf(p),
      as_of: d.feas.as_of,
      dimensions: Object.fromEntries((Object.keys(d.dims) as DimKey[]).map(k => [k, { status: d.dims[k].status, label: STATUS[d.dims[k].status].label, text: d.dims[k].text }])),
      aggregate_score: null,
      aggregate_note: 'Clau no agrega dimensiones en una nota única.',
      rules: d.feas.rules,
      critical_before_signing: d.critical.map(r => r.id),
      next_action: d.next,
      preliminary_answer: (() => { const a = preliminary(d); return { status: a.tone, headline: a.headline, why: a.why, scope: a.scope, note: 'Frase prudente derivada de las reglas. No es una probabilidad ni una autorización.' } })(),
      top_risks: risks(d).shown.map(r => r.id),
      recommended_services: recommend(p, d).map(r => ({ id: r.offer.id, name: r.offer.name, price_before_vat: r.offer.price, price_final: priceOf(r.offer).final, why: r.why, launch_catalogue: LAUNCH_MODE, note: 'Simulación. Recomendación según lo que falta, no por defecto; solo servicios del catálogo de lanzamiento.' })),
    },
    census_observations: d.hist.observations.map(o => ({ parcel_id: d.parcel.id, ...o })),
    census_rows: d.hist.census_rows,
    regulation_versions: d.regs.regulations.map(r => REGULATIONS.find(x => x.id === r.id)),
    market_analysis: { ...d.market, points: undefined, points_count: d.market.points.length },
    finance: { rent_eur_month: d.rent.rent, rent_is_example: d.rent.example, hypotheses: p.fin[d.concept.id], result: d.fin },
    evidence: EVIDENCE.filter(e => evIds.has(e.id)),
    expert_review: p.review ? { id: p.review.id, stage: p.review.stage, version: p.review.version, scope: p.review.scope, gaps: p.review.gaps, documents: p.review.documents, opinion: p.review.opinion ? { ...p.review.opinion, responsible: '(registrado, omitido en la exportación)', license_no: '(omitido)' } : null, note: 'Parecer profesional simulado. No es una autorización municipal.' } : null,
    listing_reference: p.listing ? { ...p.listing, '@type': 'ListingReference', note: 'Datos escritos por la persona. Clau no ha leído el anuncio; no implica licencia ni disponibilidad.' } : null,
    franchise_matches: FRANCHISES.map(f => matchFranchise(p, f.id)).filter(Boolean),
    saved: { barrios: p.saved.barrios, franquicias: p.saved.franquicias },
    previous_assessments: p.snapshots,
    versions: p.versions.map(v => ({ v: v.v, at: v.at, change: v.change, material: v.material })),
  }
}

export function reportText(p: Project): string {
  const d = dossier(p)
  if (!d) return ''
  const L: string[] = []
  L.push(`CLAU · LOCATION PASSPORT · v${versionOf(p)}`, `${d.parcel.label} · ${d.unit.label}${d.parcel.fictional ? ' · FICTICIO' : ''}`, `Concepto: ${d.concept.label}. Presupuesto: ${p.budget === null ? 'no indicado' : fmtN(p.budget) + ' €'}.`, '')
  L.push('ESTADOS (independientes, sin nota agregada)')
  for (const k of Object.keys(d.dims) as DimKey[]) L.push(`- ${DIM_LABEL[k]}: ${STATUS[d.dims[k].status].label}. ${d.dims[k].text}`)
  L.push('', 'ANTES DE FIRMAR'); d.critical.forEach(r => L.push(`- ${r.title}: ${r.next}`))
  L.push('', 'LO QUE NO SABEMOS'); d.open.forEach(r => L.push(`- ${r.title}`))
  L.push('', `PRÓXIMA ACCIÓN: ${d.next.title}. ${d.next.text}`)
  if (d.fin.ok) L.push('', `FINANZAS (hipótesis): equilibrio ${d.fin.breakeven.clients_day ?? 'no alcanzable'} clientes/día; inversión ${fmtN(d.fin.investment.total)} €; resultado operativo base ${fmtN(d.fin.scenarios[1].operating_result)} €/mes (no es beneficio neto).`)
  L.push('', 'Prototipo. No es una licencia, autorización municipal ni parecer técnico.')
  return L.join('\n')
}
