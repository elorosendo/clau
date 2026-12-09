import { useState } from 'react'
import { checkKey, checks, owner } from '../engine/answer'
import { Badge, Btn, Empty, Source } from '../components/ui'
import { StaleBanner } from '../components/Shell'
import type { Rule } from '../engine/tools'
import { useStore } from '../store'

/* V3.3 · «Ver qué necesito comprobar»: every open check, who can resolve it, what to ask for.
   Ticking a check is the person's own tracking: it never changes the diagnosis. */
export function Checks() {
  const { p, dos } = useStore()
  if (!p.loc || !dos) return <main id="main" tabIndex={-1} className="band"><Empty title="Aún no hay análisis" text="Escribe una dirección y lo que quieres abrir para ver qué comprobar." to="inicio" cta="Analizar una dirección" /></main>
  const list = checks(dos)
  const done = (r: Rule) => !!p.tasks.find(t => t.id === checkKey(dos.parcel.id, r.id))?.done
  const crit = list.filter(r => dos.critical.includes(r)), rest = list.filter(r => !dos.critical.includes(r))
  const techOpen = list.some(r => r.dimension === 'tecnica' && !done(r))
  const n = list.filter(done).length
  return (
    <main id="main" tabIndex={-1} className="band checks">
      <p className="kicker"><a href="#pasaporte">← {dos.parcel.label} · {dos.concept.short.toLowerCase()}</a></p>
      <h1>Qué necesitas comprobar</h1>
      <p className="lead">{list.length} comprobaciones antes de comprometer dinero. Márcalas a medida que las resuelvas: es tu lista y no cambia el diagnóstico. Para que cambie, cuéntanos la respuesta en «¿Puedo abrir aquí?».</p>
      <p className="small"><b>{n} de {list.length}</b> marcadas.</p>
      <StaleBanner />
      <h2>Antes de firmar</h2>
      <ol className="chk-list">{crit.map(r => <Check key={r.id} r={r} parcel={dos.parcel.id} label={dos.parcel.label} done={done(r)} />)}</ol>
      {rest.length > 0 && <>
        <h2>Otras preguntas abiertas</h2>
        <ol className="chk-list">{rest.map(r => <Check key={r.id} r={r} parcel={dos.parcel.id} label={dos.parcel.label} done={done(r)} />)}</ol>
      </>}
      {techOpen && (
        <section className="panel need" aria-label="Necesidad técnica">
          <h2>Algunas comprobaciones necesitan un técnico</h2>
          <p>Un técnico colegiado revisa lo que no se puede verificar desde fuentes públicas: humos, aseos, accesibilidad e instalaciones. Te damos un presupuesto cerrado antes de empezar.</p>
          <div className="row"><Btn kind="warm" to="revision">Solicitar presupuesto técnico</Btn><Btn kind="ghost" to="pasaporte">Volver al análisis</Btn></div>
        </section>
      )}
      {!techOpen && <p className="row"><Btn kind="ghost" to="pasaporte">Volver al análisis</Btn></p>}
    </main>
  )
}

function Check({ r, parcel, label, done }: { r: Rule; parcel: string; label: string; done: boolean }) {
  const { d } = useStore()
  const [more, setMore] = useState(false)
  const id = checkKey(parcel, r.id)
  return (
    <li className={'chk' + (done ? ' is-done' : '')}>
      <label className="chk-box"><input type="checkbox" checked={done} onChange={() => d({ t: 'check', id, text: `${r.title} (${label})` })} /><span className="sr">Marcar «{r.title}» como hecho</span></label>
      <div className="chk-body">
        <div className="chk-h"><b>{r.title}</b> <Badge s={r.status} small /></div>
        <p><b>Cómo comprobarlo:</b> {r.next}</p>
        <p className="small"><b>Quién puede resolverlo:</b> {owner(r)}{r.dependencies.length > 0 && <> · <b>Pide:</b> {r.dependencies.join(', ').toLowerCase()}</>}</p>
        <button className="link sm" aria-expanded={more} onClick={() => setMore(!more)}>{more ? 'Ocultar el porqué' : 'Por qué importa'}</button>
        {more && <div className="small"><p>{r.text}</p><p className="muted">Coste: {r.cost} · Plazo: {r.time}</p>{r.evidence.length > 0 && <p className="srcs">Fuentes: {r.evidence.map(e => <Source key={e} id={e} />)}</p>}</div>}
      </div>
    </li>
  )
}
