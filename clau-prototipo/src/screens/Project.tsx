import { useState } from 'react'
import { data, eur, fmtDate, go, unitById, useStore, type ReviewStage } from '../store'
import { Badge, Btn, Empty, Fict } from '../components/ui'

const TASKS: [string, string][] = [['t1', 'Completar el intake del local SM-01'], ['t2', 'Pedir al propietario la licencia anterior'], ['t3', 'Preguntar a la comunidad por el conducto de humos'], ['t4', 'Solicitar revisión técnica documental'], ['t5', 'Ajustar el escenario financiero con tu ticket real']]

/* ---------------- Compare ---------------- */
export function Compare() {
  const { s, d, toast } = useStore()
  const [undo, setUndo] = useState<string | null>(null)
  const units = s.saved.map(unitById)
  const others = data.commercial_units.filter(u => !s.saved.includes(u.id))
  const remove = (id: string) => { d({ t: 'toggleSave', id }); setUndo(id) }
  const share = async () => {
    const link = 'https://clau.example/p/mi-cafeteria-demo'
    d({ t: 'set', patch: { shared: link } })
    try { await navigator.clipboard.writeText(link); toast('Enlace simulado copiado. No lleva a ninguna parte.') } catch { toast('Enlace simulado creado. Cópialo a mano si lo necesitas.') }
  }
  const rows: [string, (u: typeof units[0]) => React.ReactNode][] = [
    ['Superficie', u => u.surface_m2 + ' m²'],
    ['Alquiler', u => <span className="nw">{eur(u.rent_month)}/mes</span>],
    ['Traspaso', u => u.traspaso ? eur(u.traspaso) : 'Sin traspaso'],
    ['Inversión estimada', u => <><b className="nw">{eur(u.estimated_investment)}</b><br /><small className={u.estimated_investment <= s.budget ? 'ok' : 'over'}>{u.estimated_investment <= s.budget ? 'Dentro del presupuesto' : 'Supera el presupuesto en ' + eur(u.estimated_investment - s.budget)}</small></>],
    ['Licencia', u => u.license_status ? <><Badge s="declarado" />{' '}<small>{u.license_status}</small></> : <Badge s="insuficiente" />],
    ['Salida de humos', u => u.extraction ? <Badge s="declarado" /> : <Badge s="pendiente" />],
    ['Adecuación cafetería', u => <span className="fitmini"><span className="fm-track"><span style={{ width: u.fit_cafe + '%' }} /></span><b>{u.fit_cafe}</b></span>],
    ['Riesgos', u => <ul className="plain">{u.risks.map(r => <li key={r}>{r}</li>)}</ul>],
    ['Falta saber', u => <ul className="plain">{u.missing.map(r => <li key={r}>{r}</li>)}</ul>],
  ]
  return (
    <>
      <div className="ws-head">
        <div><h1>Comparar locales</h1><p>Tres locales guardados para «Mi cafetería». Compara costes, riesgos y lo que aún no sabes.</p></div>
        <label className="field budget"><span>Presupuesto máximo</span><input type="number" step="1000" min="0" value={s.budget} onChange={e => d({ t: 'set', patch: { budget: Number(e.target.value) || 0 } })} /></label>
      </div>
      {undo && <div className="undo" role="status">Has quitado {unitById(undo).code}. <button className="link" onClick={() => { d({ t: 'toggleSave', id: undo }); setUndo(null) }}>Deshacer</button></div>}
      {units.length === 0 ? <Empty title="No tienes locales guardados" text="Guarda locales desde su pasaporte o desde el mapa para compararlos aquí." to="mapa" cta="Explorar el mapa" /> : (
        <div className="cmp" style={{ ['--n' as string]: units.length }}>
          <div className="cmp-col cmp-labels" aria-hidden="true"><span />{rows.map(([l]) => <span key={l}>{l}</span>)}<span /></div>
          {units.map(u => (
            <section key={u.id} className="cmp-col" aria-label={u.code}>
              <header><strong>{u.code}</strong><span>{u.district}</span><small>{u.name}</small></header>
              {rows.map(([l, f]) => <div key={l} className="cmp-cell"><span className="cmp-l">{l}</span><div>{f(u)}</div></div>)}
              <footer>{u.id === 'unit-sm-01' ? <Btn kind="ghost" to="pasaporte">Pasaporte</Btn> : <button className="btn ghost" onClick={() => toast('Pasaporte completo solo disponible para SM-01 en esta demo.')}>Pasaporte</button>}<button className="btn quiet" onClick={() => remove(u.id)}>Quitar</button></footer>
            </section>
          ))}
        </div>
      )}
      {others.length > 0 && <div className="addback"><span>Locales disponibles para añadir:</span>{others.map(u => <button key={u.id} className="chip" onClick={() => { d({ t: 'toggleSave', id: u.id }); setUndo(null) }}>+ {u.code} · {u.district}</button>)}</div>}
      <div className="cols2">
        <section className="card"><h2>Tareas</h2>
          <ul className="todo">{TASKS.map(([id, l]) => <li key={id}><label className="check"><input type="checkbox" checked={!!s.tasks[id]} onChange={() => d({ t: 'task', id })} /><span className={s.tasks[id] ? 'struck' : ''}>{l}</span></label></li>)}</ul>
          <small className="muted">{Object.values(s.tasks).filter(Boolean).length} de {TASKS.length} hechas</small>
        </section>
        <section className="card"><h2>Compartir el proyecto</h2><p>Comparte la comparación con tu socio o tu gestor. En esta demo el enlace es simulado.</p>
          <button className="btn ghost" onClick={share}>Crear enlace de solo lectura</button>
          {s.shared && <p className="shared"><code>{s.shared}</code><small>Simulado: no se ha compartido con nadie.</small></p>}
        </section>
      </div>
      <Fict>Locales y cifras ficticios.</Fict>
    </>
  )
}

