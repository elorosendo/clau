import { useState } from 'react'
import { data, fmtDate, useStore } from '../store'
import { Badge, Btn, Fict } from '../components/ui'
import { STAGES } from './Project'

const OTHER = [
  { id: 'CASE-0139', title: 'Panadería · Sants (demo)', stage: 'Parecer emitido', due: '2026-12-05' },
  { id: 'CASE-0141', title: 'Healthy food · Gràcia (demo)', stage: 'En revisión', due: '2026-12-10' },
]

export function Engineer() {
  const { s, d, toast } = useStore()
  const r = s.review
  const [sel, setSel] = useState('CASE-0142')
  const ev = data.evidence.filter(e => e.unit_id === 'unit-sm-01' && e.status !== 'verificado')
  const mine = r.stage !== 'none'
  return (
    <main id="main" className="eng">
      <div className="ws-head"><div><h1>Panel técnico</h1><p>Vista del profesional. Separa el triaje de Clau, tu parecer técnico y la autorización municipal. Demostración: no hay casos ni profesionales reales.</p></div></div>
      <div className="eng-grid">
        <nav className="queue" aria-label="Cola de casos">
          <h2>Cola</h2>
          <button className={'case' + (sel === 'CASE-0142' ? ' on' : '')} onClick={() => setSel('CASE-0142')} aria-current={sel === 'CASE-0142'}>
            <strong>CASE-0142</strong><span>Mi cafetería · SM-01</span><small>{mine ? STAGES.find(x => x[0] === r.stage)?.[1] : 'Sin solicitud'}</small>
          </button>
          {OTHER.map(c => <button key={c.id} className={'case' + (sel === c.id ? ' on' : '')} onClick={() => setSel(c.id)} aria-current={sel === c.id}><strong>{c.id}</strong><span>{c.title}</span><small>{c.stage} · {fmtDate(c.due)}</small></button>)}
        </nav>
        <div className="case-body">
          {sel !== 'CASE-0142' ? <div className="card"><h2>{sel}</h2><p>Caso de ejemplo de solo lectura. Abre CASE-0142 para editar un parecer.</p></div> : !mine ? (
            <div className="card"><h2>CASE-0142 aún no existe</h2><p>El usuario no ha enviado la solicitud de revisión. Créala como usuario y vuelve aquí.</p><Btn to="revision">Crear la solicitud</Btn></div>
          ) : (
            <>
              <div className="layers3">
                <section><h3>1 · Triaje de Clau</h3><p>Automático. Ordena evidencia, normas y dudas. No es un parecer.</p></section>
                <section className="me"><h3>2 · Parecer técnico</h3><p>Lo firma un técnico competente. Es lo que editas aquí.</p></section>
                <section><h3>3 · Autorización municipal</h3><p>La concede el Ayuntamiento. Fuera de Clau.</p></section>
              </div>
              <section className="card"><h2>Evidencia por revisar</h2>
                <ul className="evq">{ev.map(e => (
                  <li key={e.id}><div><strong>{e.claim}</strong> <Badge s={e.status} demo={false} /><small>{e.source} · {fmtDate(e.date)}</small></div>
                    <label className="check"><input type="checkbox" checked={r.doubts.includes(e.id)} onChange={() => d({ t: 'review', patch: { doubts: r.doubts.includes(e.id) ? r.doubts.filter(x => x !== e.id) : [...r.doubts, e.id] } })} />Marcar duda</label></li>
                ))}</ul>
              </section>
              <section className="card"><h2>Normas y versiones</h2><p>{data.regulations.filter(x => x.relevance !== 'baja').map(x => x.code).join(' · ')}</p><p className="muted">Pasaporte v1.1 · solicitado {r.at && fmtDate(r.at)} · {r.mode === 'visita' ? 'visita' : 'estudio documental'} · {r.files.length} documentos</p></section>
              <section className="card"><h2>Parecer (borrador)</h2>
                <label className="sr" htmlFor="op">Texto del parecer</label>
                <textarea id="op" rows={5} value={r.opinion} disabled={r.approved} onChange={e => d({ t: 'review', patch: { opinion: e.target.value } })} placeholder="La salida de humos es viable por el patio interior, condicionada al acuerdo de la comunidad…" />
                <div className="row">
                  {!r.approved ? <>
                    <button className="btn ghost" onClick={() => { d({ t: 'review', patch: { stage: 'en_revision' } }); toast('Borrador guardado. Estado: en revisión.') }}>Guardar borrador</button>
                    <button className="btn primary" onClick={() => { d({ t: 'review', patch: { stage: 'emitido', approved: true } }); toast('Revisión demostrativa aprobada. El proyecto del usuario se ha actualizado.') }}>Aprobar revisión demostrativa</button>
                  </> : <><p className="ok">Aprobada. El usuario la ve en Seguimiento.</p><Btn kind="ghost" to="seguimiento">Ver como usuario</Btn></>}
                </div>
              </section>
            </>
          )}
        </div>
      </div>
      <Fict>Casos, normas y pareceres ficticios. Visión futura del producto.</Fict>
    </main>
  )
}
