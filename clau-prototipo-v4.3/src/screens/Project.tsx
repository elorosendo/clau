import { useEffect, useState } from 'react'
import { LAYERS, OFFERS, offerById, type Layer, type Offer } from '../data/offer'
import { LAUNCH_CORE, ON_REQUEST, inLaunch, isCore, isOnRequest, launchOffers, priceOf } from '../data/launch'
import { recommend } from '../engine/recommend'
import { CONCEPTS, parcelById } from '../data/model'
import { buildExport, reportText } from '../engine/export'
import { newProject, versionOf, type Order, type ReviewRequest } from '../engine/project'
import { checkKey, checks, firstSentence, owner, preliminary } from '../engine/answer'
import { DIM_LABEL, STATUS, dossier, flash_insight, type DimKey } from '../engine/tools'
import { StaleBanner } from '../components/Shell'
import { Badge, Btn, Empty } from '../components/ui'
import { eur, fmtTime, locLabel, staleChanges, useStore } from '../store'
import { LAST, barrioBySlug, fmt } from '../data/barrios'
import { franchiseById } from '../data/franchises'
import { MATCH, matchFranchise } from '../engine/match'
import { Ill, KIT_BG, SERVICE_ILL } from '../components/Kit'

const needProject = (ok: boolean) => ok ? null : <main id="main" tabIndex={-1} className="band"><Empty title="Aún no hay proyecto" text="Busca un barrio, una dirección o pega un anuncio. Lo que guardes aparecerá aquí, solo en este navegador." to="inicio" cta="Empezar a buscar" /></main>

/* V3.3 · Mis proyectos: current project, the one next action, saved locations and pending checks.
   History, versions, exports, reviews and orders only appear when they exist or are asked for. */
