/* V4.1 · Reusable discovery cards. One picture (original geometry, labelled as illustration), one observable fact,
   one link. Counts, charts and methodology live in the profile, not on the card. */
import { CONCEPTS } from '../data/model'
import { LAST, conceptSupply, fmt, pct, type Barrio } from '../data/barrios'
import type { FranchiseConcept } from '../data/franchises'
import { MATCH, type MatchAssessment } from '../engine/match'
import { useStore } from '../store'
import { useStartAnalysis } from '../screens/Home'
import { PlaceArt } from './Blocks'

const TONES = ['#F2E443', '#BDB6F2', '#DCE5D8', '#EEEAE2']

export function BarrioCard({ b, alias, i = 3 }: { b: Barrio; alias?: string; i?: number }) {
  const { p } = useStore()
  const a = b.years[LAST], c = p.explore.concept
  const sup = c ? conceptSupply(b, c) : null
  const name = alias ?? b.name
  return (
    <li className="bx-card v41">
      <a href={'#barrio-' + b.slug}>
        <span className="bx-art"><PlaceArt seed={b.slug} tone={TONES[i % 4]} /><span className="art-tag">Ilustración</span></span>
        <span className="bx-body">
          <span className="bx-name">{name}</span>
          <span className="small muted">{name !== b.name ? `${b.name} · ` : 'Barrio · '}distrito de {b.district}</span>
          <span className="bx-fact small">{sup && sup.n !== null
            ? <>En {LAST}, el censo anotó <b>{fmt(sup.n)}</b> locales de {sup.groups} (parecidos a {CONCEPTS[c!].short.toLowerCase()}).</>
            : <>En {LAST}, el censo anotó <b>{fmt(a.food)}</b> locales de restauración y bares, el {pct(a.food, a.total)} % de los que vio en planta baja.</>}</span>
          <span className="bx-cta small">Explorar barrio</span>
        </span>
      </a>
    </li>
  )
}

/* Three kinds of place, never mixed up: a real address studied (not an advert), a fictional demo, an authorised listing. */
export function LocationCards({ withImport = true }: { withImport?: boolean }) {
  const { p } = useStore()
  const start = useStartAnalysis()
  return (
    <ul className="lx-grid v41">
      <li className="lx-card v41">
        <span className="lx-art"><PlaceArt seed="cc621" tone="#EEEAE2" /><span className="art-tag">Ilustración</span></span>
        <p className="lx-kind real">Dirección real · caso de estudio, no es un anuncio</p>
        <h3>Consell de Cent 621</h3>
        <p className="small muted">el Clot · Sant Martí · planta baja con inmuebles de 68 y 57 m² según el Catastro</p>
        <p className="small lx-ins">El censo registró hostelería en 2016, 2019 y 2022; en 2024, un local vacío. La licencia actual no se conoce.</p>
        <p className="lx-src">Censo municipal 2016–2024 y Catastro, consultados el 08/12/2026</p>
        <button className="link" onClick={() => start('cc621', p.explore.concept)}>Analizar local</button>
      </li>
      <li className="lx-card v41">
        <span className="lx-art"><PlaceArt seed="fic01" tone="#F2E443" /><span className="art-tag">Ilustración</span></span>
        <p className="lx-kind fict">Ficticio · demostración</p>
        <h3>Carrer de la Mostra 14</h3>
        <p className="small muted">Barrio de prueba · 82 m² · 1.900 €/mes pedidos (inventado)</p>
        <p className="small lx-ins">Sirve para ver un bloqueo: su plan de usos de prueba no admite cocina completa.</p>
        <p className="lx-src">Datos inventados para probar el producto</p>
        <button className="link" onClick={() => start('fic01', p.explore.concept)}>Analizar local</button>
      </li>
      {withImport && <li className="lx-card v41 lx-link">
        <span className="lx-art"><PlaceArt seed="none" tone="#FAF8F4" empty /><span className="art-tag">Ilustración</span></span>
        <p className="lx-kind">Anuncios autorizados · aún no hay</p>
        <h3>¿Has visto un anuncio?</h3>
        <p className="small">Clau no tiene permiso para leer portales. Guarda el enlace como fuente, escribe lo que sepas y lo analizamos.</p>
        <a href="#importar">Añadir datos de un anuncio</a>
      </li>}
    </ul>
  )
}

export function FranchiseCard({ f, m, i = 0, where }: { f: FranchiseConcept; m?: MatchAssessment | null; i?: number; where?: string }) {
  return (
    <li className="fr-card v41">
      <span className="fr-art"><PlaceArt seed={f.id} tone={TONES[i % 3]} /><span className="art-tag">Ilustración</span></span>
      <p className="kicker"><span className="fict">Franquicia ficticia</span></p>
      <h3><a href={'#franquicia-' + f.id}>{f.name}</a></h3>
      <p className="small">{f.summary}</p>
      <dl className="fr-kv small">
        <div><dt>Inversión ilustrativa</dt><dd>{fmt(f.investment.min)}–{fmt(f.investment.max)} €</dd></div>
        <div><dt>Espacio</dt><dd>{f.surface.min}–{f.surface.max} m²</dd></div>
        <div><dt>Necesita</dt><dd>{f.installations[0]}</dd></div>
      </dl>
      {m && <p className={'fr-state m-' + m.state}><b>{MATCH[m.state].label}</b>{where && <span className="small"> con {where}</span>}</p>}
      <a className="small" href={'#franquicia-' + f.id}>Ver requisitos</a>
    </li>
  )
}
