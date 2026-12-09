import { useEffect } from 'react'
import { data, eur, finance, fmtDate, useStore } from '../store'
import type { Status } from '../data/types'
import { FacadeCover } from '../components/Art'
import { Badge, Btn, EvidenceItem, Fict, Legend, STATUS, Stat } from '../components/ui'
import { Assistant } from '../components/Assistant'

const UNIT = data.commercial_units[0]
const PARCEL = data.parcels[0]
const EV = data.evidence.filter(e => e.unit_id === UNIT.id)
const TABS: [string, string][] = [['pasaporte', 'Overview'], ['pasaporte-licencias', 'Licencias'], ['pasaporte-tecnica', 'Viabilidad técnica'], ['pasaporte-historial', 'Historial'], ['pasaporte-mercado', 'Mercado'], ['pasaporte-finanzas', 'Finanzas']]

export function Passport({ route }: { route: string }) {
  const { s, d, toast } = useStore()
  const saved = s.saved.includes(UNIT.id)
  const tab = TABS.find(t => t[0] === route) ? route : 'pasaporte'
  const f = finance(s.fin)
  useEffect(() => { document.querySelector('.tabs a[aria-current=page]')?.scrollIntoView({ block: 'nearest', inline: 'center' }) }, [tab])
  return (
    <main id="main" className="pass">
      <section className="cover">
        <div className="cover-copy">
          <p className="cover-code" aria-hidden="true"><span>{UNIT.code}</span><span>{UNIT.surface_m2}m²</span></p>
          <p className="cover-id">Pasaporte de local · {UNIT.code} · versión 1.1 · {fmtDate('2026-12-08')}</p>
          <h1>{UNIT.name} en {UNIT.district}</h1>
          <p className="cover-addr">{UNIT.address_label}. Local comercial {UNIT.code} en la {PARCEL.label} ({PARCEL.zoning_code}).</p>
          <div className="nums">
            <Stat label="Superficie" value={UNIT.surface_m2 + ' m²'} />
            <Stat label="Alquiler" value={eur(UNIT.rent_month) + '/mes'} />
            <Stat label="Traspaso" value="Sin traspaso" />
            <Stat label="Inversión ilustrativa" value={eur(f.investment)} />
          </div>
          <div className="verdict"><Badge s="pendiente" demo={false} /><span><strong>Viabilidad por determinar.</strong> Buen potencial comercial para cafetería, con tres condiciones por comprobar antes de firmar.</span></div>
          <div className="row actions">
            <button className="btn primary" onClick={() => { d({ t: 'toggleSave', id: UNIT.id }); toast(saved ? 'Local quitado de Mi cafetería.' : 'Local guardado en Mi cafetería.') }} aria-pressed={saved}>{saved ? 'Guardado' : 'Guardar'}</button>
            <Btn kind="ghost" to="comparar">Comparar locales</Btn>
            <Btn kind="ghost" to="informe">Solicitar informe</Btn>
            <Btn kind="ghost" to="revision">Consultar a un técnico</Btn>
          </div>
        </div>
        <figure className="cover-pic"><FacadeCover /><figcaption>Ilustración genérica. No es una fotografía del local.</figcaption></figure>
      </section>

      <nav className="tabs" aria-label="Secciones del pasaporte">
        {TABS.map(([to, l]) => <a key={to} href={'#' + to} aria-current={tab === to ? 'page' : undefined}>{l}</a>)}
      </nav>

      <div className="pass-body">
        <div className="pass-main">
          {tab === 'pasaporte' && <Overview />}
          {tab === 'pasaporte-licencias' && <Lic />}
          {tab === 'pasaporte-tecnica' && <Tec />}
          {tab === 'pasaporte-historial' && <Hist />}
          {tab === 'pasaporte-mercado' && <Market />}
          {tab === 'pasaporte-finanzas' && <Fin />}
        </div>
        <aside className="rail">
          <h2>Próximos pasos</h2>
          <ol className="next">
            <li><a href="#pasaporte-tecnica">Confirmar la salida de humos con un técnico</a></li>
            <li><a href="#pasaporte-licencias">Comprobar densidad en el plan de usos</a></li>
            <li><a href="#pasaporte-licencias">Pedir al propietario la licencia anterior</a></li>
            <li><a href="#pasaporte-finanzas">Ajustar el escenario financiero</a></li>
          </ol>
          <Btn to="revision">Consultar a un técnico</Btn>
          <details className="legend-box"><summary>Qué significa cada estado</summary><Legend /></details>
          <p className="rail-note">Datos legibles por máquina: <a href="#datos">ver JSON del pasaporte</a>.</p>
        </aside>
      </div>
      <div className="mcta"><Btn to="revision">Consultar a un técnico</Btn><Btn kind="ghost" to="informe">Informe</Btn></div>
      <Assistant />
    </main>
  )
}

