import { useEffect, useRef, useState, type ReactNode } from 'react'
import { CONCEPTS, isConcept, type ConceptId } from '../data/model'
import { MARKET_YEAR } from '../data/census'
import { recommend } from '../engine/recommend'
import { priceOf } from '../data/launch'
import { analyze_catchment_area, check_activity_feasibility, dossier, estimate_business_viability, get_location_history, get_regulations, rentFor, STATUS, DIM_LABEL, type DimKey, ToolError } from '../engine/tools'
import type { FinHyp } from '../engine/finance'
import { eur, num, useStore } from '../store'

type Proposal = { label: string; apply: () => void }
type Msg = { who: 'user' | 'clau'; text?: string; body?: ReactNode; tools?: string[]; proposal?: Proposal; ai?: boolean }
const QUICK = ['¿Qué me falta saber antes de firmar?', '¿Por qué la licencia sale como datos insuficientes?', '¿Cómo está la competencia?', '¿Y si fuera restaurante?']
const COVERAGE = 'Sin IA entiendo preguntas sobre: lo que falta antes de firmar, B1806 o licencias, la historia del local, clientes y equilibrio, competencia, cambiar de concepto (cafetería, brunch, restaurante), qué servicio te conviene, y «¿y con N clientes?», «ticket de N €» o «presupuesto de N €».'

type Sample = ((input: string, opts?: Record<string, unknown>) => Promise<{ text: string }>) | null
declare global { interface Window { claude?: { use?: (n: string) => Promise<unknown> } } }

