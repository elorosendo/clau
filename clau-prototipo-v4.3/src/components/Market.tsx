import { useEffect, useMemo, useRef, useState } from 'react'
import { GROUPS, MARKET_YEAR, YEARS, groupOf, type Group } from '../data/census'
import { CONCEPTS, type ConceptId } from '../data/model'
import { analyze_catchment_area, get_location_history, RADII } from '../engine/tools'
import { calculate_required_conversion } from '../engine/geotools'
import { num } from '../store'
import { Fict } from './ui'
import { CityMap, hasWebGL } from './CityMap'
import { parcelById } from '../data/model'
import type { Year } from '../data/barrios'

/* V4.3 · roles on the real map: the engine decides the role, the map only draws it. */
const ROLE = { comp: '#FF5B2E', compl: '#8E8A1E', vac: '#FAF8F4', other: '#A49CE0' } as const

export function Market({ parcelId, concept }: { parcelId: string; concept: ConceptId }) {
  const [year, setYear] = useState<number>(MARKET_YEAR)
  const [radius, setRadius] = useState<number>(200)
  const [hover, setHover] = useState<string | null>(null)
  const m = analyze_catchment_area({ location_id: parcelId, concept_id: concept, year, radius_m: radius })
  const C = CONCEPTS[concept]
  const svgRef = useRef<SVGSVGElement>(null)
  const [size, setSize] = useState(420)
  useEffect(() => {
    const el = svgRef.current?.parentElement; if (!el) return
    const ro = new ResizeObserver(() => setSize(Math.max(260, Math.min(el.clientWidth, 560))))
    ro.observe(el); return () => ro.disconnect()
  }, [])
  const S = size, c = S / 2, k = (S / 2 - 18) / radius
  const hl = (g: Group) => C.competitor_groups.includes(g)
  const groupsPresent = (Object.keys(m.by_group) as Group[]).sort((a, b) => (m.by_group[b] ?? 0) - (m.by_group[a] ?? 0))
  const maxG = Math.max(1, ...Object.values(m.by_group).map(v => v ?? 0))
  const pct = (n: number | null) => n === null ? '—' : n + ' %'
  const parcel = parcelById(parcelId)
  const [noMap, setNoMap] = useState(!hasWebGL())
  const real = !m.fictional && !!parcel?.coords && !noMap
  const extra = useMemo(() => real ? m.points.filter(pt => pt.lat !== null && pt.lon !== null).map(pt => ({ lat: pt.lat as number, lon: pt.lon as number, color: C.competitor_groups.includes(pt.g) ? ROLE.comp : C.complementary_groups.includes(pt.g) ? ROLE.compl : pt.g === 'vacio' ? ROLE.vac : ROLE.other, big: C.competitor_groups.includes(pt.g) })) : null,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [real, parcelId, concept, year, radius])
  return (
    <div className="market">
      <div className="mk-controls">
        <div className="seg" role="group" aria-label="Año del censo">{YEARS.map(y => <button key={y} aria-pressed={y === year} onClick={() => setYear(y)}>{y}</button>)}</div>
        <div className="seg" role="group" aria-label="Radio">{RADII.map(r => <button key={r} aria-pressed={r === radius} onClick={() => setRadius(r)}>{r} m</button>)}</div>
        {m.fictional && <Fict>Entorno ficticio</Fict>}
      </div>
      <div className="mk-grid">
        {real ? (
          <figure className="mk-map real">
            <CityMap year={year as Year} layer={null} interactive={false} marker={{ lat: parcel!.coords![0], lon: parcel!.coords![1], label: parcel!.label, radius }} extra={extra}
              onExtra={k => { const pt = m.points[k]; if (pt) setHover(`${pt.name ? pt.name + ' · ' : ''}${pt.label} · ${pt.act}`) }}
              label={`Mapa real del entorno de ${parcel!.label}: ${m.observed} locales observados en ${year} a menos de ${radius} m en línea recta`} height="400px" onFail={() => setNoMap(true)} />
            <ul className="cm-legend small" aria-label="Leyenda del mapa">
              <li><i className="lg-dot" style={{ background: ROLE.comp }} aria-hidden="true" />Competidores directos</li>
              <li><i className="lg-dot" style={{ background: ROLE.compl }} aria-hidden="true" />Complementarios</li>
              <li><i className="lg-dot vac" aria-hidden="true" />Vacíos</li>
              <li><i className="lg-dot" style={{ background: ROLE.other }} aria-hidden="true" />Otros locales</li>
              <li><i className="lg-ring" aria-hidden="true" />Radio de {radius} m en línea recta, no a pie</li>
            </ul>
            <figcaption className="small muted" aria-live="polite">{hover ?? `${m.observed} locales observados en ${year} a ≤${radius} m. ${m.distance} Sin isócronas: Clau no tiene todavía un servicio de rutas a pie.`}</figcaption>
          </figure>
        ) : (
        <figure className="mk-map">
            <svg ref={svgRef} width={S} height={S} viewBox={`0 0 ${S} ${S}`} role="img" aria-label={`Mapa de contexto: ${m.observed} locales observados en ${year} a menos de ${radius} m`}>
              <rect width={S} height={S} fill="var(--mapbg)" rx="14" />
              {RADII.filter(r => r <= radius).map(r => <g key={r}><circle cx={c} cy={c} r={r * k} fill="none" stroke="var(--line)" strokeWidth="1.3" strokeDasharray={r === radius ? '0' : '4 5'} /><text x={c + r * k * 0.71 + 4} y={c - r * k * 0.71 - 4} fontSize="12" fill="var(--muted)">{r} m</text></g>)}
              {m.points.map(pt => {
                const G = GROUPS[pt.g], x = c + pt.x * k, y = c - pt.y * k, on = hl(pt.g)
                return G.color === 'none'
                  ? <circle key={pt.id} cx={x} cy={y} r="4.5" fill="var(--mapbg)" stroke="var(--ink)" strokeWidth="1.5" onMouseEnter={() => setHover(`${pt.label} · ${pt.act}`)} onMouseLeave={() => setHover(null)}><title>{`${pt.label} · ${pt.act}`}</title></circle>
                  : <circle key={pt.id} cx={x} cy={y} r={on ? 6.5 : 4.2} fill={G.color} opacity={on ? 1 : 0.45} stroke={on ? 'var(--surface)' : 'none'} strokeWidth="1.5" onMouseEnter={() => setHover(`${pt.name ? pt.name + ' · ' : ''}${pt.label} · ${pt.act}`)} onMouseLeave={() => setHover(null)}><title>{`${pt.name ? pt.name + ' · ' : ''}${pt.label} · ${pt.act}`}</title></circle>
              })}
              <circle cx={c} cy={c} r="15" fill="#FF5B2E" opacity=".22" /><circle cx={c} cy={c} r="7.5" fill="#FF5B2E" stroke="var(--surface)" strokeWidth="2.5" />
              <text x={S - 14} y="24" fontSize="13" fontWeight="600" fill="var(--muted)" textAnchor="end">N ↑</text>
            </svg>
            <figcaption className="small muted" aria-live="polite">{hover ?? `${m.observed} locales observados en ${year} a ≤${radius} m. ${m.distance}`}</figcaption>
          </figure>
        )}
        <div className="mk-side">
          <dl className="metrics">
            <div><dt>Competidores directos</dt><dd>{m.direct_competitors === null ? 'No comparable' : num(m.direct_competitors)}</dd><small>{C.competitor_groups.map(g => GROUPS[g as Group].label.toLowerCase()).join(', ')}</small></div>
            <div><dt>Complementarios</dt><dd>{m.complementary === null ? 'No comparable' : num(m.complementary)}</dd><small>{C.complementary_groups.map(g => GROUPS[g as Group].label.toLowerCase()).join(', ')}</small></div>
            <div><dt>Locales vacíos</dt><dd>{num(m.vacant)} <span className="muted">({pct(m.vacancy_pct)})</span></dd><small>sobre {num(m.observed)} observados en {year}</small></div>
            <div><dt>Cambio de categoría</dt><dd>{m.rotation ? (m.rotation.pct === null ? '—' : pct(m.rotation.pct)) : 'No calculable'}</dd><small>{m.rotation ? `${m.rotation.changed} de ${m.rotation.base} puertas comparables, ${m.rotation.from}→${m.rotation.to}. No es cierre ni cambio de titular.` : '2016 usa otra taxonomía.'}</small></div>
          </dl>
          {m.warnings.map(w => <p key={w} className="note">{w}</p>)}
          <h4>Composición observada · {year} · {radius} m</h4>
          <div className="bars">{groupsPresent.map(g => <div className="bar" key={g}><span>{GROUPS[g].label}</span><div><i style={{ width: `${(100 * (m.by_group[g] ?? 0) / maxG).toFixed(1)}%`, background: GROUPS[g].color === 'none' ? 'var(--ink)' : GROUPS[g].color }} /></div><span className="n">{m.by_group[g]}</span></div>)}</div>
        </div>
      </div>
      {m.nearest.length > 0 && (
        <>
          <h4>Competidores directos más cercanos · {year}</h4>
          <table className="stack tbl"><thead><tr><th>Nombre</th><th>Dirección</th><th>Actividad en el censo</th><th className="n">Distancia aprox.</th></tr></thead>
            <tbody>{m.nearest.map(n => <tr key={n.address + n.name}><td>{n.name ?? '(sin nombre)'}</td><td>{n.address}</td><td>{n.activity}</td><td className="n">{n.distance_m} m</td></tr>)}</tbody></table>
        </>
      )}
      <p className="small muted">Cobertura del censo a ≤{radius} m: {YEARS.map(y => `${y}: ${m.coverage[y]}`).join(' · ')}. {m.demand_note}</p>
    </div>
  )
}