export function Workspace() {
  const { p, d, dos } = useStore()
  const [task, setTask] = useState('')
  const hasSaved = p.saved.barrios.length + p.saved.franquicias.length > 0
  if (!p.loc && p.entry !== 'idea' && !hasSaved) return needProject(false)
  const pending = dos ? checks(dos).filter(r => !p.tasks.find(t => t.id === checkKey(dos.parcel.id, r.id))?.done) : []
  const own = p.tasks.filter(t => !t.id.startsWith('chk:'))
  const cmpDos = p.compare && p.concept ? dossier(p, p.compare, p.concept) : null
  return (
    <main id="main" tabIndex={-1} className="band ws">
      <div className="ws-head">
        <h1 className="kicker ws-h1">Mis proyectos</h1>
        <label htmlFor="pname" className="sr">Nombre del proyecto</label>
        <input id="pname" className="h1input" value={p.name} onChange={e => d({ t: 'name', v: e.target.value })} />
        <p className="muted small">{p.loc ? `${locLabel(p.loc).split(' · ')[0]} · ${p.concept ? CONCEPTS[p.concept].label.toLowerCase() : 'concepto sin decidir'}` : `Sin local todavía · ${p.concept ? CONCEPTS[p.concept].label.toLowerCase() : 'concepto sin decidir'}${p.zone ? ` · zona: ${p.zone}` : ''}`} · guardado en este navegador</p>
      </div>
      <StaleBanner />
      <section className="next ws-next" aria-label="Lo más importante ahora">
        <p className="kicker">Lo más importante ahora</p>
        {dos ? <><p className="next-t">{dos.next.title}</p><p>{dos.next.text}</p>
          <div className="row"><Btn kind="warm" to="pasaporte">Continuar análisis</Btn><Btn kind="ghost" to="comparar">Comparar otro local</Btn></div></>
          : p.loc ? <><p className="next-t">Decide qué quieres abrir</p><p>Con el concepto, el análisis calcula normas, técnica y números.</p><div className="row"><Btn kind="warm" to="pasaporte">Continuar análisis</Btn></div></>
            : <><p className="next-t">Encuentra un local que cumpla los criterios</p><p>Cuando tengas una dirección, analízala gratis. Si quieres ayuda, Clau Find se ofrece bajo petición.</p><div className="row"><Btn kind="warm" to="analizar">Analizar una dirección</Btn><Btn kind="ghost" to="idea">Ver qué buscar</Btn></div></>}
      </section>
      <div className="ws-grid">
        {p.loc && <section className="panel">
          <h2>Locales guardados</h2>
          <ul className="locs">
            <li><a href="#pasaporte"><b>{locLabel(p.loc).split(' · ')[0]}</b></a><span className="small muted">{dos ? preliminary(dos).headline : 'Concepto sin decidir'}</span></li>
            {p.compare && <li><a href="#comparar"><b>{locLabel(p.compare).split(' · ')[0]}</b></a><span className="small muted">{cmpDos ? preliminary(cmpDos).headline : 'En comparación'}</span></li>}
          </ul>
          {!p.compare && <p className="small"><a href="#comparar">Añadir otro local para comparar</a></p>}
        </section>}
        <section className="panel">
          <h2>Comprobaciones pendientes</h2>
          {!dos ? <p className="muted small">Aparecerán cuando analices un local con un concepto.</p> : pending.length === 0 ? <p className="small ok">Has marcado todas las comprobaciones.</p> :
            <ul className="tasks">{pending.slice(0, 5).map(r => <li key={r.id}><label><input type="checkbox" checked={false} onChange={() => d({ t: 'check', id: checkKey(dos.parcel.id, r.id), text: `${r.title} (${dos.parcel.label})` })} /> <span><b>{r.title}</b><small className="muted"> · {owner(r)}</small></span></label></li>)}</ul>}
          {dos && <p className="small"><a href="#comprobar">Ver todas las comprobaciones ({checks(dos).length})</a></p>}
          {own.length > 0 && <ul className="tasks">{own.map(t => <li key={t.id}><label><input type="checkbox" checked={t.done} onChange={() => d({ t: 'task', op: 'toggle', id: t.id })} /> <span className={t.done ? 'done' : ''}>{t.text}</span></label><button className="link sm" onClick={() => d({ t: 'task', op: 'drop', id: t.id })} aria-label={'Quitar ' + t.text}>Quitar</button></li>)}</ul>}
          <form className="add-task" onSubmit={e => { e.preventDefault(); if (task.trim()) { d({ t: 'task', op: 'add', task: { id: 't' + Date.now(), text: task.trim().slice(0, 200), done: false } }); setTask('') } }}>
            <label htmlFor="newtask" className="sr">Añadir una tarea propia</label>
            <input id="newtask" value={task} onChange={e => setTask(e.target.value)} placeholder="Añadir una tarea propia, p. ej. pedir nota simple" />
          </form>
        </section>
      </div>
      {hasSaved && <div className="ws-grid">
        {p.saved.barrios.length > 0 && <section className="panel">
          <h2>Barrios guardados</h2>
          <ul className="locs">{p.saved.barrios.map(sl => { const b = barrioBySlug(sl); return b && <li key={sl}><a href={'#barrio-' + sl}><b>{b.name}</b></a><span className="small muted">{fmt(b.years[LAST].total)} locales en {LAST} · {b.district}</span></li> })}</ul>
        </section>}
        {p.saved.franquicias.length > 0 && <section className="panel">
          <h2>Franquicias guardadas</h2>
          <ul className="locs">{p.saved.franquicias.map(id => { const f = franchiseById(id); const m = p.loc ? matchFranchise(p, id) : null; return f && <li key={id}><a href={'#franquicia-' + id}><b>{f.name}</b></a><span className="small muted">Ficticia{m ? ` · ${MATCH[m.state].label.toLowerCase()} con ${locLabel(p.loc).split(' · ')[0]}` : ''}</span></li> })}</ul>
        </section>}
      </div>}
      {(p.review || p.order) && <section className="panel">
        <h2>En curso</h2>
        {p.review && p.review.stage !== 'borrador' && <p>Revisión técnica {p.review.id}: <b>{STAGE[p.review.stage].toLowerCase()}</b> (simulación). <a href="#revision">Ver</a>{p.review.trail.find(t => /^Asignada a /.test(t.what)) ? ` · ${p.review.trail.find(t => /^Asignada a /.test(t.what))!.what.replace('Asignada a ', 'Técnico asignado: ')}` : ''}</p>}
        {p.order && <p>{p.order.kind === 'propuesta' ? 'Solicitud de propuesta' : 'Solicitud'} {p.order.id}: {offerById(p.order.plan)?.name} (simulada, sin cobro). <button className="link sm" onClick={() => d({ t: 'order', o: null })}>Cancelar</button></p>}
      </section>}
      <details className="panel ws-more">
        <summary>Historial, versiones y exportación</summary>
        <div className="ws-grid">
          <section>
            <h3>Análisis guardados</h3>
            {p.snapshots.length === 0 ? <p className="muted small">Ninguno todavía.</p> :
              <ul className="snaps">{[...p.snapshots].reverse().map(s => { const ch = staleChanges(p, s.version); return (
                <li key={s.id}><b>v{s.version} · {CONCEPTS[s.concept].short}</b> <span className="muted small">{fmtTime(s.at)} · {s.reason}</span>
                  <div className="row">{Object.entries(s.dims).map(([k, v]) => <span key={k} className="small">{DIM_LABEL[k as DimKey]}: {STATUS[v as keyof typeof STATUS].label}</span>)}</div>
                  {ch.length > 0 ? <p className="stale-inline">Necesita revisión: {ch.slice(-3).join(' · ')}</p> : <p className="small ok">Al día</p>}</li>) })}</ul>}
            {dos && <Btn kind="quiet" onClick={() => d({ t: 'snapshot', reason: 'Guardado manual' })}>Guardar el análisis actual</Btn>}
          </section>
          <section>
            <h3>Versiones</h3>
            <ol className="versions">{[...p.versions].reverse().slice(0, 14).map(v => <li key={v.v + v.at}><b>v{v.v}</b> {v.change} <span className="muted small">{fmtTime(v.at)}</span></li>)}</ol>
            {dos && <p className="small"><a href="#informe">Exportar informe o JSON</a> · <a href="#escenarios">Comparar conceptos</a></p>}
          </section>
        </div>
      </details>
    </main>
  )
}

