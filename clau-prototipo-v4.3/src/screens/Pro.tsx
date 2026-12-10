import { useState } from 'react'
import { CONCEPTS, REGULATIONS } from '../data/model'
import { versionOf, type Opinion } from '../engine/project'
import { Btn, Empty } from '../components/ui'
import { fmtTime, locLabel, staleChanges, useStore } from '../store'
import { STAGE } from './Project'

const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
export function validateOpinion(o: Opinion, reqVersion: number): string[] {
  const e: string[] = []
  if (o.responsible.trim().length < 3) e.push('Indica el técnico responsable.')
  if (!/^[A-Za-z0-9-]{3,}$/.test(o.license_no.trim())) e.push('Indica el número de colegiado (letras, números o guiones).')
  if (o.scope.trim().length < 10) e.push('Describe el alcance revisado (mínimo 10 caracteres).')
  if (o.evidence.length === 0) e.push('Marca al menos una evidencia revisada.')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(o.date)) e.push('Indica la fecha del parecer.')
  else if (o.date > todayISO()) e.push('La fecha no puede ser futura.')
  if (o.version !== reqVersion) e.push(`La versión debe ser la de la solicitud (v${reqVersion}).`)
  if (!o.verdict) e.push('Elige un dictamen.')
  if (o.conditions.trim().length < 20) e.push('Escribe las condiciones o motivos (mínimo 20 caracteres).')
  return e
}

export function ProReviews() {
  const { p, d, dos, toast } = useStore()
  const r = p.review
  const [who, setWho] = useState('')
  const [o, setO] = useState<Opinion>({ responsible: '', license_no: '', scope: '', evidence: [], date: todayISO(), version: r?.version ?? 0, verdict: '', conditions: '' })
  const [errs, setErrs] = useState<string[]>([])
  if (!r || r.stage === 'borrador') return <main id="main" tabIndex={-1} className="band"><Empty title="No hay solicitudes" text="Cuando alguien pida una revisión técnica desde su proyecto, aparecerá aquí." to="inicio" cta="Volver al sitio" /></main>
  const evs = dos ? [...new Set(dos.feas.rules.flatMap(x => x.evidence))] : []
  const stale = staleChanges(p, r.version)
  const emit = () => {
    const e = validateOpinion(o, r.version)
    setErrs(e)
    if (e.length) { toast('Parecer bloqueado: faltan campos obligatorios'); return }
    d({ t: 'reviewStage', stage: 'emitida', who: o.responsible, what: `Parecer emitido (${o.verdict}) sobre v${o.version}`, opinion: o }); toast('Parecer emitido (simulado)')
  }
  return (
    <main id="main" tabIndex={-1} className="band pro">
      <h1>Revisiones</h1>
      <p className="lead">Área profesional, separada del sitio. El parecer es una opinión técnica, no una autorización municipal.</p>
      <article className="panel">
        <header className="row between"><h2>{r.id}</h2><span className="pill">{STAGE[r.stage]}</span></header>
        <p>{locLabel(r.loc)} · {CONCEPTS[r.concept].label} · solicitada el {fmtTime(r.created)} sobre v{r.version}</p>
        {stale.length > 0 && <p className="stale-inline">El proyecto ha cambiado desde la solicitud (ahora v{versionOf(p)}): {stale.slice(-3).join(' · ')}. El parecer debe referirse a v{r.version} o pedir una solicitud nueva.</p>}
        <p><b>Alcance pedido:</b> {r.scope.join(', ')}</p>
        <p><b>Lagunas:</b> {r.gaps.join(' · ')}</p>
        {r.note && <p><b>Nota:</b> {r.note}</p>}
        {r.stage === 'solicitada' && <div className="row"><label htmlFor="who">Asignar a</label><input id="who" value={who} onChange={e => setWho(e.target.value)} placeholder="Nombre del técnico" /><Btn disabled={who.trim().length < 3} onClick={() => { d({ t: 'reviewStage', stage: 'asignada', who: 'Coordinación', what: 'Asignada a ' + who.trim() }); setO({ ...o, responsible: who.trim() }) }}>Asignar</Btn></div>}
        {r.stage === 'asignada' && <Btn onClick={() => d({ t: 'reviewStage', stage: 'en_revision', who: o.responsible || 'Técnico', what: 'Revisión iniciada' })}>Empezar revisión</Btn>}
        {r.stage === 'en_revision' && (
          <form className="opinion-form" onSubmit={e => { e.preventDefault(); emit() }} noValidate>
            <h3>Parecer</h3>
            <div className="grid2">
              <div className="field"><label htmlFor="o-resp">Técnico responsable</label><input id="o-resp" value={o.responsible} onChange={e => setO({ ...o, responsible: e.target.value })} /></div>
              <div className="field"><label htmlFor="o-lic">Nº de colegiado</label><input id="o-lic" value={o.license_no} onChange={e => setO({ ...o, license_no: e.target.value })} /></div>
              <div className="field"><label htmlFor="o-date">Fecha</label><input id="o-date" type="date" value={o.date} max={todayISO()} onChange={e => setO({ ...o, date: e.target.value })} /></div>
              <div className="field"><label htmlFor="o-ver">Versión del proyecto revisada</label><input id="o-ver" inputMode="numeric" value={o.version} onChange={e => setO({ ...o, version: Number(e.target.value) || 0 })} /></div>
            </div>
            <div className="field"><label htmlFor="o-scope">Alcance revisado</label><textarea id="o-scope" rows={2} value={o.scope} onChange={e => setO({ ...o, scope: e.target.value })} /></div>
            <fieldset className="choice"><legend>Evidencias revisadas</legend><div className="opts checks">{evs.map(id => <label key={id} className={'opt' + (o.evidence.includes(id) ? ' on' : '')}><input type="checkbox" checked={o.evidence.includes(id)} onChange={() => setO({ ...o, evidence: o.evidence.includes(id) ? o.evidence.filter(x => x !== id) : [...o.evidence, id] })} /><span><b>{id}</b></span></label>)}<label className={'opt' + (o.evidence.includes('visita') ? ' on' : '')}><input type="checkbox" checked={o.evidence.includes('visita')} onChange={() => setO({ ...o, evidence: o.evidence.includes('visita') ? o.evidence.filter(x => x !== 'visita') : [...o.evidence, 'visita'] })} /><span><b>Visita al local</b></span></label></div></fieldset>
            <fieldset className="choice"><legend>Dictamen</legend><div className="opts">{([['favorable_condiciones', 'Favorable con condiciones'], ['desfavorable', 'Desfavorable'], ['no_concluyente', 'No concluyente']] as const).map(([v, l]) => <label key={v} className={'opt' + (o.verdict === v ? ' on' : '')}><input type="radio" name="verdict" checked={o.verdict === v} onChange={() => setO({ ...o, verdict: v })} /><span><b>{l}</b></span></label>)}</div></fieldset>
            <div className="field"><label htmlFor="o-cond">Condiciones o motivos</label><textarea id="o-cond" rows={3} value={o.conditions} onChange={e => setO({ ...o, conditions: e.target.value })} /></div>
            {errs.length > 0 && <div className="panel warn" role="alert"><b>No se puede emitir un parecer incompleto:</b><ul>{errs.map(x => <li key={x}>{x}</li>)}</ul></div>}
            <div className="row"><button className="btn" type="submit">Emitir parecer</button><Btn kind="ghost" onClick={() => d({ t: 'reviewStage', stage: 'devuelta', who: o.responsible || 'Técnico', what: 'Devuelta: falta documentación' })}>Devolver por falta de documentos</Btn></div>
          </form>
        )}
        {(r.stage === 'emitida' || r.stage === 'devuelta') && <p>{r.stage === 'emitida' ? 'Parecer emitido. El cliente lo ve en su proyecto.' : 'Devuelta al cliente.'}</p>}
        <h3>Trazabilidad</h3><ol className="versions">{r.trail.map((t, i) => <li key={i}><b>{t.who}</b> {t.what} <span className="muted small">{fmtTime(t.at)}</span></li>)}</ol>
      </article>
    </main>
  )
}

