/* Launch catalogue (V3.3). One switch, applied everywhere an offer can surface:
   services page, detail/checkout routes, recommendations, assistant and JSON export.
   Set LAUNCH_MODE = false to show the full V3.2 catalogue again. */
import { offerById, type Offer } from './offer'
import { fmtN } from '../util'

export const LAUNCH_MODE = true
/** Visible and contractable at launch. */
export const LAUNCH_CORE = ['explore', 'report', 'expert'] as const
/** Consulting offered only on request (proposal first, nothing charged). */
export const ON_REQUEST = ['find', 'acquire'] as const

export const isCore = (id: string) => (LAUNCH_CORE as readonly string[]).includes(id)
export const isOnRequest = (id: string) => (ON_REQUEST as readonly string[]).includes(id)
/** May this offer be shown, recommended or requested? */
export const inLaunch = (id: string) => !LAUNCH_MODE || isCore(id) || isOnRequest(id)
export const launchOffers = (ids: readonly string[]) => ids.map(offerById).filter((o): o is Offer => !!o)

/* ---------- consumer price: VAT included, no rounding ---------- */
export const IVA = 0.21
const N2 = new Intl.NumberFormat('es-ES', { useGrouping: 'always', minimumFractionDigits: 2, maximumFractionDigits: 2 } as Intl.NumberFormatOptions)
/** 361.79 → «361,79 €»; integers stay without decimals (0 → «0 €»). */
export const eur2 = (n: number) => (Number.isInteger(n) ? fmtN(n) : N2.format(n)) + ' €'
const cents = (n: number) => Math.round(n * 100) / 100
const parseNum = (s: string) => Number(s.replace(/\./g, '').replace(',', '.'))

export interface Price { base: [number, number] | null; from: boolean; final: string; detail: string; numeric: boolean }
/** Parses the indicative price of an offer (before VAT) and returns what a person pays. */
export function priceOf(o: Offer): Price {
  const t = o.price.replace(' · piloto', '').trim()
  if (t === 'Gratis') return { base: [0, 0], from: false, final: 'Gratis', detail: 'Sin coste.', numeric: true }
  const range = /^(\d[\d.]*)\s*[–-]\s*(\d[\d.]*)\s*€$/.exec(t)
  const single = /^(\d[\d.]*)\s*€$/.exec(t)
  const from = /^Desde\s+(\d[\d.]*)\s*€/.exec(t)
  if (range) {
    const a = parseNum(range[1]), b = parseNum(range[2])
    return { base: [a, b], from: false, numeric: true, final: `${eur2(cents(a * (1 + IVA))).replace(' €', '')}–${eur2(cents(b * (1 + IVA)))}`, detail: `${fmtN(a)}–${fmtN(b)} € + IVA (21 %), según alcance` }
  }
  if (single) {
    const a = parseNum(single[1]), tax = cents(a * IVA)
    return { base: [a, a], from: false, numeric: true, final: eur2(cents(a + tax)), detail: `${fmtN(a)} € + ${eur2(tax)} de IVA (21 %)` }
  }
  if (from) {
    const a = parseNum(from[1])
    return { base: [a, a], from: true, numeric: true, final: 'Desde ' + eur2(cents(a * (1 + IVA))), detail: `Desde ${fmtN(a)} € + IVA (21 %)` }
  }
  return { base: null, from: false, numeric: false, final: o.price, detail: 'Presupuesto cerrado antes de empezar. No se paga nada hasta aceptarlo.' }
}