const embedded = (() => { try { return window.self !== window.top } catch { return true } })()
export function Report() {
  const { p, dos, toast } = useStore()
  const [view, setView] = useState<'informe' | 'json'>('informe')
  const none = needProject(!!(p.loc && dos)); if (none || !dos) return none
  const json = JSON.stringify(buildExport(p), null, 2)
  const txt = reportText(p)
  const copy = async (s: string) => { try { await navigator.clipboard.writeText(s); toast('Copiado') } catch { toast('No se pudo copiar: selecciona el texto a mano') } }
  const download = (s: string, name: string, type: string) => { try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([s], { type })); a.download = name; a.click(); toast('Descarga iniciada') } catch { toast('Descarga no disponible aquí: usa Copiar') } }
  return (
    <main id="main" tabIndex={-1}>
      <section className="band report">
        <p className="kicker"><a href="#proyecto">← Mis proyectos</a></p>
        <h1>Informe del proyecto</h1>
        <p className="lead">El informe y el JSON salen del mismo estado que ves en pantalla (v{versionOf(p)}). Sin datos personales.</p>
        <div className="seg" role="tablist" aria-label="Formato"><button role="tab" aria-selected={view === 'informe'} onClick={() => setView('informe')}>Informe legible</button><button role="tab" aria-selected={view === 'json'} onClick={() => setView('json')}>JSON</button></div>
        {view === 'informe' ? (
          <article className="doc">
            <p className="kicker">Location Passport · v{versionOf(p)} · {new Date().toLocaleDateString('es-ES')}</p>
            <h2>{dos.parcel.label}{dos.parcel.fictional ? ' (ficticio)' : ''}</h2>
            <p>{dos.unit.label} · {dos.concept.label} · presupuesto {p.budget === null ? 'no indicado' : eur(p.budget)}</p>
            <table className="tbl stack"><thead><tr><th>Dimensión</th><th>Estado</th><th>Por qué</th></tr></thead><tbody>{(Object.keys(dos.dims) as DimKey[]).map(k => <tr key={k}><td>{DIM_LABEL[k]}</td><td><Badge s={dos.dims[k].status} small /></td><td>{dos.dims[k].text}</td></tr>)}</tbody></table>
            <h3>Antes de firmar</h3><ul>{dos.critical.map(r => <li key={r.id}><b>{r.title}.</b> {r.next}</li>)}</ul>
            <h3>Reglas evaluadas</h3><ul>{dos.feas.rules.map(r => <li key={r.id}><code>{r.id}</code> · {STATUS[r.status].label}: {r.text}</li>)}</ul>
            <h3>Próxima acción</h3><p>{dos.next.title}. {dos.next.text}</p>
            {dos.fin.ok && <><h3>Finanzas (hipótesis)</h3><p>Equilibrio: {dos.fin.breakeven.clients_day ?? 'no alcanzable'} clientes/día. Inversión total: {eur(dos.fin.investment.total)}. Resultado operativo simplificado, escenario base: {eur(dos.fin.scenarios[1].operating_result)}/mes. No es beneficio neto.</p></>}
            <p className="small muted">Prototipo. No es una licencia, autorización municipal ni parecer técnico. Fuentes: Catastro, Cens de locals en planta baixa (Open Data BCN, CC BY 4.0), informe urbanístico sin valor normativo, consultados el 08/12/2026.</p>
            <div className="row"><Btn onClick={() => copy(txt)}>Copiar informe en texto</Btn>{!embedded && <Btn kind="ghost" onClick={() => download(txt, 'clau-informe.txt', 'text/plain')}>Descargar .txt</Btn>}</div>
          </article>
        ) : (
          <div>
            <div className="row"><Btn onClick={() => copy(json)}>Copiar JSON</Btn>{!embedded && <Btn kind="ghost" onClick={() => download(json, 'clau-proyecto.json', 'application/json')}>Descargar .json</Btn>}<span className="small muted">{(json.length / 1024).toFixed(1)} KB · esquema clau.export/3</span></div>
            <pre className="json" tabIndex={0} aria-label="JSON del proyecto">{json}</pre>
          </div>
        )}
      </section>
    </main>
  )
}