export function Assistant() {
  const { p, d, dos, ai, setAi, toast } = useStore()
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [q, setQ] = useState('')
  const [sample, setSample] = useState<Sample>(null)
  const [mode, setMode] = useState<'det' | 'ai'>('det')
  const [busy, setBusy] = useState(false)
  const ctl = useRef<AbortController | null>(null)
  const end = useRef<HTMLDivElement>(null)
  const inp = useRef<HTMLInputElement>(null)
  useEffect(() => { let on = true; window.claude?.use?.('sample').then(s => { if (on && typeof s === 'function') setSample(() => s as Sample) }).catch(() => {}); return () => { on = false } }, [])
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [msgs])
  useEffect(() => { if (ai.open) setTimeout(() => inp.current?.focus(), 50) }, [ai.open])
  useEffect(() => { if (ai.open && ai.seed) { const q0 = ai.seed; setAi({ seed: null }); setTimeout(() => askRef.current?.(q0), 0) } }, [ai.open, ai.seed]) // eslint-disable-line react-hooks/exhaustive-deps
  const askRef = useRef<((t: string) => void) | null>(null)
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape' && ai.open) setAi({ open: false }) }; addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [ai.open, setAi])
  if (!ai.open) return null
  if (!p.loc || !p.concept || !dos) return null
  const loc = p.loc, concept = p.concept, D = dos

  const say = (m: Msg) => setMsgs(x => [...x, m])
  const confirmMsg = (label: string, apply: () => void) => ({ label, apply })

  function deterministic(text: string): Msg {
    const s = text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    const n = (re: RegExp) => { const m = s.match(re); return m ? Number(m[1].replace(',', '.')) : null }
    const nClients = n(/(\d+[.,]?\d*)\s*clientes/), nTicket = n(/ticket[^\d]*(\d+[.,]?\d*)/) ?? n(/(\d+[.,]?\d*)\s*(?:€|euros)\s*(?:de\s*)?ticket/), nBudget = n(/presupuesto[^\d]*(\d[\d.]*)/)
    const targetConcept: ConceptId | null = /restaurante/.test(s) ? 'restaurante' : /brunch/.test(s) ? 'cafe_brunch' : /cafeteria|sin cocina/.test(s) ? 'cafe_sin_cocina' : null
    if (nClients !== null || nTicket !== null) {
      const params: Partial<FinHyp> = {}
      if (nClients !== null) params.clients_day = nClients
      if (nTicket !== null) params.ticket_gross = nTicket
      const r = estimate_business_viability({ concept_id: concept, rent: rentFor(p, loc.unit_id).rent, budget: p.budget, params }, p.fin[concept])
      if (!r.ok) return { who: 'clau', text: 'No puedo calcularlo: ' + r.errors.map(e => e.message).join(' '), tools: ['estimate_business_viability'] }
      const b = r.scenarios[1]
      return { who: 'clau', tools: ['estimate_business_viability'], text: `Con ${nClients !== null ? num(nClients) + ' clientes al día' : ''}${nClients !== null && nTicket !== null ? ' y ' : ''}${nTicket !== null ? 'un ticket de ' + nTicket + ' € con IVA' : ''}, el escenario base da ${eur(b.revenue_net)} de ventas netas y un resultado operativo simplificado de ${eur(b.operating_result)} al mes. El equilibrio sigue en ${r.breakeven.clients_day ?? 'no alcanzable'} clientes/día. Es una simulación: tu proyecto no ha cambiado.`,
        proposal: confirmMsg('Aplicar estas hipótesis al proyecto', () => d({ t: 'fin', c: concept, patch: params })) }
    }
    if (nBudget !== null && Number.isFinite(nBudget)) return { who: 'clau', text: `¿Cambio el presupuesto del proyecto a ${eur(nBudget)}? Afecta a la dimensión financiera.`, proposal: confirmMsg(`Cambiar presupuesto a ${eur(nBudget)}`, () => d({ t: 'budget', v: nBudget })) }
    if (targetConcept && targetConcept !== concept && /(si fuera|y si|cambiar|cambia|comparar|pasar a|que tal)/.test(s)) {
      const o = dossier(p, loc, targetConcept)!
      const diff = (Object.keys(o.dims) as DimKey[]).filter(k => o.dims[k].status !== D.dims[k].status).map(k => `${DIM_LABEL[k]}: ${STATUS[D.dims[k].status].label} → ${STATUS[o.dims[k].status].label}`)
      return { who: 'clau', tools: ['check_activity_feasibility', 'analyze_catchment_area', 'estimate_business_viability'],
        text: `Como ${CONCEPTS[targetConcept].label.toLowerCase()}: ${diff.length ? diff.join('; ') + '.' : 'los cuatro estados no cambian.'} ${o.feas.rules.filter(r => r.status === 'a_investigar').length} preguntas abiertas. ${o.fin.ok ? `Equilibrio con hipótesis de ejemplo: ${o.fin.breakeven.clients_day ?? '—'} clientes/día; inversión ${eur(o.fin.investment.total)}.` : ''} Si cambias, el diagnóstico actual se guarda y queda marcado para revisión.`,
        proposal: confirmMsg(`Cambiar el concepto a ${CONCEPTS[targetConcept].label}`, () => d({ t: 'concept', c: targetConcept })) }
    }
    if (/recomiend|contratar|\bpack|precio|cuanto cuesta|servicio|consultor|ayuda profesional|\bplanes\b|que me ofreces/.test(s)) {
      const r = recommend(p, D)
      return { who: 'clau', text: `Por lo que falta en tu proyecto: ${r.map(x => { const pr = priceOf(x.offer); return `${x.offer.name} (${pr.numeric ? pr.final + ' IVA incl.' : pr.final}): ${x.why}` }).join(' ')} Todo el análisis, también los avisos críticos, sigue siendo gratis. Detalles en «Servicios».` }
    }
    if (/firmar|falta|saber|riesgo|antes de/.test(s)) return { who: 'clau', tools: ['check_activity_feasibility', 'get_location_history'], text: `Antes de firmar: ${D.critical.map(r => r.title + ' (' + STATUS[r.status].label.toLowerCase() + ')').join('; ')}. Próxima acción: ${D.next.text}` }
    if (/b1806|norma|licencia|plan de usos|titularidad|legal|permit/.test(s)) {
      const r = get_regulations({ location_id: loc.parcel_id, concept_id: concept }, p.regMonitor)
      const rule = check_activity_feasibility({ location_id: loc.parcel_id, unit_id: loc.unit_id, concept_id: concept, answers: p.answers }).rules.filter(x => x.dimension === 'regulatoria')
      return { who: 'clau', tools: ['get_regulations', 'check_activity_feasibility'], text: `${rule.map(x => `${x.title}: ${STATUS[x.status].label}. ${x.text}`).join(' ')} Fuente: ${r.source}.` }
    }
    if (/historia|antes|paso|hubo|anterior|cerro/.test(s)) {
      const h = get_location_history({ location_id: loc.parcel_id, unit_id: loc.unit_id })
      return { who: 'clau', tools: ['get_location_history'], text: h.observations.map(o => `${o.year}: ${o.text}`).join(' ') + ' ' + h.caveats.slice(0, 2).join(' ') }
    }
    if (/cliente|equilibrio|numeros|rentab|vale la pena|dinero|gana/.test(s)) {
      const r = D.fin
      return { who: 'clau', tools: ['estimate_business_viability'], text: r.ok ? `Con tus hipótesis necesitas ${r.breakeven.clients_day ?? 'un margen positivo para tener'} clientes al día para cubrir ${eur(r.fixed_month)} de costes fijos. Base: ${eur(r.scenarios[1].operating_result)}/mes; conservador: ${eur(r.scenarios[0].operating_result)}/mes. ${D.rent.example ? 'El alquiler es de ejemplo.' : ''} Resultado operativo simplificado, no beneficio neto.` : 'Hay hipótesis no válidas en Finanzas.' }
    }
    if (/competen|mercado|zona|barrio|vecin|entorno/.test(s)) {
      const m = analyze_catchment_area({ location_id: loc.parcel_id, concept_id: concept, year: MARKET_YEAR, radius_m: 200 })
      return { who: 'clau', tools: ['analyze_catchment_area'], text: `En el censo ${MARKET_YEAR}, a ≤200 m en línea recta: ${m.direct_competitors ?? '—'} competidores directos, ${m.complementary ?? '—'} complementarios y ${m.vacant} locales vacíos de ${m.observed} observados. Más cercanos: ${m.nearest.slice(0, 3).map(x => `${x.name ?? 'sin nombre'} (${x.distance_m} m)`).join(', ') || 'ninguno'}. ${m.demand_note}` }
    }
    if (targetConcept === concept) return { who: 'clau', text: `Ya estás analizando ${CONCEPTS[concept].label.toLowerCase()}.` }
    return { who: 'clau', text: 'No he entendido la pregunta en modo sin IA. ' + COVERAGE }
  }

  async function askAI(text: string) {
    if (!sample) return
    setBusy(true); ctl.current = new AbortController()
    const idx = msgs.length + 1
    say({ who: 'clau', text: 'Pensando…', ai: true, tools: [] })
    const used: string[] = []
    const upd = (m: Partial<Msg>) => setMsgs(x => x.map((y, i) => i === idx ? { ...y, ...m } : y))
    const wrap = (name: string, description: string, inputSchema: object, fn: (i: Record<string, unknown>) => unknown) => ({ name, description, inputSchema, execute: async (i: Record<string, unknown>) => { used.push(name); upd({ tools: [...used] }); try { return fn(i ?? {}) } catch (e) { return { error: e instanceof ToolError ? e.message : 'error' } } } })
    const L = { location_id: loc.parcel_id, unit_id: loc.unit_id }
    const tools = [
      wrap('get_location_history', 'Historial del censo de la parcela actual.', { type: 'object', properties: {} }, () => get_location_history(L)),
      wrap('get_regulations', 'Normas asociadas a la parcela actual.', { type: 'object', properties: { concept_id: { type: 'string', enum: Object.keys(CONCEPTS) } } }, i => get_regulations({ location_id: loc.parcel_id, concept_id: i.concept_id ?? concept }, p.regMonitor)),
      wrap('analyze_catchment_area', 'Oferta observada alrededor. year 2016|2019|2022|2024, radius_m 25–200.', { type: 'object', properties: { concept_id: { type: 'string', enum: Object.keys(CONCEPTS) }, year: { type: 'number' }, radius_m: { type: 'number' } } }, i => { const r = analyze_catchment_area({ location_id: loc.parcel_id, concept_id: i.concept_id ?? concept, year: i.year ?? MARKET_YEAR, radius_m: i.radius_m ?? 200 }); return { ...r, points: undefined } }),
      wrap('check_activity_feasibility', 'Motor de reglas determinista para un concepto en el local actual.', { type: 'object', properties: { concept_id: { type: 'string', enum: Object.keys(CONCEPTS) } } }, i => check_activity_feasibility({ ...L, concept_id: i.concept_id ?? concept, answers: p.answers }, p.regMonitor)),
      wrap('estimate_business_viability', 'Simulación financiera. params opcionales: ticket_gross, clients_day, margin_pct, other_fixed.', { type: 'object', properties: { concept_id: { type: 'string', enum: Object.keys(CONCEPTS) }, params: { type: 'object' } } }, i => { const c = isConcept(i.concept_id) ? i.concept_id : concept; return estimate_business_viability({ concept_id: i.concept_id ?? concept, rent: rentFor(p, loc.unit_id).rent, budget: p.budget, params: i.params as Partial<FinHyp> }, p.fin[c]) }),
      wrap('propose_project_change', 'Propone cambiar el concepto o el presupuesto del proyecto. NO lo aplica: la persona debe confirmarlo.', { type: 'object', properties: { concept_id: { type: 'string', enum: Object.keys(CONCEPTS) }, budget: { type: 'number' } } }, i => {
        if (isConcept(i.concept_id)) { const c = i.concept_id; upd({ proposal: confirmMsg(`Cambiar el concepto a ${CONCEPTS[c].label}`, () => d({ t: 'concept', c })) }); return { status: 'pendiente_de_confirmacion' } }
        if (typeof i.budget === 'number' && i.budget >= 0) { const b = i.budget; upd({ proposal: confirmMsg(`Cambiar presupuesto a ${eur(b)}`, () => d({ t: 'budget', v: b })) }); return { status: 'pendiente_de_confirmacion' } }
        return { error: 'Propuesta no válida' }
      }),
    ]
    const ctx = { local: D.parcel.label, ficticio: D.parcel.fictional, unidad: D.unit.label, concepto: D.concept.label, presupuesto: p.budget, estados: Object.fromEntries(Object.entries(D.dims).map(([k, v]) => [k, STATUS[v.status].label])), respuestas: p.answers }
    const prompt = `Eres el asistente de Clau (Commercial Location Intelligence, Barcelona). Responde en español, claro y prudente, máximo 160 palabras, sin tablas.
Usa las herramientas para cualquier dato y cita la fuente y el año. No inventes normas ni cifras. Los estados por dimensión los decide el motor de reglas: no los cambies ni los contradigas. «Datos insuficientes» no es aprobación ni prohibición. Nunca digas que algo está autorizado. Distingue hechos observados de hipótesis. Si propones un cambio de concepto o presupuesto, usa propose_project_change: la persona lo confirmará. Si preguntan por servicios de pago, solo existen Location Report (361,79 € IVA incl.), Expert Review (presupuesto cerrado) y, bajo petición, Clau Find y Clau Acquire; no menciones otros ni digas que el análisis gratuito tiene límites.
Contexto del proyecto: ${JSON.stringify(ctx)}
Pregunta: «${text.slice(0, 600)}»`
    try {
      await sample(prompt, { tools, signal: ctl.current.signal, cache: false, onText: ({ text: t }: { text: string }) => upd({ text: t }) })
    } catch (e) {
      const err = e as { code?: string; text?: string }
      if (err.code === 'not_granted' || err.code === 'sampling_disabled' || err.code === 'not_declared') { setSample(null); setMode('det'); upd({ ai: false, ...deterministic(text), text: 'Claude no está disponible en esta vista. Respuesta del modo sin IA: ' + deterministic(text).text }) }
      else if (err.code !== 'cancelled') upd({ text: (err.text ? err.text + '\n\n' : '') + (err.code === 'rate_limited' ? 'Demasiadas consultas seguidas. Prueba en un momento.' : 'La consulta se interrumpió.') })
    } finally { setBusy(false) }
  }

  const ask = (text: string) => {
    const t = text.trim(); if (!t || busy) return
    say({ who: 'user', text: t }); setQ('')
    if (mode === 'ai' && sample) void askAI(t)
    else say(deterministic(t))
  }
  askRef.current = ask
  return (
    <aside className="assistant" role="dialog" aria-modal="false" aria-label="Asistente de Clau">
      <header>
        <div><b>Preguntas sobre este análisis</b><small>{D.parcel.label} · {D.concept.short}</small></div>
        <button className="link" onClick={() => setAi({ open: false })} aria-label="Cerrar asistente">Cerrar</button>
      </header>
      <div className="seg sm" role="group" aria-label="Modo del asistente">
        <button aria-pressed={mode === 'det'} onClick={() => setMode('det')}>Sin IA (determinista)</button>
        <button aria-pressed={mode === 'ai'} onClick={() => sample ? setMode('ai') : toast('Claude no está disponible en esta vista')} disabled={!sample} title={sample ? undefined : 'No disponible en el HTML independiente'}>Con Claude</button>
      </div>
      <div className="msgs" aria-live="polite">
        {msgs.length === 0 && <p className="small muted">{mode === 'ai' ? 'Claude lee tu proyecto y consulta las mismas seis herramientas. No puede cambiar los estados del motor de reglas.' : COVERAGE}</p>}
        {msgs.map((m, i) => (
          <div key={i} className={'msg ' + m.who}>
            {m.ai && <span className="ai-tag">Respuesta de Claude · los estados los decide el motor de reglas</span>}
            <p>{m.text}</p>
            {m.tools && m.tools.length > 0 && <small className="muted">Consultado: {m.tools.join(', ')}</small>}
            {m.proposal && <div className="proposal"><span>¿Aplicar al proyecto?</span><button className="btn sm" onClick={() => { m.proposal!.apply(); setMsgs(x => x.map((y, j) => j === i ? { ...y, proposal: undefined, text: (y.text ?? '') + ' ✓ Aplicado.' } : y)); toast('Proyecto actualizado') }}>{m.proposal.label}</button><button className="link sm" onClick={() => setMsgs(x => x.map((y, j) => j === i ? { ...y, proposal: undefined } : y))}>No</button></div>}
          </div>
        ))}
        <div ref={end} />
      </div>
      <div className="quick">{QUICK.map(x => <button key={x} className="chip" onClick={() => ask(x)} disabled={busy}>{x}</button>)}</div>
      <form className="ask-row" onSubmit={e => { e.preventDefault(); ask(q) }}>
        <label htmlFor="askq" className="sr">Tu pregunta</label>
        <input id="askq" ref={inp} value={q} onChange={e => setQ(e.target.value)} placeholder="Escribe tu pregunta" maxLength={600} />
        {busy ? <button type="button" className="btn ghost" onClick={() => ctl.current?.abort()}>Detener</button> : <button className="btn" type="submit">Enviar</button>}
      </form>
    </aside>
  )
}
