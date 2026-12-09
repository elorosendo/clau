import { fmtN } from './util'
import { createContext, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react'
import { CONCEPTS, parcelById, unitById, type ConceptId } from './data/model'
import { DEFAULT_FIN, FIN_FIELDS, type FinHyp } from './engine/finance'
import { newProject, versionOf, type Answers, type Loc, type Opinion, type Order, type Project, type ReviewRequest, type Task } from './engine/project'
import { dossier, type Dossier } from './engine/tools'
import type { ListingReference } from './engine/listing'
import { barrioByName } from './data/barrios'

export const eur = (n: number | null | undefined) => n === null || n === undefined || !Number.isFinite(n) ? '—' : fmtN(Math.round(n)) + ' €'
export const num = (n: number | null | undefined) => n === null || n === undefined || !Number.isFinite(n) ? '—' : fmtN(n)
export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
export const fmtTime = (iso: string) => new Date(iso).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
export const locLabel = (l: Loc | null) => { if (!l) return '—'; const p = parcelById(l.parcel_id); const u = unitById(l.unit_id); return `${p?.label ?? l.parcel_id} · ${u?.label ?? l.unit_id}` }

type A =
  | { t: 'entry'; v: Project['entry'] }
  | { t: 'loc'; loc: Loc }
  | { t: 'compare'; loc: Loc | null }
  | { t: 'concept'; c: ConceptId | null }
  | { t: 'zone'; v: string | null }
  | { t: 'check'; id: string; text: string }
  | { t: 'budget'; v: number | null }
  | { t: 'rent'; unit: string; v: number | null }
  | { t: 'answers'; patch: Partial<Answers> }
  | { t: 'fin'; c: ConceptId; patch: Partial<FinHyp> }
  | { t: 'finReset'; c: ConceptId }
  | { t: 'snapshot'; reason: string }
  | { t: 'task'; op: 'add' | 'toggle' | 'drop'; task?: Task; id?: string }
  | { t: 'review'; r: ReviewRequest | null }
  | { t: 'reviewStage'; stage: ReviewRequest['stage']; who: string; what: string; opinion?: Opinion | null }
  | { t: 'order'; o: Order | null }
  | { t: 'monitor'; reviewer: string }
  | { t: 'name'; v: string }
  | { t: 'listing'; l: ListingReference | null }
  | { t: 'save'; kind: 'barrios' | 'franquicias'; id: string }
  | { t: 'exploreConcept'; c: ConceptId | null }
  | { t: 'focusFranchise'; id: string | null }
  | { t: 'load'; p: Project }
  | { t: 'reset' }

const ANS_LABEL: Record<string, string> = { prep: 'preparación', equipment: 'equipos', extraction: 'salida de humos', step: 'escalón', toilets: 'aseos', capacity: 'aforo', power_kw: 'potencia' }
const now = () => new Date().toISOString()
function bump(p: Project, change: string, key: string, material = true): Project {
  const last = p.versions[p.versions.length - 1]
  // coalesce rapid edits of the same field into one version
  // …but never across a saved analysis or a review request: that change must stay visible as stale
  const pinned = last && (p.snapshots.some(s => s.version >= last.v) || (p.review != null && p.review.version >= last.v))
  if (last && !pinned && (last as { key?: string }).key === key && Date.now() - Date.parse(last.at) < 60000)
    return { ...p, versions: [...p.versions.slice(0, -1), { ...last, at: now(), change }] }
  return { ...p, versions: [...p.versions, { v: versionOf(p) + 1, at: now(), change, material, key } as Project['versions'][number]] }
}
function snap(p: Project, reason: string): Project {
  const d = dossier(p)
  if (!d || !p.concept || !p.loc) return p
  const s = { id: 'asm-' + (p.snapshots.length + 1), version: versionOf(p), at: now(), concept: p.concept, loc: p.loc, reason, budget: p.budget, dims: Object.fromEntries(Object.entries(d.dims).map(([k, v]) => [k, v.status])) }
  return { ...p, snapshots: [...p.snapshots, s] }
}
function reducer(p: Project, a: A): Project {
  switch (a.t) {
    case 'entry': return { ...p, entry: a.v }
    case 'loc': {
      if (p.loc && p.loc.parcel_id === a.loc.parcel_id && p.loc.unit_id === a.loc.unit_id) return p
      const q = snap(p, 'Antes de cambiar de local')
      // V4 · a listing belongs to one local. A barrio-level listing is linked to the first address analysed in that barrio.
      let listing = q.listing
      if (listing && listing.parcel_id && listing.parcel_id !== a.loc.parcel_id) listing = null
      else if (listing && !listing.parcel_id) listing = barrioByName(parcelById(a.loc.parcel_id)?.barrio)?.slug === listing.zone_slug ? { ...listing, parcel_id: a.loc.parcel_id } : null
      return bump({ ...q, loc: a.loc, listing }, 'Local: ' + locLabel(a.loc), 'loc')
    }
    case 'compare': return bump({ ...p, compare: a.loc }, a.loc ? 'Comparar con ' + locLabel(a.loc) : 'Comparación quitada', 'compare', false)
    case 'concept': {
      if (p.concept === a.c) return p
      if (a.c === null) return bump({ ...snap(p, 'Antes de dejar el concepto sin decidir'), concept: null }, 'Concepto: sin decidir', 'concept')
      const q = p.concept ? snap(p, `Diagnóstico de ${CONCEPTS[p.concept].short.toLowerCase()} antes de cambiar a ${CONCEPTS[a.c].short.toLowerCase()}`) : p
      return bump({ ...q, concept: a.c }, 'Concepto: ' + CONCEPTS[a.c].label, 'concept')
    }
    case 'budget': return bump({ ...p, budget: a.v }, 'Presupuesto: ' + (a.v === null ? 'no lo sé' : eur(a.v)), 'budget')
    case 'rent': return bump({ ...p, rents: { ...p.rents, [a.unit]: a.v } }, 'Alquiler: ' + (a.v === null ? 'desconocido' : eur(a.v) + '/mes'), 'rent-' + a.unit)
    case 'answers': return bump({ ...p, answers: { ...p.answers, ...a.patch } }, 'Respuesta técnica: ' + Object.keys(a.patch).map(k => ANS_LABEL[k] ?? k).join(', '), 'answers-' + Object.keys(a.patch).join())
    case 'fin': return bump({ ...p, fin: { ...p.fin, [a.c]: { ...p.fin[a.c], ...a.patch } } }, `${CONCEPTS[a.c].short}: ${Object.keys(a.patch).map(k => FIN_FIELDS.find(f => f.k === k)?.label.toLowerCase() ?? k).join(', ')}`, 'fin-' + a.c + Object.keys(a.patch).join())
    case 'finReset': return bump({ ...p, fin: { ...p.fin, [a.c]: { ...DEFAULT_FIN[a.c] } } }, `Hipótesis de ${CONCEPTS[a.c].short} restauradas`, 'finreset')
    case 'snapshot': return snap(p, a.reason)
    case 'task': {
      if (a.op === 'add' && a.task) return p.tasks.some(t => t.text === a.task!.text) ? p : { ...p, tasks: [...p.tasks, a.task] }
      if (a.op === 'toggle') return { ...p, tasks: p.tasks.map(t => t.id === a.id ? { ...t, done: !t.done } : t) }
      return { ...p, tasks: p.tasks.filter(t => t.id !== a.id) }
    }
    case 'review': return { ...p, review: a.r }
    case 'reviewStage': return p.review ? { ...p, review: { ...p.review, stage: a.stage, opinion: a.opinion === undefined ? p.review.opinion : a.opinion, trail: [...p.review.trail, { at: now(), who: a.who, what: a.what }] } } : p
    case 'order': return { ...p, order: a.o }
    case 'monitor': {
      const q = { ...p, regMonitor: { draftPublished: true, reviewer: a.reviewer, at: now() } }
      return bump(snap(q, 'Antes de publicar la versión de prueba de B1806'), 'Monitor: versión de prueba de B1806 publicada tras revisión (simulación)', 'monitor')
    }
    case 'name': return { ...p, name: a.v.slice(0, 80) }
    case 'listing': return bump({ ...p, listing: a.l }, a.l ? `Anuncio de origen: ${a.l.portal ?? a.l.host ?? 'sin enlace'}` : 'Anuncio de origen quitado', 'listing')
    case 'save': { const cur = p.saved[a.kind]; return { ...p, saved: { ...p.saved, [a.kind]: cur.includes(a.id) ? cur.filter(x => x !== a.id) : [...cur, a.id] } } }
    case 'exploreConcept': return { ...p, explore: { ...p.explore, concept: a.c } }
    case 'focusFranchise': return { ...p, explore: { ...p.explore, franchise: a.id } }
    case 'zone': return { ...p, zone: a.v ? a.v.slice(0, 80) : null }
    case 'check': {
      // a check from the checklist: create it as done the first time, then toggle
      const t = p.tasks.find(x => x.id === a.id)
      return t ? { ...p, tasks: p.tasks.map(x => x.id === a.id ? { ...x, done: !x.done } : x) } : { ...p, tasks: [...p.tasks, { id: a.id, text: a.text, done: true, from: 'comprobaciones' }] }
    }
    case 'load': return a.p
    case 'reset': return newProject()
  }
}

const KEY = 'clau-v4-project'
function load(): Project {
  try {
    const v = localStorage.getItem(KEY)
    if (v) { const p = JSON.parse(v); if (p?.schema === 'clau.project/3') { const b = newProject(); return { ...b, ...p, saved: { ...b.saved, ...(p.saved ?? {}) }, explore: { ...b.explore, ...(p.explore ?? {}) } } } }
  } catch { /* storage unavailable or corrupt: start fresh */ }
  return newProject()
}

interface Ctx { ready: boolean; p: Project; d: (a: A) => void; dos: Dossier | null; toast: (m: string) => void; msg: string | null; ai: AiState; setAi: (s: Partial<AiState>) => void; storage: boolean }
interface AiState { open: boolean; seed: string | null }
const C = createContext<Ctx>(null!)
export function StoreProvider({ children, ready = true }: { children: ReactNode; ready?: boolean }) {
  const [p, d] = useReducer(reducer, undefined, load)
  const [msg, setMsg] = useState<string | null>(null)
  const [ai, setAiS] = useState<AiState>({ open: false, seed: null })
  const [storage, setStorage] = useState(true)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(p)); setStorage(true) } catch { setStorage(false) } }, [p])
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(null), 3600); return () => clearTimeout(t) }, [msg])
  const dos = useMemo(() => { if (!ready) return null; try { return dossier(p) } catch { return null } }, [p, ready])
  const v: Ctx = { ready, p, d, dos, toast: setMsg, msg, ai, setAi: s => setAiS(o => ({ ...o, ...s })), storage }
  return <C.Provider value={v}>{children}</C.Provider>
}
export const useStore = () => useContext(C)

/** Material changes after a snapshot make it stale. */
export function staleChanges(p: Project, version: number) {
  return p.versions.filter(v => v.v > version && v.material).map(v => v.change)
}

export function useRoute(): string {
  const read = () => location.hash.replace('#', '') || 'inicio'
  const [r, set] = useState(read)
  useEffect(() => {
    // V4.1 · lists keep their place: leaving an Explorar list saves its scroll; coming back (Atrás or link) restores it
    let last = read()
    const keep = (r: string) => r.startsWith('explorar')
    const on = () => {
      const next = read()
      if (keep(last)) try { sessionStorage.setItem('clau.scroll.' + last, String(Math.round(scrollY))) } catch { /* private mode */ }
      last = next; set(next)
      const y = keep(next) ? Number((() => { try { return sessionStorage.getItem('clau.scroll.' + next) } catch { return null } })() ?? 0) : 0
      window.scrollTo(0, 0)
      requestAnimationFrame(() => { if (y) window.scrollTo(0, y); document.getElementById('main')?.focus({ preventScroll: true }) })
    }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return r
}
export const go = (r: string) => { location.hash = r }
