import { createContext, useContext, useEffect, useReducer, useState, type ReactNode } from 'react'
import raw from './data/fixtures.json'
import type { Fixtures, FinanceParams } from './data/types'

export const data = raw as unknown as Fixtures

/* ---------- formatting ---------- */
export const eur = (n: number) => '€' + Math.round(n).toLocaleString('es-ES', { useGrouping: true }).replace(/,/g, '.')
export const fmtDate = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
}
export const unitById = (id: string) => data.commercial_units.find(u => u.id === id)!

/* ---------- finance model (pure) ---------- */
export function finance(p: FinanceParams) {
  const investment = p.works + p.guarantees + p.working_capital
  const revenue = p.ticket * p.clients_day * p.days
  const contribution = revenue * (p.margin / 100)
  const fixed = p.rent + p.other_fixed
  const result = contribution - fixed
  const perClientDay = p.ticket * (p.margin / 100) * p.days
  const breakeven = perClientDay > 0 ? Math.ceil(fixed / perClientDay) : Infinity
  return { investment, revenue, contribution, fixed, result, breakeven }
}

/* ---------- hash router: plain #name only ---------- */
export type Route = string
export function useRoute(): [Route, (r: Route) => void] {
  const read = () => (location.hash.replace('#', '') || 'inicio')
  const [route, set] = useState(read)
  useEffect(() => {
    const on = () => { set(read()); window.scrollTo(0, 0) }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return [route, (r: Route) => { location.hash = r }]
}
export const go = (r: Route) => { location.hash = r }

/* ---------- app state ---------- */
export type Lang = 'es' | 'en' | 'ca'
export type ReviewStage = 'none' | 'recibida' | 'asignada' | 'en_revision' | 'emitido'
export interface Intake { unit: string; activity: string; food: string; kitchen: string; extraction: string; hours: string; surface: string; budget: string; files: string[] }
export interface Idea { id: string; title: string; sub: string; route: string; last: string; at: string }
export interface State {
  lang: Lang
  intake: Intake
  intakeDone: boolean
  saved: string[]
  budget: number
  fin: FinanceParams
  tasks: Record<string, boolean>
  order: null | { id: string; review: boolean; at: string }
  review: { stage: ReviewStage; mode: 'visita' | 'documental'; checks: string[]; files: string[]; note: string; at: string | null; opinion: string; doubts: string[]; approved: boolean }
  shared: string | null
  ideas: Idea[]
  toast: string | null
}
const initial: State = {
  lang: 'es',
  intake: { unit: 'unit-sm-01', activity: 'act-specialty-coffee', food: '', kitchen: '', extraction: '', hours: '', surface: '95', budget: '100000', files: [] },
  intakeDone: false,
  saved: data.business_project.saved_unit_ids,
  budget: data.business_project.budget,
  fin: data.business_project.finance,
  tasks: { t1: true, t2: false, t3: false, t4: false, t5: false },
  order: null,
  review: { stage: 'none', mode: 'documental', checks: ['humos', 'licencia', 'accesibilidad'], files: [], note: '', at: null, opinion: '', doubts: [], approved: false },
  shared: null,
  ideas: [],
  toast: null,
}
type Action =
  | { t: 'set'; patch: Partial<State> }
  | { t: 'intake'; patch: Partial<Intake> }
  | { t: 'fin'; patch: Partial<FinanceParams> }
  | { t: 'review'; patch: Partial<State['review']> }
  | { t: 'toggleSave'; id: string }
  | { t: 'task'; id: string }
  | { t: 'idea'; idea: Partial<Idea> & { id: string } }
  | { t: 'dropIdea'; id: string }
  | { t: 'reset' }
function reducer(s: State, a: Action): State {
  switch (a.t) {
    case 'set': return { ...s, ...a.patch }
    case 'intake': return { ...s, intake: { ...s.intake, ...a.patch } }
    case 'fin': return { ...s, fin: { ...s.fin, ...a.patch } }
    case 'review': return { ...s, review: { ...s.review, ...a.patch } }
    case 'toggleSave': return { ...s, saved: s.saved.includes(a.id) ? s.saved.filter(x => x !== a.id) : [...s.saved, a.id] }
    case 'task': return { ...s, tasks: { ...s.tasks, [a.id]: !s.tasks[a.id] } }
    case 'idea': {
      const ex = s.ideas.find(i => i.id === a.idea.id)
      if (ex) return { ...s, ideas: s.ideas.map(i => i.id === a.idea.id ? { ...i, ...a.idea } : i) }
      const n: Idea = { title: 'Idea', sub: '', route: 'intake', last: a.idea.route ?? 'intake', at: new Date().toISOString(), ...a.idea }
      return { ...s, ideas: [...s.ideas, n] }
    }
    case 'dropIdea': return { ...s, ideas: s.ideas.filter(i => i.id !== a.id) }
    case 'reset': return { ...initial, lang: s.lang }
  }
}
const KEY = 'clau-proto-v1'
function load(): State {
  try { const v = localStorage.getItem(KEY); if (v) return { ...initial, ...JSON.parse(v), toast: null } } catch { /* storage unavailable */ }
  return initial
}
const Ctx = createContext<{ s: State; d: (a: Action) => void; toast: (m: string) => void }>(null!)
export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, d] = useReducer(reducer, undefined, load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify({ ...s, toast: null })) } catch { /* ignore */ } }, [s])
  useEffect(() => { if (!s.toast) return; const t = setTimeout(() => d({ t: 'set', patch: { toast: null } }), 3200); return () => clearTimeout(t) }, [s.toast])
  const toast = (m: string) => d({ t: 'set', patch: { toast: m } })
  return <Ctx.Provider value={{ s, d, toast }}>{children}</Ctx.Provider>
}
export const useStore = () => useContext(Ctx)

/* ---------- i18n (ES complete; EN/CA prepared for chrome strings) ---------- */
const dict = {
  es: { analyze: 'Analizar un local', explore: 'Explorar mapa', project: 'Mi proyecto', data: 'Datos y API', engineer: 'Panel técnico', demo: 'Prototipo con datos ficticios', hero: 'Cada local tiene una historia. Descubre su potencial.', sub: 'Licencias, historia y mercado. Toda la inteligencia que necesitas antes de elegir un local.', check: 'Comprobar viabilidad', compare: 'Comparar locales', tech: 'Consultar a un técnico' },
  en: { analyze: 'Analyse a unit', explore: 'Explore map', project: 'My project', data: 'Data & API', engineer: 'Engineer panel', demo: 'Prototype with fictional data', hero: 'Every space has a story. Discover its potential.', sub: 'Licences, history and market. All the intelligence you need before choosing a space.', check: 'Check feasibility', compare: 'Compare spaces', tech: 'Ask an engineer' },
  ca: { analyze: 'Analitzar un local', explore: 'Explorar mapa', project: 'El meu projecte', data: 'Dades i API', engineer: 'Panell tècnic', demo: 'Prototip amb dades fictícies', hero: 'Cada local té una història. Descobreix-ne el potencial.', sub: 'Llicències, història i mercat. Tota la intel·ligència que necessites abans de triar un local.', check: 'Comprovar viabilitat', compare: 'Comparar locals', tech: 'Consultar un tècnic' },
}
export type TKey = keyof typeof dict.es
export function useT() { const { s } = useStore(); return (k: TKey) => dict[s.lang][k] }