export function Hypotheses({ parcelId, concept }: { parcelId: string; concept: ConceptId }) {
  const m = analyze_catchment_area({ location_id: parcelId, concept_id: concept, year: MARKET_YEAR, radius_m: 200 })
  const C = CONCEPTS[concept]
  const rows = get_location_history({ location_id: parcelId }).census_rows
  const foodYears = [...new Set(rows.filter(r => ['rest', 'bar', 'cafe', 'ocio', 'agg16'].includes(groupOf(r.activity))).map(r => r.year))].sort()
  const lastYear = rows.length ? Math.max(...rows.map(r => r.year)) : null
  const vacantNow = lastYear !== null && rows.filter(r => r.year === lastYear).some(r => groupOf(r.activity) === 'vacio')
  const H = parcelId === 'fic01' ? [
    { t: 'FICTICIO · Hueco de oferta', for: [`${m.direct_competitors} competidores directos en el entorno de prueba.`], risk: ['Datos inventados.'], gaps: ['Todo'], val: ['No usar para decidir.'] },
  ] : [
    { t: `Hay actividad de ${C.short.toLowerCase()} en la zona`, for: [`${m.direct_competitors} competidores directos y ${m.complementary} complementarios observados a ≤200 m en el censo ${MARKET_YEAR}.`], risk: ['Oferta alta también puede significar saturación.', 'El censo es una foto de 2023–2024: no sabemos cuántos siguen abiertos hoy.'], gaps: ['Flujo peatonal', 'Ticket y ocupación de la competencia'], val: ['Contar peatones de 8 a 10 h y de 13 a 15 h, dos días laborables y un sábado.', 'Visitar los tres competidores más cercanos y anotar precios y ocupación.'] },
    foodYears.length
      ? { t: 'La dirección ya tuvo restauración', for: [`Restauración o bar observados en esta dirección en ${foodYears.join(', ')}.${vacantNow ? ` En ${lastYear} el censo la vio como local vacío.` : ''}`], risk: ['No prueba que haya licencia vigente ni que sirva para otro concepto.', parcelId === 'cc621' ? 'El vínculo puerta-inmueble no está confirmado.' : 'Puede ser otra puerta del mismo número.'], gaps: ['Licencia', 'Qué local era'], val: ['Pedir la licencia con la que operó.', 'Preguntar al propietario por qué cerró o cambió.'] }
      : { t: 'Sería un uso nuevo en esta dirección', for: [rows.length ? 'El censo no registra restauración en esta dirección entre 2016 y 2024.' : 'Sin observaciones del censo en esta dirección.'], risk: ['Probablemente haga falta licencia o comunicación nueva y adaptar el local (humos, aseos, accesibilidad).'], gaps: ['Licencia', 'Instalaciones'], val: ['Visita técnica antes de negociar.'] },
    { t: 'Rotación moderada en la calle', for: m.rotation?.pct != null ? [`${m.rotation.pct} % de las puertas comparables cambiaron de categoría entre ${m.rotation.from} y ${m.rotation.to}.`] : ['Sin base comparable.'], risk: ['Un cambio de categoría no es un fracaso ni un traspaso.'], gaps: ['Motivos de los cambios'], val: ['Hablar con dos comercios vecinos.'] },
  ]
  return (
    <div className="hyps">
      {H.map(h => (
        <article key={h.t} className="hyp">
          <h4>Hipótesis: {h.t}</h4>
          <dl className="kv"><div><dt>A favor</dt><dd>{h.for.join(' ')}</dd></div><div><dt>Riesgos</dt><dd>{h.risk.join(' ')}</dd></div><div><dt>Lagunas</dt><dd>{h.gaps.join(', ')}</dd></div><div><dt>Validar en persona</dt><dd>{h.val.join(' ')}</dd></div></dl>
        </article>
      ))}
      <p className="small muted">Sin modelo calibrado no damos probabilidad de éxito.</p>
    </div>
  )
}