function Tally() {
  const counts = (Object.keys(STATUS) as Status[]).map(s => [s, EV.filter(e => e.status === s).length] as const).filter(([, n]) => n)
  return (
    <div className="tally">
      <div className="tally-bar" role="img" aria-label={counts.map(([s, n]) => `${n} ${STATUS[s].label}`).join(', ')}>
        {counts.map(([s, n]) => <span key={s} className={'st-' + s} style={{ flex: n }} />)}
      </div>
      <ul>{counts.map(([s, n]) => <li key={s}><b>{n}</b> <Badge s={s} demo={false} /></li>)}</ul>
    </div>
  )
}

function Overview() {
  const { s } = useStore()
  const f = finance(s.fin)
  return (
    <>
      <section className="block">
        <h2>Potencial alto para cafetería; la salida de humos y el plan de usos deciden.</h2>
        <p>La zona combina oficinas y poca oferta specialty. Con cocina ligera sin humos, el proyecto es más sencillo. Si quieres plancha o freidora, la extracción pasa a ser la condición principal.</p>
        <Tally />
      </section>
      <section className="cols3">
        <div className="card"><h3>Potencial comercial</h3><p className="big">85<small>/100</small></p><p>Adecuación demostrativa para cafetería. No es probabilidad de éxito.</p><a href="#pasaporte-mercado">Ver mercado</a></div>
        <div className="card"><h3>Inversión</h3><p className="big">{eur(f.investment)}</p><p>{f.investment <= s.budget ? `Dentro de tu presupuesto de ${eur(s.budget)}.` : `Supera tu presupuesto de ${eur(s.budget)}.`} Ilustrativa.</p><a href="#pasaporte-finanzas">Ver finanzas</a></div>
        <div className="card"><h3>Condicionantes</h3><ul className="plain"><li>Salida de humos sin confirmar</li><li>Densidad del plan de usos</li><li>Licencia anterior desconocida</li></ul><a href="#pasaporte-licencias">Ver licencias</a></div>
      </section>
      <section className="block">
        <h3>Lo más importante, con su evidencia</h3>
        {['ev-sm-tec-1', 'ev-sm-lic-2', 'ev-sm-lic-3'].map(id => <EvidenceItem key={id} e={EV.find(e => e.id === id)!} />)}
      </section>
      <Fict>Observaciones de demostración. Los estados «Verificado» son simulados.</Fict>
    </>
  )
}

function Lic() {
  return (
    <>
      <section className="block">
        <h2>Lo previsible es una actividad nueva, no un cambio de titularidad.</h2>
        <p>Sin traspaso y sin licencia anterior conocida, no hay nada que transferir. El punto abierto es si el plan de usos admite otra actividad de restauración aquí.</p>
        <div className="compare2">
          <div><h3>Licencia o comunicación nueva</h3><p>Para una actividad que no existía o que cambia. Exige proyecto técnico y cumplir las normas actuales, incluido el plan de usos.</p><p className="tagline">Tu caso probable</p></div>
          <div><h3>Cambio de titularidad</h3><p>Solo si existe una licencia vigente para la misma actividad. Heredas sus condiciones. Normalmente va unido a un traspaso.</p><p className="tagline muted">No aplica sin licencia previa</p></div>
        </div>
      </section>
      <section className="block">
        <h3>Normas consideradas</h3>
        <div className="scroll"><table className="tbl stack">
          <thead><tr><th>Código</th><th>Norma</th><th>Relevancia</th><th>Actualizado</th></tr></thead>
          <tbody>{data.regulations.map(r => <tr key={r.id}><td><code>{r.code}</code></td><td><strong>{r.title}</strong><br /><small>{r.summary}</small></td><td>{r.relevance}</td><td className="nw">{fmtDate(r.updated)}</td></tr>)}</tbody>
        </table></div>
        <p className="muted">Clasificación de relevancia: hipótesis de triaje, no conclusión jurídica.</p>
      </section>
      <section className="block"><h3>Afirmaciones</h3>{EV.filter(e => e.topic === 'licencias').map(e => <EvidenceItem key={e.id} e={e} />)}</section>
      <Fict>Códigos y fuentes ficticios. No consultes estos códigos en organismos reales.</Fict>
    </>
  )
}

