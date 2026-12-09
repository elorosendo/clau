// Build-time visual skin. v1: editorial (Instrument Serif, Vermilion/Sky). v2: Swiss modular cards.
export const SKIN: 'v1' | 'v2' = import.meta.env.VITE_SKIN === 'v2' ? 'v2' : 'v1'
if (SKIN === 'v2') document.documentElement.classList.add('v2')