const SCOPES = [['humos', 'Salida de humos y ventilación'], ['licencia', 'Situación de licencia y titularidad'], ['accesibilidad', 'Accesibilidad y aseos'], ['aforo', 'Aforo y evacuación'], ['instalaciones', 'Instalaciones eléctricas y de gas'], ['uso', 'Uso urbanístico y B1806']] as const
export function Review() {
  const { p, d, dos, toast } = useStore()
  const [scope, setScope] = useState<string[]>(['humos', 'licencia', 'uso'])
  const [note, setNote] = useState('')
  const none = needProject(!!(p.loc && dos)); if (none || !dos) return none
  const r = p.review
  const gaps = dos.open.map(x => x.title)
  const docs = ['Licencia o comunicación de actividad anterior', 'Nota simple del Registro', 'Plano del local acotado', 'Boletín eléctrico o última factura', 'Fotos de patio, cubierta y conductos']
  const submit = () => {
    const req: ReviewRequest = { id: 'rev-' + Date.now().toString(36), stage: 'solicitada', created: new Date().toISOString(), version: versionOf(p), concept: dos.concept.id, loc: p.loc!, scope, gaps, documents: docs, note: note.slice(0, 600), trail: [{ at: new Date().toISOString(), who: 'Tú', what: `Solicitud enviada (simulada) sobre v${versionOf(p)}` }], opinion: null }
    d({ t: 'review', r: req }); d({ t: 'snapshot', reason: 'Solicitud de revisión técnica' }); toast('Solicitud registrada. No se ha enviado a nadie: es una simulación.')
  }
  return (
    <main id="main" tabIndex={-1}>
      <section className="band review">
        <p className="kicker"><a href="#pasaporte">← {dos.parcel.label} · {dos.concept.short.toLowerCase()}</a></p>
        <h1>Revisión técnica</h1>
        <p className="lead">Un técnico colegiado revisa lo que Clau no puede verificar desde fuentes públicas. Su parecer es profesional, no una autorización municipal.</p>
        <StaleBanner />
        {r && r.stage !== 'borrador' ? (
          <div className="panel">
            <h2>Solicitud {r.id}</h2>
            <ol className="stages">{(['solicitada', 'asignada', 'en_revision', 'emitida'] as const).map(s => <li key={s} className={stageIdx(r.stage) >= stageIdx(s) ? 'on' : ''}>{STAGE[s]}</li>)}</ol>
            <p>Sobre la versión v{r.version} del proyecto · {CONCEPTS[r.concept].label} · {locLabel(r.loc)}</p>
            <p><b>Alcance:</b> {r.scope.map(s => SCOPES.find(x => x[0] === s)?.[1]).join(', ')}</p>
            {r.opinion && <div className="opinion"><h3>Parecer emitido</h3><p><b>{r.opinion.verdict === 'favorable_condiciones' ? 'Favorable con condiciones' : r.opinion.verdict === 'desfavorable' ? 'Desfavorable' : 'No concluyente'}</b> · {r.opinion.date} · v{r.opinion.version}</p><p>{r.opinion.conditions}</p><p className="small muted">Parecer profesional simulado. No sustituye la licencia ni la comunicación al Ajuntament.</p></div>}
            <h3>Trazabilidad</h3><ol className="versions">{r.trail.map((t, i) => <li key={i}><b>{t.who}</b> {t.what} <span className="muted small">{fmtTime(t.at)}</span></li>)}</ol>
            <p className="small muted">Para simular el lado del técnico, abre el <a href="#pro">área profesional</a>.</p>
            <button className="link" onClick={() => d({ t: 'review', r: null })}>Retirar la solicitud</button>
          </div>
        ) : (
          <div className="rev-grid">
            <div className="panel">
              <fieldset className="choice"><legend>¿Qué quieres que revise?</legend>
                <div className="opts checks">{SCOPES.map(([k, l]) => <label key={k} className={'opt' + (scope.includes(k) ? ' on' : '')}><input type="checkbox" checked={scope.includes(k)} onChange={() => setScope(scope.includes(k) ? scope.filter(x => x !== k) : [...scope, k])} /><span><b>{l}</b></span></label>)}</div>
              </fieldset>
              <label htmlFor="rnote">Algo que el técnico deba saber (opcional, sin datos personales)</label>
              <textarea id="rnote" value={note} onChange={e => setNote(e.target.value)} rows={3} maxLength={600} />
              <div className="row"><Btn kind="warm" onClick={submit} disabled={!scope.length}>Solicitar presupuesto técnico (simulado)</Btn>{!scope.length && <span className="err small">Elige al menos un alcance.</span>}</div>
              <p className="small muted">No se envía nada ni se cobra: primero recibirías un presupuesto cerrado. <a href="#servicios-expert">Qué incluye Expert Review</a>.</p>
            </div>
            <div className="panel">
              <h3>Lagunas que se incluyen</h3><ul className="plain small">{gaps.map(g => <li key={g}>{g}</li>)}</ul>
              <h3>Documentos que conviene tener</h3><ul className="plain small">{docs.map(g => <li key={g}>{g}</li>)}</ul>
              <p className="small muted">No subas documentos personales aquí: este prototipo no guarda archivos.</p>
            </div>
          </div>
        )}
      </section>
    </main>
  )
}
export const STAGE: Record<string, string> = { borrador: 'Borrador', solicitada: 'Solicitada', asignada: 'Asignada', en_revision: 'En revisión', emitida: 'Parecer emitido', devuelta: 'Devuelta' }
const stageIdx = (s: string) => ['solicitada', 'asignada', 'en_revision', 'emitida'].indexOf(s)

