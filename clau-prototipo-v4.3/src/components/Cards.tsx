/* V4.2 · Reusable discovery cards. Show more, say less: one picture (illustrative placeholder or original geometry,
   always labelled), one observable fact with year and source, one action. Details live in the profile. */
import { CONCEPTS } from '../data/model'
import { LAST, conceptSupply, fmt, type Barrio } from '../data/barrios'
import type { FranchiseConcept } from '../data/franchises'
import { MATCH, type MatchAssessment } from '../engine/match'
import { useStore } from '../store'
import { useStartAnalysis } from '../screens/Home'
import { PlaceArt } from './Blocks'
import { BARRIO_PH, FRANCHISE_PH, Photo } from './Photo'

const TONES = ['#F2E443', '#BDB6F2', '#DCE5D8', '#EEEAE2']

export function BarrioCard({ b, title, i = 3 }: { b: Barrio; title?: string; alias?: string; i?: number }) {
  const { p } = useStore()
  const a = b.years[LAST], c = p.explore.concept
  const sup = c ? conceptSupply(b, c) : null
  const ph = BARRIO_PH[b.slug]
  return (
    <li className="bx-card v42">
      <a href={'#barrio-' + b.slug}>
        {ph ? <Photo id={ph} /> : <span className="bx-art"><PlaceArt seed={b.slug} tone={TONES[i % 4]} /><span className="art-tag">Ilustración</span></span>}
        <span className="bx-body">
          <span className="bx-name">{title ?? b.name}</span>
          <span className="bx-fact">{sup && sup.n !== null
            ? <><b>{fmt(sup.n)}</b> locales parecidos a {CONCEPTS[c!].short.toLowerCase()}</>
            : <><b>{fmt(a.food)}</b> locales de restauración y bares</>}</span>
          <span className="src-note">Barrio · Censo municipal {LAST}</span>
          <span className="bx-cta">Explorar barrio</span>
        </span>
      </a>
    </li>
  )
}

/* Study cases, never listings: a real address studied and a fictional demo, each with one fact, the material unknown
   and one action. The authorised-listings card (none yet) is shown where listings are explored. */
export function LocationCards({ withImport = true, row = false }: { withImport?: boolean; row?: boolean }) {
  const { p } = useStore()
  const start = useStartAnalysis()
  return (
    <ul className={'lx-grid v42' + (row ? ' row' : '')}>
      <li className="lx-card v42">
        <Photo id="space-storefront" caption="Imagen ilustrativa · no es este local" />
        <p className="lx-kind real">Dirección real · caso de estudio</p>
        <h3>Consell de Cent 621 <span className="lx-where">el Clot</span></h3>
        <p className="lx-ins">Hostelería en el censo de 2016, 2019 y 2022.</p>
        <p className="lx-unk">Licencia actual: desconocida.</p>
        <p className="src-note">Censo municipal 2016–2024 y Catastro, consultados el 08/12/2026</p>
        <button className="link" onClick={() => start('cc621', p.explore.concept)}>Ver análisis</button>
      </li>
      <li className="lx-card v42">
        <Photo id="space-renovation" />
        <p className="lx-kind fict">Ficticio · demostración</p>
        <h3>Carrer de la Mostra 14</h3>
        <p className="lx-ins">82 m² · 1.900 €/mes (inventado).</p>
        <p className="lx-unk">Su plan de usos de prueba no admite cocina completa.</p>
        <p className="src-note">Datos inventados para probar el producto</p>
        <button className="link" onClick={() => start('fic01', p.explore.concept)}>Ver análisis</button>
      </li>
      {withImport && <li className="lx-card v42 lx-link">
        <Photo id="concept-retail" />
        <p className="lx-kind">Anuncios autorizados · aún no hay</p>
        <h3>¿Has visto un anuncio?</h3>
        <p className="lx-unk">Clau no lee portales: guarda el enlace y escribe lo que sepas.</p>
        <a href="#importar">Añadir datos de un anuncio</a>
      </li>}
    </ul>
  )
}

export function FranchiseCard({ f, m, i = 0, where, compact = false }: { f: FranchiseConcept; m?: MatchAssessment | null; i?: number; where?: string; compact?: boolean }) {
  const ph = FRANCHISE_PH[f.id]
  return (
    <li className={'fr-card v42' + (compact ? ' compact' : '')}>
      {ph ? <Photo id={ph} /> : <span className="fr-art"><PlaceArt seed={f.id} tone={TONES[i % 3]} /><span className="art-tag">Ilustración</span></span>}
      <p className="kicker"><span className="fict">Franquicia ficticia</span></p>
      <h3><a href={'#franquicia-' + f.id}>{f.name}</a></h3>
      {!compact && <p className="small">{f.summary}</p>}
      <dl className="fr-kv small">
        <div><dt>Inversión ilustrativa</dt><dd>{fmt(f.investment.min)}–{fmt(f.investment.max)} €</dd></div>
        {!compact && <div><dt>Espacio</dt><dd>{f.surface.min}–{f.surface.max} m²</dd></div>}
        {!compact && <div><dt>Necesita</dt><dd>{f.installations[0]}</dd></div>}
      </dl>
      {m && <p className={'fr-state m-' + m.state}><b>{MATCH[m.state].label}</b>{where && <span className="small"> con {where}</span>}</p>}
      <a className="small" href={'#franquicia-' + f.id}>Ver requisitos</a>
    </li>
  )
}