export function Monitor() {
  const { p, d, toast } = useStore()
  const [who, setWho] = useState('')
  const [checked, setChecked] = useState(false)
  const affected = p.loc?.parcel_id === 'cc621' && p.concept ? [`${p.name} · ${locLabel(p.loc)} · ${CONCEPTS[p.concept].short}`] : []
  return (
    <main id="main" tabIndex={-1} className="band pro">
      <h1>Monitor regulatorio</h1>
      <p className="lead">Normas versionadas. Ningún cambio se publica sin revisión humana, y publicarlo marca para revisión los análisis afectados.</p>
      <table className="tbl stack"><thead><tr><th>Norma</th><th>Versión</th><th>Estado en Clau</th><th>Consultada</th></tr></thead>
        <tbody>{REGULATIONS.map(r => <tr key={r.id}><td><b>{r.ref}</b> · {r.title}{r.fictional ? ' (ficticia)' : ''}</td><td>{r.version}</td><td>{r.articles_structured ? 'Artículos estructurados' : 'Pendiente de estructurar'}</td><td>{r.consulted}</td></tr>)}</tbody></table>
      <article className="panel">
        <header className="row between"><h2>B1806 · estructuración de prueba</h2><span className="pill warm">Simulación</span></header>
        <p>Borrador interno que simula cómo Clau estructuraría los artículos de B1806. <b>No es una actualización oficial</b> y no procede de ninguna publicación del Ajuntament.</p>
        <p><b>Análisis afectados:</b> {affected.length ? affected.join(', ') : 'ninguno en este navegador'}</p>
        {p.regMonitor.draftPublished ? <p className="ok">Publicada (simulación) por {p.regMonitor.reviewer} el {fmtTime(p.regMonitor.at!)}. Los análisis afectados están marcados para revisión. El estado de B1806 sigue en «Datos insuficientes» porque los artículos no se han verificado contra la fuente oficial.</p> : (
          <div className="grid2">
            <div className="field"><label htmlFor="rev">Revisor</label><input id="rev" value={who} onChange={e => setWho(e.target.value)} placeholder="Nombre" /></div>
            <label className="row"><input type="checkbox" checked={checked} onChange={e => setChecked(e.target.checked)} /> He revisado el borrador y entiendo que es una simulación.</label>
            <Btn disabled={who.trim().length < 3 || !checked} onClick={() => { d({ t: 'monitor', reviewer: who.trim() }); toast('Publicada (simulación). Análisis afectados marcados.') }}>Publicar tras revisión</Btn>
          </div>
        )}
      </article>
    </main>
  )
}