/* ---------- V3.3 · Servicios: three offers at launch, two on request, the rest out of the journey ---------- */
const NEEDS_LOC = ['report', 'expert', 'acquire']
const CTA: Record<string, string> = { explore: 'Ver análisis gratis', report: 'Solicitar informe', expert: 'Solicitar presupuesto técnico', find: 'Solicitar propuesta', acquire: 'Solicitar propuesta' }
const priceLine = (o: Offer) => { const pr = priceOf(o); return pr.numeric && o.price !== 'Gratis' ? `${pr.final} IVA incl.` : pr.final }

export function Services({ route }: { route: string }) {
  const sub = route.replace(/^(servicios|planes)-?/, '')
  useEffect(() => { window.scrollTo(0, 0) }, [sub])
  if (sub === 'ejemplo') return <SampleReport />
  if (sub === 'proximamente' || sub === 'todos') return <Upcoming />
  const o = offerById(sub)
  if (o) return <ServiceDetail o={o} />
  if (sub === 'consultoria' || sub === 'packs' || sub === 'pro' || sub === 'digital') return <Upcoming />
  return <Catalogue biz={sub === 'negocio'} />
}

/* V4.1 · a short, honest route for people who already run a business */
function ForBusiness() {
  return (
    <section id="negocio" className="svc-biz" aria-labelledby="biz-h">
      <h2 id="biz-h">¿Ya tienes un negocio?</h2>
      <p>Hoy te ayudamos con un segundo local o un traslado: análisis gratis, Location Report o Expert Review. Operación, marca y crecimiento están en preparación y aún no se pueden contratar.</p>
      <p className="row small"><a href="#analizar">Analizar un segundo local</a> <a href="#servicios-proximamente">Ver servicios en preparación</a></p>
    </section>
  )
}

