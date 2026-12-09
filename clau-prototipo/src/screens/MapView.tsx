import { useMemo, useState } from 'react'
import { data, eur, go } from '../store'
import { Btn, Fict } from '../components/ui'

type Kind = 'unit' | 'comp' | 'shop' | 'vacant' | 'zone'
interface Pt { id: string; kind: Kind; x: number; y: number; label: string; cat?: string }
const M = 2 // metres per svg unit (illustrative)
const UNITS: Pt[] = [
  { id: 'unit-sm-01', kind: 'unit', x: 520, y: 390, label: 'SM-01' },
  { id: 'unit-gr-02', kind: 'unit', x: 300, y: 170, label: 'GR-02' },
  { id: 'unit-pn-03', kind: 'unit', x: 760, y: 450, label: 'PN-03' },
]
const ZONES = [
  { id: 'z1', d: 'M380 250 L600 230 L640 330 L470 360 Z', label: 'Zona A: condiciones adicionales para restauración' },
  { id: 'z2', d: 'M150 380 L300 360 L330 500 L170 520 Z', label: 'Zona B: densidad de restauración alcanzada' },
]
const CATS = ['Cafetería', 'Panadería', 'Healthy food', 'Restaurante nocturno']
const PL: Record<string, string> = { 'Cafetería': 'cafeterías', 'Panadería': 'panaderías', 'Healthy food': 'locales healthy food', 'Restaurante nocturno': 'restaurantes nocturnos' }
const land = (x: number, y: number) => y < 640 - (x - 560) * 0.55 && x > 40 && y > 40

function useSeeded() {
  return useMemo(() => {
    let s = 20261208
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647
    const pts: Pt[] = []
    const add = (kind: Kind, n: number, label: string) => { let k = 0; while (k < n) { const x = 60 + r() * 880, y = 60 + r() * 580; if (land(x, y)) { const cat = CATS[Math.floor(r() * 4)]; pts.push({ id: kind + k, kind, x, y, label, cat }); k++ } } }
    add('shop', 70, 'Comercio observado')
    add('comp', 26, 'Restauración observada')
    add('vacant', 11, 'Local sin actividad observada')
    // observations near SM-01 so the radius summary matches the passport (6 cafeterías in 300 m)
    ;[[470, 340], [585, 360], [560, 455], [440, 430], [610, 300], [430, 470], [540, 330], [495, 445]].forEach(([x, y], k) => pts.push({ id: 'compnear' + k, kind: 'comp', x, y, label: 'Restauración observada', cat: k < 6 ? 'Cafetería' : 'Panadería' }))
    ;[[560, 420], [470, 300]].forEach(([x, y], k) => pts.push({ id: 'vacnear' + k, kind: 'vacant', x, y, label: 'Local sin actividad observada' }))
    return pts
  }, [])
}

