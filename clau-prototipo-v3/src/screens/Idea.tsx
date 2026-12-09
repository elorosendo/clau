import { useState } from 'react'
import { CONCEPTS, type ConceptId } from '../data/model'
import { priceOf } from '../data/launch'
import { offerById } from '../data/offer'
import { ideaGuide } from '../engine/answer'
import { Btn } from '../components/ui'
import { eur, num, useStore } from '../store'
import { ConceptPicker, type Pick } from './Home'

/* V3.3 · «Todavía no tengo local». No address required. Clau does not rank zones yet,
   so it says so, shows what to look for (from the same rules the engine applies) and
   offers Find on request. */
export function Idea() {
  const { p, d } = useStore()
  const [pick, setPick] = useState<Pick | null>(p.entry === 'idea' ? (p.concept ?? 'nose') : null)
  const [zone, setZone] = useState(p.entry === 'idea' ? p.zone ?? '' : '')
  const [shown, setShown] = useState(p.entry === 'idea' && !p.loc)
  const submit = () => {
    d({ t: 'entry', v: 'idea' })
    d({ t: 'concept', c: pick && pick !== 'nose' ? pick : null })
    d({ t: 'zone', v: zone.trim() || null })
    setShown(true)
    setTimeout(() => document.getElementById('idea-out')?.scrollIntoView({ block: 'start' }), 30)
  }
  const ids: ConceptId[] = pick && pick !== 'nose' ? [pick] : (Object.keys(CONCEPTS) as ConceptId[])
  const find = offerById('find')!
  return (
    <main id="main" tabIndex={-1} className="band idea">
      <div className="idea-in">
        <p className="kicker"><a href="#inicio">← Inicio</a></p>
        <h1>Todavía no tengo local</h1>
        <p className="lead">Sin una dirección no podemos analizar un local. Sí podemos decirte qué buscar para tu negocio, y ayudarte a encontrarlo si lo pides.</p>
        <form className="entry" onSubmit={e => { e.preventDefault(); submit() }}>
          <ConceptPicker value={pick} onChange={setPick} name="idea-concept" />
          <label htmlFor="zone">Zona o barrio que te interesa <span className="muted">(opcional)</span></label>
          <input id="zone" value={zone} onChange={e => setZone(e.target.value)} placeholder="p. ej. Gràcia o Sant Martí" maxLength={80} />
          <div className="entry-actions"><button className={'btn' + (shown ? '' : ' warm')} type="submit">{shown ? 'Actualizar' : 'Ver qué buscar'}</button></div>
        </form>
      </div>
      {shown && (
        <section id="idea-out" className="idea-out" aria-live="polite">
          <h2>{ids.length === 1 ? `Qué buscar para ${CONCEPTS[ids[0]].label.toLowerCase()}` : 'Qué buscar según lo que abras'}</h2>
          <p className="note">Aún no comparamos zonas ni recomendamos dónde abrir: no tenemos datos de demanda que lo sostengan.{p.zone ? ` Anotamos «${p.zone}» para cuando pidas ayuda.` : ''}</p>
          <div className={'guide n' + ids.length}>
            {ids.map(c => { const g = ideaGuide(c); return (
              <article key={c} className="guide-col">
                {ids.length > 1 && <h3>{g.concept.label}</h3>}
                <ul className="plain">{g.look.map(x => <li key={x.t}><b>{x.t}.</b> {x.d}</li>)}</ul>
                {g.numbers && <p className="small muted">Con hipótesis de ejemplo (alquiler de {eur(g.numbers.rent)}/mes): inversión inicial de unos {eur(g.numbers.investment)} y equilibrio en {g.numbers.breakeven === null ? 'no alcanzable' : `${num(g.numbers.breakeven)} clientes al día`}. No son datos de mercado.</p>}
              </article>) })}
          </div>
          <div className="next">
            <p className="kicker">Tu próximo paso</p>
            <p className="next-t">Busca con estos criterios, o pide ayuda</p>
            <p>{find.name} define contigo el perfil del local y revisa hasta cinco que traigas tú o tu agencia. Se ofrece bajo petición: primero recibes una propuesta cerrada ({priceOf(find).final} IVA incl., según alcance). Clau no busca ni negocia locales: eso lo hace una agencia.</p>
            <div className="row"><Btn kind="warm" to="servicios-find">Solicitar ayuda para encontrar local</Btn><Btn kind="ghost" to="inicio">Ya tengo una dirección</Btn></div>
            <p className="small muted">Cuando tengas una dirección, su análisis es gratis.</p>
          </div>
        </section>
      )}
    </main>
  )
}