function Catalogue({ biz = false }: { biz?: boolean }) {
  const { p, dos } = useStore()
  const rec = recommend(p, dos)[0]
  const core = launchOffers(LAUNCH_CORE), req = launchOffers(ON_REQUEST)
  return (
    <main id="main" tabIndex={-1} className="band services">
      <div className="svc-head">
        <h1>Servicios</h1>
        <p className="lead">El análisis gratis te dice qué comprobar. Si quieres, lo investigamos o lo valida un técnico. Precios finales con IVA; en este prototipo no se cobra nada.</p>
        {rec && dos && <p className="note">Para {dos.parcel.label}: <b>{rec.offer.name}</b>. {rec.why}</p>}
      </div>
      <ol className="svc-steps" aria-label="Cómo trabajamos">
        <li><span className="n">01</span><b>Diagnóstico</b><span className="small">Análisis gratis y Location Report.</span></li>
        <li><span className="n">02</span><b>Validación</b><span className="small">Un técnico colegiado revisa lo que no se resuelve desde la mesa (Expert Review).</span></li>
        <li><span className="n">03</span><b>Ejecución</b><span className="small">Find y Acquire, bajo petición. Obra, operación y marca, en preparación.</span></li>
      </ol>
      {biz && <ForBusiness />}
      <div className="svc-grid">
        {core.map(o => (
          <article key={o.id} className={'svc' + (o.id === 'report' ? ' svc-main' : '')}>
            <Ill id={SERVICE_ILL[o.id]} size={64} />
            <p className="kicker">{o.id === 'explore' ? 'Quiero entender un local · gratis' : o.id === 'report' ? 'Quiero saber si vale la pena' : 'Necesito que lo valide un técnico'}</p>
            <h2>{o.name}</h2>
            <p className="svc-hook">{o.hook}</p>
            <p className="svc-price">{priceLine(o)}</p>
            <ul className="plain small">{o.includes.slice(0, 3).map(i => <li key={i}>{i}</li>)}</ul>
            <div className="svc-cta">
              {o.id === 'explore' && <a href="#analizar">Analizar una dirección</a>}
              {o.id === 'report' && <><Btn kind="warm" to="servicios-ejemplo">Ver un informe de ejemplo</Btn><a href="#servicios-report">Qué incluye y cómo pedirlo</a></>}
              {o.id === 'expert' && <><Btn kind="ghost" to="servicios-expert">Ver qué incluye</Btn></>}
            </div>
          </article>
        ))}
      </div>
      <section className="svc-req" aria-labelledby="req-h">
        <h2 id="req-h">Bajo petición</h2>
        <p className="small muted">Consultoría con propuesta cerrada antes de empezar. Clau no busca, no negocia y no cobra comisiones inmobiliarias.</p>
        <ul className="req-list">{req.map(o => <li key={o.id}><Ill id={SERVICE_ILL[o.id]} size={48} /><div><b>{o.name}</b> · {o.hook}<br /><span className="small muted">{o.who} {priceLine(o)}, según alcance.</span></div><a href={'#servicios-' + o.id}>Solicitar propuesta</a></li>)}</ul>
      </section>
      {!biz && <ForBusiness />}
      <p className="small muted">Otros servicios (marca, obra, operación, planes de suscripción y herramientas para profesionales) están en preparación y no se pueden contratar todavía. <a href="#servicios-proximamente">Ver servicios en preparación</a></p>
    </main>
  )
}