export function MapView() {
  const pts = useSeeded()
  const [layers, setLayers] = useState({ shop: true, comp: true, vacant: true, zone: true })
  const [cat, setCat] = useState('Cafetería')
  const [radius, setRadius] = useState(300)
  const [sel, setSel] = useState<Pt | { id: string; kind: 'zone'; label: string } | null>(UNITS[0])
  const origin = UNITS[0]
  const dist = (p: { x: number; y: number }) => Math.round(Math.hypot(p.x - origin.x, p.y - origin.y) * M / 10) * 10
  const inR = (p: Pt) => dist(p) <= radius
  const compsCat = pts.filter(p => p.kind === 'comp' && p.cat === cat)
  const nearComp = compsCat.filter(inR).length
  const nearVac = pts.filter(p => p.kind === 'vacant' && inR(p)).length
  const pick = (p: Pt | { id: string; kind: 'zone'; label: string }) => ({ role: 'button', tabIndex: 0, 'aria-label': p.label, onClick: () => setSel(p), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(p) } } })

  return (
    <main id="main" className="mapv">
      <div className="map-head">
        <h1>Mapa de inteligencia</h1>
        <p>Explora una idea por zona: competencia, comercio complementario, locales sin actividad observada y zonas con condiciones. No es un catálogo de locales en alquiler.</p>
      </div>
      <div className="map-grid">
        <aside className="map-ctrl">
          <label className="field"><span>¿Qué quieres abrir?</span>
            <select value={cat} onChange={e => setCat(e.target.value)}>{CATS.map(c => <option key={c}>{c}</option>)}</select>
          </label>
          <fieldset className="layers"><legend>Capas</legend>
            {([['comp', 'Competencia: ' + cat.toLowerCase(), 'k-comp'], ['shop', 'Comercio complementario', 'k-shop'], ['vacant', 'Sin actividad observada', 'k-vac'], ['zone', 'Zonas regulatorias', 'k-zone']] as const).map(([k, l, c]) => (
              <label key={k} className="check"><input type="checkbox" checked={layers[k]} onChange={() => setLayers({ ...layers, [k]: !layers[k] })} /><i className={'key ' + c} aria-hidden="true" />{l}</label>
            ))}
          </fieldset>
          <fieldset className="seg small" role="radiogroup"><legend>Área de influencia</legend>
            {[100, 300, 500].map(r => <label key={r}><input type="radio" name="rad" checked={radius === r} onChange={() => setRadius(r)} />{r} m</label>)}
          </fieldset>
          <div className="map-sum">
            <p><b>{nearComp}</b> {PL[cat]} a menos de {radius} m de SM-01</p>
            <p><b>{nearVac}</b> locales sin actividad observada en el mismo radio</p>
          </div>
          <p className="muted small">Datos simulados · actualizados el 8 dic 2026 · mapa ilustrativo, no a escala.</p>
        </aside>
        <div className="map-fig">
          <svg viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Mapa ilustrativo de Barcelona con capas">
            <defs>
              <pattern id="hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v10" stroke="var(--zone)" strokeWidth="3" /></pattern>
              <pattern id="mblocks" width="50" height="50" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
                <path d="M9 4h32l5 5v32l-5 5H9l-5-5V9z" fill="var(--block)" />
              </pattern>
            </defs>
            <rect width="1000" height="700" fill="var(--sea)" />
            
            <path d={`M0 0 H1000 V${640 - 440 * 0.55} L560 640 L0 640 Z`} fill="var(--landc)" />
            <path d={`M0 0 H1000 V${640 - 440 * 0.55} L560 640 L0 640 Z`} fill="url(#mblocks)" />
            <path d="M40 620 L960 120" stroke="var(--avenue)" strokeWidth="14" />
            <path d="M80 60 L700 680" stroke="var(--avenue)" strokeWidth="10" opacity=".8" />
            <ellipse cx="840" cy="250" rx="70" ry="45" fill="var(--park)" />
            <text x="840" y="255" textAnchor="middle" className="mlab">Parque</text>
            <text x="880" y="560" className="mlab sea">Mar</text>
            {layers.zone && ZONES.map(z => <path key={z.id} d={z.d} fill="url(#hatch)" stroke="var(--zone)" strokeWidth="2" className={'zone' + (sel?.id === z.id ? ' on' : '')} {...pick({ id: z.id, kind: 'zone', label: z.label })} />)}
            <circle cx={origin.x} cy={origin.y} r={radius / M} fill="var(--verm)" fillOpacity=".08" stroke="var(--verm)" strokeDasharray="6 5" strokeWidth="2" />
            {layers.shop && pts.filter(p => p.kind === 'shop').map(p => <circle key={p.id} cx={p.x} cy={p.y} r="4" fill="var(--shop)" />)}
            {layers.vacant && pts.filter(p => p.kind === 'vacant').map(p => <circle key={p.id} cx={p.x} cy={p.y} r="8" fill="var(--landc)" stroke="var(--ink)" strokeWidth="2" strokeDasharray="3 2" className={'hit' + (sel?.id === p.id ? ' on' : '')} {...pick(p)} />)}
            {layers.comp && compsCat.map(p => <rect key={p.id} x={p.x - 7} y={p.y - 7} width="14" height="14" fill="var(--blue)" className={'hit' + (sel?.id === p.id ? ' on' : '')} {...pick({ ...p, label: cat + ' observada' })} />)}
            {UNITS.map(u => (
              <g key={u.id} className={'hit unit' + (sel?.id === u.id ? ' on' : '')} {...pick(u)}>
                <path d={`M${u.x} ${u.y + 4} l-13 -22 a15 15 0 1 1 26 0z`} fill="var(--verm)" stroke="var(--ink)" strokeWidth="2" />
                <text x={u.x + 18} y={u.y - 20} className="mlab strong">{u.label}</text>
              </g>
            ))}
          </svg>
        </div>
        <aside className="map-card" aria-live="polite">
          {!sel && <p className="muted">Selecciona un punto, un local o una zona para ver su ficha.</p>}
          {sel && sel.kind === 'unit' && (() => { const u = data.commercial_units.find(x => x.id === sel.id)!; return (
            <>
              <h2>{u.code} · {u.district}</h2><p>{u.name}. {u.surface_m2} m², {eur(u.rent_month)}/mes, {u.traspaso ? 'traspaso ' + eur(u.traspaso) : 'sin traspaso'}.</p>
              <p>Adecuación para cafetería: <b>{u.fit_cafe}/100</b> (demostrativa).</p>
              {u.id === 'unit-sm-01' ? <Btn to="pasaporte">Abrir pasaporte</Btn> : <Btn to="comparar">Ver en la comparación</Btn>}
            </>
          ) })()}
          {sel && sel.kind === 'comp' && <><h2>{cat} observada</h2><p>A unos {dist(sel as Pt)} m de SM-01. Observación simulada; no conocemos su licencia ni su facturación.</p></>}
          {sel && sel.kind === 'vacant' && <><h2>Local sin actividad observada</h2><p>A unos {dist(sel as Pt)} m de SM-01. No es un anuncio: Clau no sabe si está disponible ni en qué condiciones.</p><button className="btn ghost" onClick={() => go('intake')}>Analizar una dirección</button></>}
          {sel && sel.kind === 'zone' && <><h2>{sel.label.split(':')[0]}</h2><p>{sel.label.split(':')[1]} (ficticia). Una zona con condiciones no significa prohibición: hay que leer la norma para tu actividad.</p><Btn kind="ghost" to="pasaporte-licencias">Cómo leemos las normas</Btn></>}
          <p className="muted small">El naranja marca selección y locales analizados, no aprobación de licencia.</p>
        </aside>
      </div>
      <Fict>Mapa, puntos y zonas inventados para la demostración. Visión futura, no parte del primer MVP.</Fict>
    </main>
  )
}