/* ---------------- Report ---------------- */
export function Report() {
  const { s } = useStore()
  return (
    <>
      <div className="ws-head"><div><h1>Informe del local SM-01</h1><p>El pasaporte es gratuito. El informe ordena la evidencia, profundiza en licencias y números, y te deja una lista de pasos para decidir.</p></div></div>
      <div className="rep">
        <article className="rep-doc" aria-label="Vista previa del informe">
          <header><span className="wordmark sm">clau<span>.</span></span><small>Informe comercial preliminar · SM-01 · v1.1 · vista previa</small></header>
          <h2>Specialty coffee en Sant Martí: buen encaje comercial, viabilidad por determinar.</h2>
          <p>Resumen: el local reúne demanda de oficinas y poca oferta specialty en 300 m. Tres condiciones deben comprobarse antes de firmar: salida de humos, densidad del plan de usos y licencia anterior.</p>
          <ol className="toc"><li>Resumen y recomendación</li><li>Licencias y normas consideradas</li><li>Condiciones técnicas y caminos posibles</li><li>Historial observado</li><li>Mercado y área de influencia</li><li>Escenario financiero y sensibilidad</li><li>Preguntas para propietario y técnico</li><li>Fuentes, fechas y limitaciones</li></ol>
          <div className="locked" aria-hidden="true"><p>Sección 2. Licencias y normas consideradas. El plan de usos del distrito fija una densidad máxima de actividades de restauración en un radio determinado…</p><p>Sección 3. Condiciones técnicas. La salida de humos puede resolverse por patio interior si…</p></div>
          <p className="disc">No es una licencia, una autorización municipal ni un parecer técnico. Contenido ficticio.</p>
        </article>
        <aside className="rep-side">
          <div className="scroll"><table className="tbl plans">
            <thead><tr><th>Incluye</th><th>Pasaporte</th><th>Informe</th></tr></thead>
            <tbody>
              {[['Estado de cada dato con fuente y fecha', 1, 1], ['Simulador financiero', 1, 1], ['Normas leídas para tu actividad', 0, 1], ['Preguntas para propietario y técnico', 0, 1], ['Sensibilidad de alquiler y clientes', 0, 1], ['PDF y JSON exportables', 0, 1]].map(([l, a, b]) => <tr key={l as string}><td>{l}</td><td className="c">{a ? 'Sí' : '—'}</td><td className="c">{b ? 'Sí' : '—'}</td></tr>)}
            </tbody>
          </table></div>
          <div className="price"><span>Precio piloto ilustrativo</span><strong>€299</strong><small>Análisis comercial. La revisión técnica es opcional y la cotiza el profesional aparte.</small></div>
          {s.order ? <><p className="ok">Ya tienes un pedido simulado: {s.order.id}.</p><Btn to="seguimiento">Ver seguimiento</Btn></> : <Btn to="checkout">Solicitar informe</Btn>}
          <Btn kind="ghost" to="revision">Solo quiero la revisión técnica</Btn>
        </aside>
      </div>
    </>
  )
}