function ServiceDetail({ o }: { o: Offer }) {
  const { p, d, toast } = useStore()
  const [accept, setAccept] = useState(false)
  const pr = priceOf(o)
  const back = p.loc ? <Btn kind="ghost" to="pasaporte">Volver al análisis</Btn> : <Btn kind="ghost" to="servicios">Volver a servicios</Btn>
  if (!inLaunch(o.id)) return (
    <main id="main" tabIndex={-1} className="band svc-detail">
      <p className="kicker"><a href="#servicios">← Servicios</a></p>
      <div className="svc-title">{SERVICE_ILL[o.id] && <span className="tile" style={{ background: KIT_BG[SERVICE_ILL[o.id]] }} aria-hidden="true"><Ill id={SERVICE_ILL[o.id]} size={88} /></span>}<h1>{o.name}</h1></div>
      <p className="lead">{o.hook}</p>
      <p className="note">En preparación: este servicio no se puede contratar ni solicitar todavía. Lo que necesitas ahora está en el análisis gratuito, el Location Report o la revisión técnica.</p>
      <p className="row"><Btn kind="ghost" to="servicios">Ver los servicios disponibles</Btn><a href="#servicios-proximamente">Servicios en preparación</a></p>
    </main>
  )
  const kind: Order['kind'] = o.id === 'explore' ? 'gratis' : isOnRequest(o.id) ? 'propuesta' : 'compra'
  const needLoc = NEEDS_LOC.includes(o.id) && !p.loc
  const ordered = p.order?.plan === o.id ? p.order : null
  return (
    <main id="main" tabIndex={-1} className="band svc-detail">
      <p className="kicker"><a href="#servicios">← Servicios</a>{isOnRequest(o.id) ? ' · bajo petición' : ''}</p>
      <div className="svc-title">{SERVICE_ILL[o.id] && <span className="tile" style={{ background: KIT_BG[SERVICE_ILL[o.id]] }} aria-hidden="true"><Ill id={SERVICE_ILL[o.id]} size={88} /></span>}<h1>{o.name}</h1></div>
      <p className="lead">{o.hook} {o.who}</p>
      <div className="svc-d-grid">
        <div>
          <h2>Qué incluye</h2><ul className="plain">{o.includes.map(i => <li key={i}>{i}</li>)}</ul>
          <h2>Qué recibes</h2><p><b>{o.deliverable.title}.</b> {o.deliverable.text}</p>
          {o.id === 'report' && <p><a href="#servicios-ejemplo">Ver un informe de ejemplo</a> antes de decidir.</p>}
          <h2>Qué no incluye</h2><ul className="plain">{o.excludes.map(i => <li key={i}>{i}</li>)}</ul>
          <dl className="kv"><div><dt>Plazo</dt><dd>{o.timing}</dd></div><div><dt>Responsable</dt><dd>{o.responsible}</dd></div></dl>
        </div>
        <aside className="buy" aria-label="Precio y solicitud">
          <p className="buy-price">{pr.final}</p>
          <p className="small">{o.price === 'Gratis' ? 'Sin coste ni registro.' : pr.numeric ? <>IVA incluido. {pr.detail}.</> : pr.detail}</p>
          {o.id === 'report' && <p className="small muted">{o.priceNote}</p>}
          {o.id === 'explore' ? <Btn kind="warm" to="inicio">{CTA.explore}</Btn>
            : o.id === 'expert' ? <><Btn kind="warm" to="revision">{CTA.expert}</Btn>{needLoc && <p className="small">Primero <a href="#inicio">analiza una dirección</a>: la revisión parte de ese análisis.</p>}{back}</>
              : ordered ? <><p className="note">Solicitud simulada {ordered.id} registrada. No se ha cobrado ni enviado nada.</p><button className="link sm" onClick={() => d({ t: 'order', o: null })}>Cancelar la solicitud</button>{back}</>
                : <>
                  {needLoc ? <p className="small">Este servicio parte de un local concreto. <a href="#inicio">Analiza una dirección primero</a>.</p> : <>
                    <p className="small">Si tu caso queda fuera de cobertura, te avisamos antes de cobrar nada. Puedes cancelar sin coste hasta que empecemos.</p>
                    <label className="row consent"><input type="checkbox" checked={accept} onChange={e => setAccept(e.target.checked)} /> Entiendo el alcance, que es una simulación y que Clau no emite licencias.</label>
                    <Btn kind="warm" disabled={!accept} onClick={() => { d({ t: 'order', o: { id: 'ord-' + Date.now().toString(36), plan: o.id, extras: [], at: new Date().toISOString(), kind } }); toast(kind === 'propuesta' ? 'Solicitud de propuesta simulada. No se ha enviado nada.' : 'Solicitud simulada. No se ha cobrado nada.'); setAccept(false) }}>{CTA[o.id]} (simulado)</Btn>
                  </>}
                  {back}
                </>}
        </aside>
      </div>
    </main>
  )
}

/* The sample is always the same real case, computed live. Free-analysis parts are real;
   «Lo añade el informe» parts describe the work and contain NO invented results. */
