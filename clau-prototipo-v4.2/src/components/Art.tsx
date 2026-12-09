/* Original illustrations: chamfered Eixample block, shopfront with half-raised shutter, rings of influence. */
export function Shopfront({ shutter = 0.55, sign = 'clau.' }: { shutter?: number; sign?: string }) {
  const sh = 150 * shutter
  return (
    <g>
      <rect x="0" y="0" width="300" height="260" fill="#FAF8F4" />
      {[30, 120, 210].map(x => <g key={x}><rect x={x} y="14" width="60" height="44" fill="#BDB6F2" stroke="#0E0E0E" strokeWidth="2" /><path d={`M${x + 30} 14v44`} stroke="#0E0E0E" strokeWidth="1.2" /><rect x={x - 4} y="58" width="68" height="6" fill="#0E0E0E" /></g>)}
      <rect x="0" y="80" width="300" height="26" fill="#0E0E0E" />
      <text x="20" y="99" fill="#FAF8F4" fontFamily="Hanken Grotesk, Arial, sans-serif" fontSize="20">{sign}</text>
      <rect x="18" y="106" width="200" height="154" fill="#1a1a1a" />
      <rect x="30" y={106 + sh} width="176" height={154 - sh} fill="#F2E443" opacity=".55" />
      <rect x="18" y="106" width="200" height={sh} fill="#FF5B2E" />
      {Array.from({ length: Math.floor(sh / 7) }, (_, i) => <path key={i} d={`M18 ${110 + i * 7}h200`} stroke="#d9431c" strokeWidth="1.4" />)}
      <rect x="18" y={106 + sh - 6} width="200" height="6" fill="#0E0E0E" />
      <rect x="232" y="122" width="54" height="138" fill="#BDB6F2" stroke="#0E0E0E" strokeWidth="2" />
      <rect x="240" y="132" width="38" height="70" fill="none" stroke="#0E0E0E" strokeWidth="1.2" />
      <circle cx="276" cy="212" r="3" fill="#0E0E0E" />
      <rect x="0" y="252" width="300" height="8" fill="#0E0E0E" />
    </g>
  )
}

export function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 560 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Ilustración: fachada de un local con la persiana a medio subir, una manzana achaflanada y anillos de entorno">
      <defs>
        
        <clipPath id="ovA"><path d="M120 70h330l60 60v470H120z" /></clipPath>
        <clipPath id="ovB"><circle cx="110" cy="130" r="92" /></clipPath>
        <pattern id="blocks" width="64" height="64" patternUnits="userSpaceOnUse"><path d="M14 6h36l8 8v36l-8 8H14l-8-8V14z" fill="#FAF8F4" stroke="#0E0E0E" strokeWidth="1.1" /></pattern>
      </defs>
      <rect width="560" height="600" fill="#BDB6F2" /><circle cx="470" cy="520" r="120" fill="#F2E443" />
      <g clipPath="url(#ovA)">
        <rect x="120" y="70" width="400" height="530" fill="#FAF8F4" />
        <g transform="translate(150 250) scale(1.12)"><Shopfront /></g>
        <rect x="120" y="545" width="400" height="60" fill="#8E8A1E" />
        <path d="M120 545h400" stroke="#0E0E0E" strokeWidth="2" />
      </g>
      <path d="M120 70h330l60 60v470" fill="none" stroke="#0E0E0E" strokeWidth="2" />
      <g clipPath="url(#ovB)">
        <rect x="0" y="30" width="220" height="200" fill="url(#blocks)" />
        <path d="M10 220L210 40" stroke="#FF5B2E" strokeWidth="9" />
        <circle cx="110" cy="130" r="9" fill="#FF5B2E" stroke="#0E0E0E" strokeWidth="2" />
      </g>
      <circle cx="110" cy="130" r="92" fill="none" stroke="#0E0E0E" strokeWidth="1.5" />
      {[40, 66, 92].map(r => <circle key={r} cx="470" cy="520" r={r} fill="none" stroke="#0E0E0E" strokeWidth="1.3" strokeDasharray={r === 92 ? '0' : '4 5'} />)}
      <circle cx="470" cy="520" r="8" fill="#FF5B2E" stroke="#0E0E0E" strokeWidth="2" />
    </svg>
  )
}

export function Wordmark() { return <span className="wordmark">clau<span>.</span></span> }