export function Checkout() {
  const { s, d } = useStore()
  const [f, setF] = useState({ name: '', email: '', review: true, terms: false })
  const [err, setErr] = useState<Record<string, string>>({})
  const submit = () => {
    const e: Record<string, string> = {}
    if (!f.name.trim()) e.name = 'Escribe tu nombre.'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Escribe un correo válido.'
    if (!f.terms) e.terms = 'Confirma que entiendes que es una simulación.'
    setErr(e)
    if (Object.keys(e).length) return
    d({ t: 'set', patch: { order: { id: 'DEMO-' + String(Date.now()).slice(-5), review: f.review, at: new Date().toISOString() }, tasks: { ...s.tasks, t4: f.review || s.tasks.t4 } } })
  }
  if (s.order) return (
    <div className="confirm">
      <h1>Pedido simulado {s.order.id}</h1>
      <p>No se ha realizado ningún cargo ni se ha enviado ningún correo. En un producto real, recibirías el informe en 48 horas laborables.</p>
      <div className="row">{s.order.review && s.review.stage === 'none' ? <Btn to="revision">Completar la solicitud de revisión</Btn> : null}<Btn kind={s.order.review && s.review.stage === 'none' ? 'ghost' : 'primary'} to="seguimiento">Ver seguimiento</Btn></div>
    </div>
  )
  return (
    <>
      <div className="ws-head"><div><h1>Solicitar informe</h1><p>Checkout simulado. No pedimos tarjeta ni se cobra nada.</p></div></div>
      <form className="checkout" noValidate onSubmit={e => { e.preventDefault(); submit() }}>
        <div className="co-form">
          <label className="field"><span>Nombre</span><input id="co-name" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} aria-invalid={!!err.name} autoComplete="name" /></label>
          {err.name && <p className="err">{err.name}</p>}
          <label className="field"><span>Correo electrónico</span><input id="co-email" type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} aria-invalid={!!err.email} autoComplete="email" /></label>
          {err.email && <p className="err">{err.email}</p>}
          <label className="check"><input type="checkbox" checked={f.review} onChange={e => setF({ ...f, review: e.target.checked })} /> Quiero también una revisión técnica (honorarios cotizados aparte)</label>
          <label className="check"><input type="checkbox" checked={f.terms} onChange={e => setF({ ...f, terms: e.target.checked })} aria-invalid={!!err.terms} /> Entiendo que es una demostración y que no se realiza ningún pago</label>
          {err.terms && <p className="err">{err.terms}</p>}
          <button type="submit" className="btn primary">Confirmar pedido simulado</button>
        </div>
        <aside className="co-sum card"><h2>Resumen</h2>
          <table className="tbl sums"><tbody><tr><td>Informe comercial SM-01</td><td className="num">€299</td></tr><tr><td>Revisión técnica</td><td className="num">{f.review ? 'A cotizar' : '—'}</td></tr><tr className="tot"><td>Total hoy</td><td className="num">€0 (simulado)</td></tr></tbody></table>
          <small className="muted">Precio piloto ilustrativo, no definitivo.</small>
        </aside>
      </form>
    </>
  )
}

/* ---------------- Engineer review request ---------------- */
const CHECKS: [string, string][] = [['humos', 'Salida de humos: recorrido, cubierta y permisos de la comunidad'], ['licencia', 'Encaje en el plan de usos y tipo de comunicación de actividad'], ['accesibilidad', 'Accesibilidad: escalón de entrada y aseo adaptado'], ['incendios', 'Evacuación y protección contra incendios según aforo'], ['acustica', 'Aislamiento acústico respecto a viviendas']]
export const STAGES: [ReviewStage, string, string][] = [['recibida', 'Solicitud recibida', 'Clau prepara el expediente con la evidencia y tus documentos.'], ['asignada', 'Técnico asignado', 'Un profesional revisa el alcance y te cotiza sus honorarios.'], ['en_revision', 'En revisión', 'Estudio documental o visita al local.'], ['emitido', 'Parecer emitido', 'Recibes el parecer técnico demostrativo y el informe se actualiza.']]