function SampleReport() {
  const ex = dossier({ ...newProject(), loc: { parcel_id: 'cc621', unit_id: 'cc621-unk' }, concept: 'cafe_sin_cocina' })!
  const ins = flash_insight({ location_id: 'cc621', concept_id: 'cafe_sin_cocina', unit_id: 'cc621-unk' })
  const o = offerById('report')!
  const reg = ex.feas.rules.filter(r => r.dimension === 'regulatoria'), tec = ex.feas.rules.filter(r => r.dimension === 'tecnica' && r.status !== 'sin_bloqueo')
  const Adds = ({ children }: { children: React.ReactNode }) => <div className="adds"><p className="adds-k">Lo añade el informe</p>{children}</div>
  return (
    <main id="main" tabIndex={-1} className="band sample">
      <p className="kicker"><a href="#servicios">← Servicios</a></p>
      <h1>Informe de ejemplo</h1>
      <p className="lead">Así es un Location Report. Usamos un caso real, Consell de Cent 621 para una cafetería sin cocina caliente, con los datos públicos que ya ves gratis. Los apartados «Lo añade el informe» explican el trabajo del analista: en este ejemplo no contienen resultados, porque no se ha hecho esa investigación.</p>
      <article className="doc sample-doc" aria-label="Informe de ejemplo">
        <p className="watermark" aria-hidden="true">EJEMPLO</p>
        <p className="kicker">Location Report · ejemplo · {parcelById('cc621')!.label}, {ex.parcel.barrio}</p>
        <h2>1. Resumen</h2>
        <p>{preliminary(ex).headline} {ins.headline}</p>
        <Adds><p>Una conclusión firmada por el analista, con lo que ha podido confirmar y lo que sigue abierto, y una sesión de 20 minutos para comentarla.</p></Adds>
        <h2>2. Licencia y normas</h2>
        <ul className="plain">{reg.map(r => <li key={r.id}><b>{r.title}</b> · {STATUS[r.status].label}. {firstSentence(r.text)}</li>)}</ul>
        <Adds><p>Lectura de las normas que aplican a la actividad exacta, qué camino de licencia parece aplicar (licencia nueva o cambio de titularidad) y la lista de documentos que pedir al propietario, con fuente y fecha de cada consulta.</p></Adds>
        <h2>3. Historia comercial</h2>
        <ul className="plain">{ins.years.map(y => <li key={y}>{y}</li>)}</ul>
        <p className="small muted">{ins.caveat}</p>
        <Adds><p>Contraste de esta historia con otras fuentes disponibles y qué implica para la licencia y el riesgo comercial.</p></Adds>
        <h2>4. Competencia y entorno</h2>
        <p>{ins.around}</p>
        <Adds><p>Lectura de la competencia directa y del comercio complementario, e hipótesis de demanda para validar en la calle. Sin datos de demanda inventados.</p></Adds>
        <h2>5. Inversión y punto de equilibrio</h2>
        {ex.fin.ok && <p>Con hipótesis de ejemplo: inversión inicial de unos {eur(ex.fin.investment.total)} y equilibrio en {ex.fin.breakeven.clients_day ?? '—'} clientes al día. No son datos de mercado.</p>}
        <Adds><p>Escenarios con tu alquiler real, tu presupuesto y tus precios, y qué tendría que pasar para que las cuentas salgan.</p></Adds>
        <h2>6. Riesgos y adaptaciones</h2>
        <ul className="plain">{tec.map(r => <li key={r.id}><b>{r.title}</b> · {STATUS[r.status].label}{r.adaptations.length ? `. Adaptaciones posibles: ${r.adaptations.join(', ').toLowerCase()}` : ''}.</li>)}</ul>
        <Adds><p>Qué riesgos pesan más para tu caso y en qué orden resolverlos. Lo que necesite visita o firma técnica se indica como tal: el informe no sustituye a un técnico.</p></Adds>
        <p className="small muted">No incluye: {o.excludes.join(', ').toLowerCase()}.</p>
      </article>
      <div className="row"><Btn kind="warm" to="servicios-report">Solicitar informe</Btn><Btn kind="ghost" to="servicios">Volver a servicios</Btn></div>
    </main>
  )
}

/* Out of the launch journey: visible only from the footer and a tertiary link, never contractable. */
function Upcoming() {
  const later = OFFERS.filter(o => !inLaunch(o.id))
  const byLayer = (['digital', 'pack', 'consulting', 'pro'] as Layer[]).map(l => [l, later.filter(o => o.layer === l)] as const).filter(([, xs]) => xs.length)
  return (
    <main id="main" tabIndex={-1} className="band services">
      <p className="kicker"><a href="#servicios">← Servicios</a></p>
      <h1>Servicios en preparación</h1>
      <p className="lead">Se lanzarán cuando el análisis y el informe estén validados con clientes reales. No se pueden contratar ni solicitar todavía. Precios: hipótesis de planificación, antes de IVA.</p>
      {byLayer.map(([l, xs]) => (
        <section key={l} className="upc">
          <h2>{LAYERS[l].title}</h2>
          <ul className="req-list">{xs.map(o => <li key={o.id}>{SERVICE_ILL[o.id] ? <Ill id={SERVICE_ILL[o.id]} size={48} /> : <span className="ill-sp" aria-hidden="true" />}<div><b>{o.name}</b> · {o.hook}<br /><span className="small muted">{o.who}</span></div><span className="small muted">{o.price} · en preparación</span></li>)}</ul>
        </section>
      ))}
      <p className="small muted">Clau Growth (390–790 €/mes, consultoría tras la apertura) también está en preparación. Ningún plan incluye automáticamente visita técnica, parecer de ingeniero o investigación humana personalizada.</p>
    </main>
  )
}
export const isLaunchOffer = (id: string) => isCore(id) || isOnRequest(id)