/* V4.3 · Movement and demand: explicit «sin datos», and the conversion the person would need, only with their own count. */
export function Demand({ breakeven }: { breakeven: number | null }) {
  const [pass, setPass] = useState('')
  const r = calculate_required_conversion({ clients_day: breakeven, passages_day: pass, passages_method: 'conteo propio' })
  return (
    <div className="demand">
      <dl className="mx-gaps small">
        <div><dt>Personas que pasan por delante</dt><dd>Sin datos. No hay una fuente pública por calle para toda Barcelona; no lo estimamos.</dd></div>
        <div><dt>Transporte cercano</dt><dd>Sin incorporar (paradas TMB).</dd></div>
        <div><dt>Tráfico de vehículos</dt><dd>Sin incorporar. La congestión no es un número de coches, y un coche no es un cliente.</dd></div>
        <div><dt>Renta del barrio</dt><dd>Sin incorporar. La renta de los vecinos no es lo que gastan en tu local.</dd></div>
      </dl>
      <form className="conv" onSubmit={e => e.preventDefault()} aria-labelledby="cv-h">
        <h4 id="cv-h">Conversión que necesitarías</h4>
        <p className="small muted">Cuenta tú las personas que pasan por delante (15 minutos en varias franjas, dos laborables y un sábado) y escribe el total diario.</p>
        <label htmlFor="cv-p" className="small">Personas que pasan al día, según tu conteo</label>
        <input id="cv-p" className="sm-input" inputMode="numeric" value={pass} onChange={e => setPass(e.target.value.replace(/[^\d]/g, ''))} placeholder="p. ej. 2000" />
        <p className="small" role="status" aria-live="polite">{r.status === 'ok' ? <><b>{String(r.required_pct).replace('.', ',')} %</b> · {num(breakeven)} clientes al día para el equilibrio ÷ {num(Number(pass))} personas. {r.message}</> : r.message}</p>
      </form>
    </div>
  )
}