export function Review() {
  const { s, d, toast } = useStore()
  const r = s.review
  const docs = Array.from(new Set([...s.intake.files, ...r.files]))
  const idx = STAGES.findIndex(x => x[0] === r.stage)
  if (r.stage !== 'none') return (
    <>
      <div className="ws-head"><div><h1>Revisión técnica</h1><p>Solicitud simulada para SM-01 · {r.mode === 'visita' ? 'visita al local' : 'estudio documental'} · {r.at && fmtDate(r.at)}</p></div></div>
      <ol className="stages">{STAGES.map(([k, l, t], i) => <li key={k} className={i < idx ? 'past' : i === idx ? 'now' : ''} aria-current={i === idx ? 'step' : undefined}><strong>{l}</strong><span>{t}</span></li>)}</ol>
      <div className="callout">
        <p>{r.stage === 'emitido' ? 'El parecer demostrativo está disponible en Seguimiento.' : 'En esta demo puedes avanzar el estado a mano, o abrir el panel técnico y aprobar la revisión como si fueras el profesional.'}</p>
        <div className="row">
          {idx < 2 && <button className="btn ghost" onClick={() => d({ t: 'review', patch: { stage: STAGES[idx + 1][0] } })}>Simular siguiente estado</button>}
          {r.stage !== 'emitido' && <Btn to="panel-tecnico">Abrir panel técnico</Btn>}
          <Btn kind={r.stage === 'emitido' ? 'primary' : 'quiet'} to="seguimiento">Ver seguimiento</Btn>
        </div>
      </div>
      <section className="card"><h2>Qué pediste revisar</h2><ul className="plain">{r.checks.map(c => <li key={c}>{CHECKS.find(x => x[0] === c)?.[1]}</li>)}</ul>{r.note && <p><b>Nota:</b> {r.note}</p>}</section>
      <button className="link" onClick={() => { d({ t: 'review', patch: { stage: 'none', approved: false, opinion: '', doubts: [] } }); toast('Solicitud simulada cancelada.') }}>Cancelar solicitud</button>
    </>
  )
  return (
    <>
      <div className="ws-head"><div><h1>Consultar a un técnico</h1><p>Clau hace el triaje; un técnico competente emite el parecer; el Ayuntamiento autoriza. Aquí preparas la consulta. No se contacta a nadie real.</p></div></div>
      <form className="reqform" onSubmit={e => { e.preventDefault(); if (!r.checks.length) return toast('Marca al menos un punto que revisar.'); d({ t: 'review', patch: { stage: 'recibida', at: new Date().toISOString(), files: docs } }); d({ t: 'set', patch: { tasks: { ...s.tasks, t4: true } } }) }}>
        <fieldset><legend><h2>¿Qué debe comprobar?</h2></legend>
          {CHECKS.map(([k, l]) => <label key={k} className="check"><input type="checkbox" checked={r.checks.includes(k)} onChange={() => d({ t: 'review', patch: { checks: r.checks.includes(k) ? r.checks.filter(x => x !== k) : [...r.checks, k] } })} />{l}</label>)}
        </fieldset>
        <fieldset><legend><h2>Tipo de revisión</h2></legend>
          <div className="opts two">
            <label className="opt"><input type="radio" name="mode" checked={r.mode === 'documental'} onChange={() => d({ t: 'review', patch: { mode: 'documental' } })} /><span><strong>Estudio documental</strong><small>Planos, fotos y licencias. Más rápido y económico.</small></span></label>
            <label className="opt"><input type="radio" name="mode" checked={r.mode === 'visita'} onChange={() => d({ t: 'review', patch: { mode: 'visita' } })} /><span><strong>Visita al local</strong><small>Necesaria para comprobar el recorrido de la chimenea.</small></span></label>
          </div>
        </fieldset>
        <fieldset><legend><h2>Documentos</h2></legend>
          {docs.length ? <ul className="files">{docs.map(f => <li key={f}><span>{f}</span></li>)}</ul> : <p className="muted">Aún no has adjuntado documentos.</p>}
          <button type="button" className="link" onClick={() => d({ t: 'review', patch: { files: [...r.files, 'plano_local_SM-01_demo.pdf', 'fotos_patio_demo.zip'] } })}>Adjuntar documentos de ejemplo</button>
        </fieldset>
        <label className="field"><span>Nota para el técnico (opcional)</span><textarea rows={3} value={r.note} onChange={e => d({ t: 'review', patch: { note: e.target.value } })} placeholder="Por ejemplo: me gustaría usar un horno eléctrico y una plancha pequeña." /></label>
        <button type="submit" className="btn primary">Enviar solicitud simulada</button>
      </form>
    </>
  )
}