function Tec() {
  return (
    <>
      <section className="block">
        <h2>Ningún punto técnico está descartado, pero cinco necesitan un técnico.</h2>
        <p>Mostramos caminos posibles cuando los hay. Clau no concluye viabilidad técnica sin evidencia ni sustituye una visita.</p>
      </section>
      <section className="block">{EV.filter(e => e.topic === 'tecnica').map((e, k) => <EvidenceItem key={e.id} e={e} open={k === 0} />)}</section>
      <div className="callout"><p><strong>¿Quieres certeza?</strong> Un técnico puede revisar documentos o visitar el local. Te decimos qué debe comprobar.</p><Btn to="revision">Consultar a un técnico</Btn></div>
    </>
  )
}

function Hist() {
  const obs = data.history_observations
  const y0 = 2012, y1 = 2026, pct = (y: number) => ((y - y0) / (y1 - y0)) * 100
  const segs = obs.map((o, k) => ({ ...o, from: o.year, to: obs[k + 1]?.year ?? y1 }))
  return (
    <>
      <section className="block">
        <h2>Tres usos observados desde 2014; sin actividad identificada desde 2024.</h2>
        <p>Son observaciones puntuales en fuentes simuladas, no fechas de apertura o cierre. Que un local cambie de uso no prueba que los negocios fracasaran.</p>
        <div className="timeline" role="img" aria-label="Línea de tiempo de observaciones 2014 a 2024">
          <div className="tl-band">
            {segs.map(sg => <span key={sg.id} className={'tl-seg ' + (sg.category ? 'c' + sg.category.length % 3 : 'none')} style={{ left: pct(sg.from) + '%', width: pct(sg.to) - pct(sg.from) + '%' }} title={sg.category ?? 'Sin actividad'} />)}
            {obs.map(o => <span key={o.id} className="pin" style={{ left: pct(o.year) + '%' }} />)}
          </div>
          <div className="tl-axis">{[2012, 2014, 2016, 2018, 2020, 2022, 2024, 2026].map(y => <span key={y} style={{ left: pct(y) + '%' }}>{y}</span>)}</div>
        </div>
      </section>
      <ol className="obs">
        {obs.map(o => (
          <li key={o.id}><span className="yr">{o.year}</span><div><h4>{o.category ?? 'Sin actividad identificada'}</h4><p>{o.note}</p><small>{o.source} · <Badge s={o.status} demo={false} /></small></div></li>
        ))}
      </ol>
      <Fict>Historial ficticio. En un producto real se citarían la fuente y la fecha de cada imagen o registro.</Fict>
    </>
  )
}

function Market() {
  const m = data.market_snapshots[0]
  return (
    <>
      <section className="block">
        <h2>Cafetería es la categoría que mejor encaja; restaurante nocturno, la que menos.</h2>
        <div className="fit">
          {m.fit_scores.map(f => (
            <div key={f.activity} className="fit-row"><span>{f.activity}</span><div className="fit-track"><span style={{ width: f.score + '%' }} /></div><b>{f.score}</b><small>{f.note}</small></div>
          ))}
        </div>
        <p className="muted">{m.method} Ninguna puntuación supera un impedimento legal.</p>
      </section>
      <section className="cols3">
        <div className="card"><h3>Competencia · {m.radius_m} m</h3><ul className="kv">{m.competitors.map(c => <li key={c.label}><span>{c.label}</span><b>{c.count}</b></li>)}</ul></div>
        <div className="card"><h3>Comercio complementario</h3><ul className="kv">{m.complementary.map(c => <li key={c.label}><span>{c.label}</span><b>{c.count}</b></li>)}</ul></div>
        <div className="card"><h3>Entorno</h3><ul className="kv">{m.demographics.map(c => <li key={c.label}><span>{c.label}</span><b>{c.value}</b></li>)}</ul></div>
      </section>
      <div className="callout"><p>Mira competidores, locales sin actividad y zonas con condiciones en el mapa.</p><Btn kind="ghost" to="mapa">Abrir mapa de inteligencia</Btn></div>
      <Fict>Recuentos y demografía simulados · {fmtDate(m.date)}.</Fict>
    </>
  )
}

