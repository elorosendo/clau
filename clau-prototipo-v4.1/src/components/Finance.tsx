import { fmtN } from '../util'
import { useState } from 'react'
import { CONCEPTS, unitById, type ConceptId } from '../data/model'
import { FIN_FIELDS, validateFin, type FinHyp } from '../engine/finance'
import { estimate_business_viability, rentFor } from '../engine/tools'
import { eur, num, useStore } from '../store'
import { NumField } from './ui'

function FinInput({ f, value, onOk }: { f: typeof FIN_FIELDS[number]; value: number; onOk: (v: number) => void }) {
  const [txt, setTxt] = useState(String(value))
  const [err, setErr] = useState<string | null>(null)
  const id = 'fin-' + f.k
  const change = (s: string) => {
    setTxt(s)
    const n = s.trim() === '' ? NaN : Number(s.replace(',', '.'))
    const e = validateFin({ [f.k]: n } as Partial<FinHyp>, 0).find(x => x.field === f.k)
    if (e) setErr(e.message); else { setErr(null); onOk(n) }
  }
  return (
    <div className="field">
      <label htmlFor={id}>{f.label}</label>
      <div className="inp"><input id={id} inputMode="decimal" value={txt} onChange={e => change(e.target.value)} aria-invalid={!!err} aria-describedby={id + '-e'} /><span>{f.unit}</span></div>
      {err ? <small id={id + '-e'} className="err" role="alert">{err} Se mantiene el último valor válido ({num(value)}).</small> : <small id={id + '-e'} className="muted">Hipótesis</small>}
    </div>
  )
}

export function Finance({ concept, unitId }: { concept: ConceptId; unitId: string }) {
  const { p, d } = useStore()
  const h = p.fin[concept]
  const [gen, setGen] = useState(0)
  const rent = rentFor(p, unitId)
  const r = estimate_business_viability({ concept_id: concept, rent: rent.rent, budget: p.budget }, h)
  const unit = unitById(unitId)
  return (
    <div className="finance">
      <div className="fin-inputs">
        <h3>Hipótesis · {CONCEPTS[concept].short}</h3>
        <p className="small muted">Valores de ejemplo para {CONCEPTS[concept].label.toLowerCase()}, no datos de mercado. Cámbialos por los tuyos: cada concepto guarda sus propias hipótesis.</p>
        <NumField key={'rent' + unitId} id="rent" label={`Alquiler pedido · ${unit?.label ?? ''}`} value={p.rents[unitId] ?? unit?.rent_asked ?? null} onCommit={v => d({ t: 'rent', unit: unitId, v })} unit="€/mes" hint={rent.example ? `Sin dato: calculamos con ${eur(rent.rent)}/mes de ejemplo.` : 'Declarado por ti o por el anuncio. Sin IVA.'} />
        <NumField key={'bud' + p.budget} id="budget2" label="Presupuesto para abrir" value={p.budget} onCommit={v => d({ t: 'budget', v })} unit="€" />
        {(['venta', 'coste', 'inversion'] as const).map(g => (
          <fieldset key={g} className="fin-group"><legend>{g === 'venta' ? 'Ventas' : g === 'coste' ? 'Costes' : 'Inversión inicial'}</legend>
            {FIN_FIELDS.filter(f => f.group === g).map(f => <FinInput key={concept + f.k + gen} f={f} value={h[f.k]} onOk={v => { if (v !== h[f.k]) d({ t: 'fin', c: concept, patch: { [f.k]: v } }) }} />)}
          </fieldset>
        ))}
        <button className="link" onClick={() => { d({ t: 'finReset', c: concept }); setGen(gen + 1) }}>Restaurar los valores de ejemplo</button>
      </div>
      <div className="fin-out" aria-live="polite">
        {!r.ok ? <div className="panel warn"><h3>No podemos calcular</h3><ul>{r.errors.map(e => <li key={e.field}>{e.message}</li>)}</ul></div> : (
          <>
            <div className="be">
              <p className="be-k">Punto de equilibrio</p>
              <p className="be-n">{r.breakeven.clients_day === null ? 'No alcanzable' : `${num(r.breakeven.clients_day)} clientes/día`}</p>
              <p className="small">{r.breakeven.note} Ticket sin IVA: {fmtN(r.ticket_net)} €. Costes fijos: {eur(r.fixed_month)}/mes ({eur(r.rent)} de alquiler{rent.example ? ', de ejemplo' : ''}).</p>
            </div>
            <div className="scroll"><table className="tbl scen-t">
              <caption className="sr">Escenarios</caption>
              <thead><tr><th>Escenario</th><th className="n">Clientes/día</th><th className="n">Ventas netas/mes</th><th className="n">Resultado operativo</th></tr></thead>
              <tbody>{r.scenarios.map(s => <tr key={s.id} className={s.id === 'base' ? 'base' : ''}><td>{s.label}</td><td className="n">{num(s.clients_day)}</td><td className="n">{eur(s.revenue_net)}</td><td className={'n ' + (s.operating_result < 0 ? 'neg' : 'pos')}>{s.operating_result > 0 ? '+' : ''}{eur(s.operating_result)}</td></tr>)}</tbody>
            </table></div>
            <p className="small muted">Conservador: 70 % de clientes y ticket −5 %. Optimista: 120 % y +5 %. Supuestos, no previsiones.</p>
            <h4>Inversión inicial estimada</h4>
            <dl className="inv">
              <div><dt>Obra y adecuación</dt><dd>{eur(r.investment.works)}</dd></div>
              <div><dt>Equipamiento</dt><dd>{eur(r.investment.equipment)}</dd></div>
              <div><dt>Proyecto, tasas y honorarios</dt><dd>{eur(r.investment.fees)}</dd></div>
              <div><dt>Fianza y garantías</dt><dd>{eur(r.investment.deposit)}</dd></div>
              <div><dt>Capital circulante</dt><dd>{eur(r.investment.working_capital)}</dd></div>
              <div className="tot"><dt>Total</dt><dd>{eur(r.investment.total)}</dd></div>
            </dl>
            <p className={r.budget.within === false ? 'neg' : ''}>{r.budget.budget === null ? 'Sin presupuesto indicado: no comparamos.' : r.budget.within ? `Cabe en tu presupuesto de ${eur(r.budget.budget)} (margen ${eur(r.budget.gap)}).` : `Supera tu presupuesto de ${eur(r.budget.budget)} en ${eur(Math.abs(r.budget.gap!))}.`}</p>
            <p className="small">{r.payback_months_base ? `Recuperarías obra, equipos y honorarios en unos ${r.payback_months_base} meses en el escenario base.` : 'En el escenario base no se recupera la inversión.'}</p>
            {r.labels.map(l => <p key={l} className="small muted">{l}</p>)}
          </>
        )}
      </div>
    </div>
  )
}