/* ---------------- Tracking ---------------- */
export function Tracking() {
  const { s } = useStore()
  const r = s.review
  const ev: [string, string, string][] = [
    ['2026-12-08T10:12:00', 'Pasaporte v1.0 creado a partir del anuncio', 'Triaje automático demo'],
    ...(s.intakeDone ? [['2026-12-08T10:31:00', 'Pasaporte v1.1 tras tus respuestas al intake', 'Se descartan normas nocturnas'] as [string, string, string]] : []),
    ...(s.order ? [[s.order.at, 'Informe comercial solicitado · ' + s.order.id, 'Pedido simulado, sin cargo'] as [string, string, string]] : []),
    ...(r.at ? [[r.at, 'Revisión técnica solicitada', r.mode === 'visita' ? 'Visita' : 'Estudio documental'] as [string, string, string]] : []),
    ...(r.approved ? [[r.at!, 'Parecer técnico demostrativo emitido · pasaporte v1.2', 'Revisión aprobada en el panel técnico'] as [string, string, string]] : []),
  ]
  const versions = [...data.assessments.map(a => ({ v: a.version, at: a.created, c: a.changes })), ...(r.approved ? [{ v: '1.2', at: r.at!, c: 'Incorpora el parecer técnico demostrativo.' }] : [])].filter(v => v.v !== '1.1' || s.intakeDone)
  return (
    <>
      <div className="ws-head"><div><h1>Seguimiento de Mi cafetería</h1><p>Lo que ha pasado, lo que está en curso y lo siguiente que conviene hacer.</p></div></div>
      <div className="cols2 track">
        <section className="card"><h2>Línea de tiempo</h2>
          <ol className="tline">{ev.map(([at, l, sub], i) => <li key={i}><time>{fmtDate(at)}</time><strong>{l}</strong><small>{sub}</small></li>)}</ol>
          {!s.intakeDone && <p className="muted">Aún no has completado el intake. <a href="#intake">Hazlo ahora</a>.</p>}
        </section>
        <section className="card"><h2>Revisión técnica</h2>
          {r.stage === 'none' ? <><p>Sin solicitud. El punto más incierto es la salida de humos.</p><Btn to="revision">Consultar a un técnico</Btn></> : (
            <><p><b>{STAGES.find(x => x[0] === r.stage)?.[1]}</b> · {r.mode === 'visita' ? 'visita' : 'estudio documental'}</p>
              {r.approved ? <div className="opinion"><h3>Parecer demostrativo</h3><p>{r.opinion || 'La salida de humos es viable por el patio interior, condicionada al acuerdo de la comunidad. Recomendado limitar la cocina a horno eléctrico mientras tanto.'}</p>{r.doubts.length > 0 && <p><b>Dudas marcadas por el técnico:</b> {r.doubts.length}</p>}<small>Parecer ficticio de demostración. No es una autorización municipal.</small></div> : <Btn kind="ghost" to="revision">Ver estado</Btn>}
            </>)}
        </section>
        <section className="card"><h2>Próximas acciones</h2>
          <ul className="plain">{TASKS.filter(([id]) => !s.tasks[id]).map(([id, l]) => <li key={id}>{l}</li>)}</ul>
          {TASKS.every(([id]) => s.tasks[id]) && <p>Todo hecho. Buen momento para decidir.</p>}
          <a href="#comparar">Gestionar tareas</a>
        </section>
        <section className="card"><h2>Alertas regulatorias</h2>
          <ul className="alerts"><li><Badge s="pendiente" demo={false} /><span><b>Modificación en trámite del plan de usos (ficticia).</b> Podría cambiar las distancias mínimas. Te avisaremos si se aprueba.</span></li><li><Badge s="restriccion" demo={false} /><span><b>Suspensión de licencias de juego.</b> No afecta a tu actividad.</span></li></ul>
        </section>
        <section className="card"><h2>Documentos</h2>
          {[...new Set([...s.intake.files, ...r.files])].length ? <ul className="files">{[...new Set([...s.intake.files, ...r.files])].map(f => <li key={f}><span>{f}</span></li>)}</ul> : <p className="muted">Sin documentos. Añádelos en el intake o en la revisión técnica.</p>}
        </section>
        <section className="card"><h2>Versiones del pasaporte</h2>
          <ol className="versions">{versions.map(v => <li key={v.v}><b>v{v.v}</b><time>{fmtDate(v.at)}</time><span>{v.c}</span></li>)}</ol>
        </section>
      </div>
      <Fict>Eventos, alertas y parecer ficticios.</Fict>
      <button className="link" onClick={() => go('datos')}>Ver estos datos en JSON</button>
    </>
  )
}