const SLIDERS: { k: 'ticket' | 'clients_day' | 'days' | 'margin' | 'rent' | 'other_fixed'; l: string; min: number; max: number; step: number; u: string }[] = [
  { k: 'ticket', l: 'Ticket medio sin IVA', min: 3, max: 20, step: 0.5, u: '€' },
  { k: 'clients_day', l: 'Clientes al día', min: 20, max: 200, step: 1, u: '' },
  { k: 'days', l: 'Días de apertura al mes', min: 15, max: 31, step: 1, u: '' },
  { k: 'margin', l: 'Margen de contribución', min: 30, max: 85, step: 1, u: '%' },
  { k: 'rent', l: 'Alquiler mensual', min: 500, max: 4000, step: 50, u: '€' },
  { k: 'other_fixed', l: 'Otros costes fijos al mes', min: 2000, max: 15000, step: 100, u: '€' },
]
function Fin() {
  const { s, d } = useStore()
  const f = finance(s.fin)
  const p = s.fin
  const max = Math.max(150, f.breakeven + 20, p.clients_day + 20)
  const inv = [['Obras y equipamiento', p.works], ['Garantías y apertura', p.guarantees], ['Capital circulante', p.working_capital]] as const
  return (
    <>
      <section className="block">
        <h2>Con {p.clients_day} clientes al día, el resultado operativo es {f.result >= 0 ? 'positivo pero estrecho' : 'negativo'}: {eur(f.result)} al mes.</h2>
        <p className="muted">Escenario ilustrativo simplificado. No es una previsión ni un beneficio neto: no incluye impuestos, amortizaciones ni financiación.</p>
      </section>
      <section className="block">
        <h3>Inversión ilustrativa: {eur(f.investment)}</h3>
        <div className="stackbar">{inv.map(([l, v], k) => <span key={l} className={'s' + k} style={{ flex: v }}><b>{eur(v)}</b></span>)}</div>
        <ul className="stack-legend">{inv.map(([l], k) => <li key={l}><i className={'s' + k} />{l}</li>)}</ul>
      </section>
      <section className="sim">
        <div className="sim-in">
          {SLIDERS.map(sl => (
            <label key={sl.k} className="slider"><span>{sl.l}<b>{sl.k === 'ticket' ? '€' + p.ticket.toLocaleString('es-ES', { minimumFractionDigits: p.ticket % 1 ? 2 : 0 }) : sl.u === '€' ? eur(p[sl.k]) : p[sl.k] + sl.u}</b></span>
              <input type="range" min={sl.min} max={sl.max} step={sl.step} value={p[sl.k]} onChange={e => d({ t: 'fin', patch: { [sl.k]: Number(e.target.value) } })} />
            </label>
          ))}
          <button className="link" onClick={() => d({ t: 'fin', patch: data.business_project.finance })}>Restablecer valores</button>
        </div>
        <div className="sim-out" aria-live="polite">
          <div className="res"><span>Resultado operativo simplificado</span><strong className={f.result < 0 ? 'neg' : ''}>{eur(f.result)}<small>/mes</small></strong></div>
          <div className="scale" role="img" aria-label={`Equilibrio en ${f.breakeven} clientes al día; escenario actual ${p.clients_day}`}>
            <div className="sc-track"><span className="sc-loss" style={{ width: Math.min(100, (f.breakeven / max) * 100) + '%' }} /></div>
            <span className="sc-mark be" style={{ left: Math.min(100, (f.breakeven / max) * 100) + '%' }}><b>{f.breakeven}</b>equilibrio</span>
            <span className="sc-mark now" style={{ left: Math.min(100, (p.clients_day / max) * 100) + '%' }}><b>{p.clients_day}</b>tu escenario</span>
          </div>
          <table className="tbl sums"><tbody>
            <tr><td>Ingresos ({eur(p.ticket)} × {p.clients_day} × {p.days} días)</td><td className="num">{eur(f.revenue)}</td></tr>
            <tr><td>Contribución ({p.margin}%)</td><td className="num">{eur(f.contribution)}</td></tr>
            <tr><td>Alquiler</td><td className="num">−{eur(p.rent)}</td></tr>
            <tr><td>Otros costes fijos</td><td className="num">−{eur(p.other_fixed)}</td></tr>
            <tr className="tot"><td>Resultado operativo</td><td className="num">{eur(f.result)}</td></tr>
          </tbody></table>
        </div>
      </section>
      <Fict>Parámetros de ejemplo. Ajusta con tus propios datos.</Fict>
    </>
  )
}
