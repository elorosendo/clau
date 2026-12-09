/* V4.2 · Illustrative placeholders from Clau_V4_2_Kit (02-placeholders, WebP 1200×800, 3:2, files unchanged).
   They are geometric, fictional scenes: never photos, maps, real premises or brands. Every one carries the
   manifest alt text and, where it could be mistaken for a real place, the visible caption «Imagen ilustrativa».
   Bundled into the page (no remote images). Replace with authorised, identified photos when available. */
import vilaDeGracia from '../assets/ph/barrios/vila-de-gracia.webp'
import santAntoni from '../assets/ph/barrios/sant-antoni.webp'
import elClot from '../assets/ph/barrios/el-clot.webp'
import elPoblenou from '../assets/ph/barrios/el-poblenou.webp'
import cornerStorefront from '../assets/ph/locales/corner-storefront.webp'
import emptyInterior from '../assets/ph/locales/empty-interior.webp'
import formerRestaurant from '../assets/ph/locales/former-restaurant.webp'
import retailFront from '../assets/ph/locales/retail-front.webp'
import specialtyCoffee from '../assets/ph/conceptos/specialty-coffee.webp'
import bakeryCoffee from '../assets/ph/conceptos/bakery-coffee.webp'
import fastCasual from '../assets/ph/conceptos/fast-casual.webp'
import independentRetail from '../assets/ph/conceptos/independent-retail.webp'

/** id → file and alt text, copied from 02-placeholders/manifest.json. */
export const PH = {
  'vila-de-gracia': { src: vilaDeGracia, alt: 'Ilustración conceptual de una plaza con pequeños comercios. No representa una ubicación real.' },
  'sant-antoni': { src: santAntoni, alt: 'Ilustración urbana conceptual con esquina achaflanada y comercios. No es un mapa ni una fotografía del barrio.' },
  'el-clot': { src: elClot, alt: 'Escena gráfica ficticia de una calle de comercio de proximidad.' },
  'el-poblenou': { src: elPoblenou, alt: 'Composición ficticia de arquitectura industrial y residencial, con comercio en planta baja.' },
  'corner-storefront': { src: cornerStorefront, alt: 'Fachada comercial de esquina imaginaria con escaparates.' },
  'empty-interior': { src: emptyInterior, alt: 'Interior comercial vacío ficticio, con luz y grandes ventanas.' },
  'former-restaurant': { src: formerRestaurant, alt: 'Interior ficticio de un antiguo restaurante, con barra y mesas.' },
  'retail-front': { src: retailFront, alt: 'Fachada ficticia de un local comercial con escaparate amplio.' },
  'specialty-coffee': { src: specialtyCoffee, alt: 'Ilustración de un concepto ficticio de cafetería de especialidad.' },
  'bakery-coffee': { src: bakeryCoffee, alt: 'Ilustración de un concepto ficticio de panadería y cafetería.' },
  'fast-casual': { src: fastCasual, alt: 'Concepto gráfico ficticio de restauración rápida informal.' },
  'independent-retail': { src: independentRetail, alt: 'Ilustración ficticia de una tienda independiente de estilo contemporáneo.' },
} as const
export type PhId = keyof typeof PH

/** Featured barrio slug → placeholder. Other barrios keep the original block geometry. */
export const BARRIO_PH: Record<string, PhId> = { 'vila-de-gracia': 'vila-de-gracia', 'sant-antoni': 'sant-antoni', clot: 'el-clot', poblenou: 'el-poblenou' }
/** Fictional franchise id → concept placeholder (the fourth concept image is not a franchise). */
export const FRANCHISE_PH: Record<string, PhId> = { 'ejemplo-a': 'specialty-coffee', 'ejemplo-b': 'bakery-coffee', 'ejemplo-c': 'fast-casual' }

/** 3:2 figure with width/height (no layout shift), lazy below the fold, caption on the image. */
export function Photo({ id, eager = false, caption = 'Imagen ilustrativa', className = '' }: { id: PhId; eager?: boolean; caption?: string | null; className?: string }) {
  const ph = PH[id]
  return (
    <figure className={'ph ' + className}>
      <img src={ph.src} alt={ph.alt} width={1200} height={800} loading={eager ? 'eager' : 'lazy'} decoding="async" data-ph={id} />
      {caption && <figcaption className="img-cap">{caption}</figcaption>}
    </figure>
  )
}
