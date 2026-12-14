import { fmtN } from '../util'
/* Deterministic finance simulator. Pure, validated, never returns NaN/Infinity. */
import type { ConceptId } from '../data/model'

export interface FinHyp {
  ticket_gross: number // € con IVA por cliente
  iva_pct: number // IVA aplicable a restauración (hipótesis: 10 %)
  clients_day: number
  days_month: number
  margin_pct: number // margen de contribución sobre ventas netas de IVA
  other_fixed: number // €/mes: personal, suministros, seguros, gestoría (sin alquiler)
  investment_works: number // obra y adecuación
  investment_equipment: number
  investment_fees: number // proyecto técnico, tasas, honorarios
  deposit_months: number // fianza y garantías en meses de alquiler
  working_capital_months: number // meses de costes fijos como colchón
}
export const FIN_FIELDS: { k: keyof FinHyp; label: string; unit: string; min: number; max: number; step: number; group: 'venta' | 'coste' | 'inversion' }[] = [
  { k: 'ticket_gross', label: 'Ticket medio con IVA', unit: '€', min: 0.5, max: 500, step: 0.5, group: 'venta' },
  { k: 'clients_day', label: 'Clientes al día', unit: 'clientes', min: 0, max: 3000, step: 1, group: 'venta' },
  { k: 'days_month', label: 'Días abiertos al mes', unit: 'días', min: 1, max: 31, step: 1, group: 'venta' },
  { k: 'iva_pct', label: 'IVA incluido en el ticket', unit: '%', min: 0, max: 30, step: 1, group: 'venta' },
  { k: 'margin_pct', label: 'Margen de contribución', unit: '%', min: 0, max: 100, step: 1, group: 'coste' },
  { k: 'other_fixed', label: 'Otros costes fijos (sin alquiler)', unit: '€/mes', min: 0, max: 200000, step: 100, group: 'coste' },
  { k: 'investment_works', label: 'Obra y adecuación', unit: '€', min: 0, max: 2000000, step: 1000, group: 'inversion' },
  { k: 'investment_equipment', label: 'Equipamiento', unit: '€', min: 0, max: 1000000, step: 1000, group: 'inversion' },
  { k: 'investment_fees', label: 'Proyecto, tasas y honorarios', unit: '€', min: 0, max: 200000, step: 500, group: 'inversion' },
  { k: 'deposit_months', label: 'Fianza y garantías', unit: 'meses de alquiler', min: 0, max: 24, step: 1, group: 'inversion' },
  { k: 'working_capital_months', label: 'Capital circulante', unit: 'meses de costes fijos', min: 0, max: 24, step: 1, group: 'inversion' },
]

/** Example hypotheses per concept. Not market data: the UI labels them as such. */
export const DEFAULT_FIN: Record<ConceptId, FinHyp> = {
  cafe_sin_cocina: { ticket_gross: 6.5, iva_pct: 10, clients_day: 120, days_month: 26, margin_pct: 68, other_fixed: 6500, investment_works: 30000, investment_equipment: 22000, investment_fees: 4000, deposit_months: 2, working_capital_months: 3 },
  cafe_brunch: { ticket_gross: 15, iva_pct: 10, clients_day: 70, days_month: 26, margin_pct: 66, other_fixed: 9000, investment_works: 45000, investment_equipment: 30000, investment_fees: 6000, deposit_months: 2, working_capital_months: 3 },
  restaurante: { ticket_gross: 24, iva_pct: 10, clients_day: 60, days_month: 26, margin_pct: 62, other_fixed: 14000, investment_works: 70000, investment_equipment: 45000, investment_fees: 9000, deposit_months: 2, working_capital_months: 3 },
}
/** Rent used when the user has not entered one: a labelled example. */
export const EXAMPLE_RENT = 1800

export const SCENARIOS = [
  { id: 'conservador', label: 'Conservador', clients: 0.7, ticket: 0.95 },
  { id: 'base', label: 'Base', clients: 1, ticket: 1 },
  { id: 'optimista', label: 'Optimista', clients: 1.2, ticket: 1.05 },
] as const

