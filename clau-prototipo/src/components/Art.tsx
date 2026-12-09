/* Original illustrations for Clau: shopfronts, chamfered city blocks, areas of influence.
   Drawn in-house; not photographs of any analysed unit. */

export function Shopfront({ shutter = 0.55, sign = 'clau.' }: { shutter?: number; sign?: string }) {
  const sh = 150 * shutter
  return (
    <g>
      <rect x="0" y="0" width="300" height="260" fill="var(--lime)" />
      {/* upper floor windows */}
      {[30, 120, 210].map(x => <g key={x}><rect x={x} y="14" width="60" height="44" fill="var(--sky)" stroke="var(--ink-fix)" strokeWidth="2" /><path d={`M${x + 30} 14v44`} stroke="var(--ink-fix)" strokeWidth="1.2" /><rect x={x - 4} y="58" width="68" height="6" fill="var(--ink-fix)" /></g>)}
      {/* fascia */}
      <rect x="0" y="80" width="300" height="26" fill="var(--ink-fix)" />
      <text x="20" y="99" fill="var(--lime)" fontFamily="Instrument Serif, Georgia, serif" fontSize="20">{sign}</text>
      {/* shop opening */}
      <rect x="18" y="106" width="200" height="154" fill="#2b1512" />
      <rect x="30" y={106 + sh} width="176" height={154 - sh} fill="var(--soft)" opacity=".55" />
      <path d={`M30 ${150 + sh * .2}h176`} stroke="var(--lime)" strokeWidth="1" opacity=".3" />
      {/* rolling shutter */}
      <rect x="18" y="106" width="200" height={sh} fill="var(--verm)" />
      {Array.from({ length: Math.floor(sh / 7) }, (_, i) => <path key={i} d={`M18 ${110 + i * 7}h200`} stroke="#b8330c" strokeWidth="1.4" />)}
      <rect x="18" y={106 + sh - 6} width="200" height="6" fill="var(--ink-fix)" />
      {/* door */}
      <rect x="232" y="122" width="54" height="138" fill="var(--sky)" stroke="var(--ink-fix)" strokeWidth="2" />
      <rect x="240" y="132" width="38" height="70" fill="none" stroke="var(--ink-fix)" strokeWidth="1.2" />
      <circle cx="276" cy="212" r="3" fill="var(--ink-fix)" />
      <rect x="0" y="252" width="300" height="8" fill="var(--ink-fix)" />
    </g>
  )
}

export function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 560 620" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Ilustración: fachada de un local con la persiana a medio subir y planta de manzanas de la ciudad">
      <defs>
        <clipPath id="ovA"><ellipse cx="300" cy="330" rx="190" ry="250" transform="rotate(-14 300 330)" /></clipPath>
        <clipPath id="ovB"><ellipse cx="128" cy="138" rx="104" ry="84" /></clipPath>
        <clipPath id="ovC"><circle cx="470" cy="560" r="72" /></clipPath>
        <pattern id="blocks" width="70" height="70" patternUnits="userSpaceOnUse">
          <path d="M14 6h42l8 8v42l-8 8H14l-8-8V14z" fill="var(--lime)" stroke="var(--ink-fix)" strokeWidth="1.2" />
          <path d="M22 22h26v26H22z" fill="var(--soft)" opacity=".5" />
        </pattern>
      </defs>
      <rect width="560" height="620" fill="var(--sky)" />
      <g clipPath="url(#ovA)">
        <rect x="90" y="60" width="420" height="560" fill="var(--lime)" />
        <g transform="translate(120 210) scale(1.18)"><Shopfront /></g>
        <rect x="90" y="520" width="420" height="100" fill="#d9cdb8" />
        <path d="M90 520h420" stroke="var(--ink-fix)" strokeWidth="2" />
      </g>
      <g clipPath="url(#ovB)">
        <rect x="0" y="40" width="240" height="200" fill="url(#blocks)" />
        <path d="M0 230L240 60" stroke="var(--verm)" strokeWidth="10" />
      </g>
      <g clipPath="url(#ovC)">
        <rect x="390" y="480" width="160" height="160" fill="var(--soft)" />
        {[18, 34, 50, 66].map(r => <circle key={r} cx="470" cy="560" r={r} fill="none" stroke="var(--ink-fix)" strokeWidth="1.5" />)}
        <circle cx="470" cy="560" r="7" fill="var(--verm)" stroke="var(--ink-fix)" strokeWidth="2" />
      </g>
    </svg>
  )
}

export function FacadeCover() {
  return (
    <svg className="cover-art" viewBox="0 0 300 260" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Ilustración genérica de un local; no es una fotografía del local analizado">
      <Shopfront shutter={0.82} sign="SM-01" />
    </svg>
  )
}

export function Rings({ size = 220 }: { size?: number }) {
  const c = size / 2
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="rings">
      {[0.92, 0.72, 0.52, 0.32].map((k, i) => <circle key={k} cx={c} cy={c} r={c * k} fill={i % 2 ? 'var(--soft)' : 'var(--verm)'} opacity={0.35 + i * 0.18} />)}
      {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return <line key={i} x1={c} y1={c} x2={c + Math.cos(a) * c * 0.92} y2={c + Math.sin(a) * c * 0.92} stroke="#fffcf6" strokeWidth="1" opacity=".6" /> })}
      <circle cx={c} cy={c} r="8" fill="#fffcf6" stroke="var(--ink-fix)" strokeWidth="2" />
    </svg>
  )
}

export function Wordmark() {
  return <span className="wordmark">clau<span>.</span></span>
}
