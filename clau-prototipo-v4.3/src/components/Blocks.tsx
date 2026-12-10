/* V4.1 · Original block geometry (the chamfered Barcelona «manzana» of the Clau kit), drawn inline so the
   standalone HTML never depends on external images. Always decorative: aria-hidden, no data encoded. */
import { useEffect, useState } from 'react'
import { bcnStage, onBcnStage, type BcnStage } from '../data/bcn'

export type Cell = 'n' | 'k' | 'o' | 'w' | 'door' | 'l'
const FILL: Record<Exclude<Cell, 'door'>, string> = { n: '#E2DCD0', k: '#0E0E0E', o: '#FF5B2E', w: '#FAF8F4', l: '#BDB6F2' }

function block(x: number, y: number, s: number, hole: boolean) {
  const c = s * 0.23, h = s * 0.32, hs = s * 0.36
  const o = `M${x + c} ${y}H${x + s - c}L${x + s} ${y + c}V${y + s - c}L${x + s - c} ${y + s}H${x + c}L${x} ${y + s - c}V${y + c}Z`
  return hole ? o + `M${x + h} ${y + h}H${x + h + hs}V${y + h + hs}H${x + h}Z` : o
}

/** A grid of blocks. `cells` is read row by row. */
export function Blocks({ cols, cells, size = 44, gap = 8, bg, className, style }: { cols: number; cells: Cell[]; size?: number; gap?: number; bg?: string; className?: string; style?: React.CSSProperties }) {
  const rows = Math.ceil(cells.length / cols)
  const W = cols * size + (cols - 1) * gap, H = rows * size + (rows - 1) * gap
  return (
    <svg className={'blocks ' + (className ?? '')} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false" style={{ background: bg, ...style }}>
      {cells.map((c, i) => {
        const x = (i % cols) * (size + gap), y = Math.floor(i / cols) * (size + gap)
        if (c === 'door') return (
          <g key={i}>
            <path d={block(x, y, size, false)} fill="#FF5B2E" />
            <rect x={x + size * 0.3} y={y + size * 0.26} width={size * 0.36} height={size * 0.5} fill="#FAF8F4" />
            <path d={`M${x + size * 0.3} ${y + size * 0.26}L${x + size * 0.56} ${y + size * 0.36}V${y + size * 0.92}L${x + size * 0.3} ${y + size * 0.76}Z`} fill="#0E0E0E" />
          </g>)
        return <path key={i} d={block(x, y, size, true)} fill={FILL[c]} fillRule="evenodd" />
      })}
    </svg>
  )
}

/** Hero anchor: a neutral grid with one orange open block. */
export function HeroGrid({ className }: { className?: string }) {
  const cells: Cell[] = Array(15).fill('n'); cells[7] = 'door'
  return <Blocks cols={5} cells={cells} size={56} gap={10} className={className} />
}

/** Seeded pattern for a place card: same slug, same picture. Illustration only, it encodes no data. */
export function PlaceArt({ seed, tone = '#EEEAE2', empty = false }: { seed: string; tone?: string; empty?: boolean }) {
  let h = 0; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  // calm by default: off-white blocks, a few black ones, one orange (or none, for «nothing here yet»)
  const cells: Cell[] = Array.from({ length: 12 }, (_, i) => empty ? 'n' : ((h >> ((i * 3) % 26)) & 7) < 2 ? 'k' : 'w')
  if (!empty) cells[h % 12] = 'o'
  return <Blocks cols={6} cells={cells} size={30} gap={6} bg={tone} className="place-art" style={{ padding: 14 }} />
}

const STAGES: { id: Exclude<BcnStage, 'idle' | 'listo'>; label: string }[] = [
  { id: 'descomprimir', label: 'Abriendo el censo municipal de locales (2016–2024)' },
  { id: 'leer', label: 'Leyendo unos 161.000 registros' },
  { id: 'indexar', label: 'Ordenando calles, números y barrios' },
]
/** Census loading, shown only while the real load runs. Each line changes when that step actually starts. */
export function Investigating({ title = 'Estamos preparando los datos de Barcelona.', sub }: { title?: string; sub?: string }) {
  const [st, setSt] = useState<BcnStage>(bcnStage())
  useEffect(() => onBcnStage(setSt), [])
  const idx = st === 'listo' ? STAGES.length : Math.max(0, STAGES.findIndex(s => s.id === st))
  const cells: Cell[] = Array.from({ length: 8 }, (_, i) => i < idx * 2 + 1 ? 'k' : 'w'); if (idx < STAGES.length) cells[Math.min(7, idx * 2 + 1)] = 'o'
  return (
    <div className="inv" role="status" aria-live="polite">
      <p className="inv-t">{title}</p>
      {sub && <p className="small muted">{sub}</p>}
      <Blocks cols={4} cells={cells} size={46} gap={10} bg="#BDB6F2" className="inv-grid" style={{ padding: 18 }} />
      <ol className="inv-steps">
        {STAGES.map((s, i) => <li key={s.id} className={i < idx ? 'done' : i === idx ? 'now' : ''}><span aria-hidden="true">{i < idx ? '✓' : i === idx ? '◐' : '○'}</span> {s.label}<span className="sr">{i < idx ? ' (hecho)' : i === idx ? ' (en curso)' : ' (pendiente)'}</span></li>)}
      </ol>
      <p className="small muted">Pasa una vez por visita: todo se calcula en tu navegador.</p>
    </div>
  )
}