export type FinError = { field: string; message: string }
export function validateFin(h: Partial<Record<keyof FinHyp, unknown>>, rent: unknown): FinError[] {
  const errs: FinError[] = []
  for (const f of FIN_FIELDS) {
    const v = h[f.k]
    if (typeof v !== 'number' || !Number.isFinite(v)) errs.push({ field: f.k, message: `${f.label}: introduce un número.` })
    else if (v < f.min || v > f.max) errs.push({ field: f.k, message: `${f.label}: entre ${f.min} y ${fmtN(f.max)} ${f.unit}.` })
  }
  if (typeof rent !== 'number' || !Number.isFinite(rent) || rent < 0 || rent > 100000) errs.push({ field: 'rent', message: 'Alquiler: introduce un número entre 0 y 100.000 €/mes.' })
  return errs
}

const r0 = (n: number) => Math.round(n)
export interface ScenarioOut { id: string; label: string; clients_day: number; ticket_net: number; revenue_net: number; contribution: number; fixed: number; operating_result: number }
export interface FinOut {
  ok: true
  ticket_net: number
  fixed_month: number
  rent: number
  investment: { works: number; equipment: number; fees: number; deposit: number; working_capital: number; total: number }
  scenarios: ScenarioOut[]
  breakeven: { clients_day: number | null; revenue_net_month: number | null; reachable: boolean; note: string }
  payback_months_base: number | null
  budget: { budget: number | null; gap: number | null; within: boolean | null }
  labels: string[]
}
export function simulate(h: FinHyp, rent: number, budget: number | null): FinOut | { ok: false; errors: FinError[] } {
  const errors = validateFin(h, rent)
  if (errors.length) return { ok: false, errors }
  const ticketNet = h.ticket_gross / (1 + h.iva_pct / 100)
  const fixed = rent + h.other_fixed
  const m = h.margin_pct / 100
  const scenarios = SCENARIOS.map(s => {
    const clients = h.clients_day * s.clients, t = ticketNet * s.ticket
    const revenue = clients * t * h.days_month
    const contribution = revenue * m
    return { id: s.id, label: s.label, clients_day: Math.round(clients), ticket_net: Math.round(t * 100) / 100, revenue_net: r0(revenue), contribution: r0(contribution), fixed: r0(fixed), operating_result: r0(contribution - fixed) }
  })
  const perClientMonth = ticketNet * m * h.days_month
  const reachable = perClientMonth > 0
  const beClients = reachable ? Math.ceil(fixed / perClientMonth) : null
  const beRevenue = m > 0 ? r0(fixed / m) : null
  const deposit = rent * h.deposit_months, wc = fixed * h.working_capital_months
  const total = h.investment_works + h.investment_equipment + h.investment_fees + deposit + wc
  const base = scenarios[1]
  const payback = base.operating_result > 0 ? Math.ceil((h.investment_works + h.investment_equipment + h.investment_fees) / base.operating_result) : null
  return {
    ok: true, ticket_net: Math.round(ticketNet * 100) / 100, fixed_month: r0(fixed), rent: r0(rent),
    investment: { works: r0(h.investment_works), equipment: r0(h.investment_equipment), fees: r0(h.investment_fees), deposit: r0(deposit), working_capital: r0(wc), total: r0(total) },
    scenarios,
    breakeven: { clients_day: beClients, revenue_net_month: beRevenue, reachable, note: reachable ? 'Clientes al día necesarios para cubrir alquiler y otros costes fijos, con el ticket y el margen actuales.' : 'Con margen 0 % o ticket 0 € no hay punto de equilibrio: ninguna cantidad de clientes cubre los costes fijos.' },
    payback_months_base: payback,
    budget: { budget, gap: budget === null ? null : r0(budget - total), within: budget === null ? null : total <= budget },
    labels: ['Resultado operativo simplificado: antes de impuestos, amortizaciones, financiación e imprevistos. No es beneficio neto.', 'Todas las cifras son hipótesis editables, no datos de mercado.'],
  }
}
