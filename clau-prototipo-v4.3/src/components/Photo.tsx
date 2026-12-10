/* V4.3 · Photography (curadoria fotográfica V4.3, 10/12/2026) with the V4.2 illustrative placeholders kept as fallback.
   Two kinds, never mixed up:
   - «documental»: an identified real place on the date of the photo (Wikimedia Commons). It documents the place,
     not its commercial situation today. Caption: place, year, author and licence.
   - «ilustrativa»: generic reference (Unsplash). Never a Clau address, premises, franchise or brand. Caption «Imagen ilustrativa».
   Files: 3:2 crops exported to WebP at 480, 960 and 1440 px (tools/photos.md). The page embeds 480 and 960; the
   hosted build also serves 1440 from photos/. If an image fails to load, the original V4.2 illustration replaces it. */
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

import gracia480 from '../assets/photos/barrio-gracia-480.webp'
import gracia960 from '../assets/photos/barrio-gracia-960.webp'
import santAntoni480 from '../assets/photos/barrio-sant-antoni-480.webp'
import santAntoni960 from '../assets/photos/barrio-sant-antoni-960.webp'
import clot480 from '../assets/photos/barrio-el-clot-480.webp'
import clot960 from '../assets/photos/barrio-el-clot-960.webp'
import poblenou480 from '../assets/photos/barrio-poblenou-480.webp'
import poblenou960 from '../assets/photos/barrio-poblenou-960.webp'
import coffee480 from '../assets/photos/concept-coffee-480.webp'
import coffee960 from '../assets/photos/concept-coffee-960.webp'
import bakery480 from '../assets/photos/concept-bakery-480.webp'
import bakery960 from '../assets/photos/concept-bakery-960.webp'
import restaurant480 from '../assets/photos/concept-restaurant-480.webp'
import restaurant960 from '../assets/photos/concept-restaurant-960.webp'
import retail480 from '../assets/photos/concept-retail-480.webp'
import retail960 from '../assets/photos/concept-retail-960.webp'
import storefront480 from '../assets/photos/space-storefront-480.webp'
import storefront960 from '../assets/photos/space-storefront-960.webp'
import renovation480 from '../assets/photos/space-renovation-480.webp'
import renovation960 from '../assets/photos/space-renovation-960.webp'

/** V4.2 placeholders (Clau_V4_2_Kit, geometric, fictional): only a fallback now. */
const PH = {
  'vila-de-gracia': vilaDeGracia, 'sant-antoni': santAntoni, 'el-clot': elClot, 'el-poblenou': elPoblenou,
  'corner-storefront': cornerStorefront, 'empty-interior': emptyInterior, 'former-restaurant': formerRestaurant, 'retail-front': retailFront,
  'specialty-coffee': specialtyCoffee, 'bakery-coffee': bakeryCoffee, 'fast-casual': fastCasual, 'independent-retail': independentRetail,
} as const

export interface PhotoMeta {
  id: string; kind: 'documental' | 'ilustrativa'; s480: string; s960: string; alt: string; fallback: keyof typeof PH
  place: string | null; taken: string | null; author: string; license: string; licenseUrl: string; source: string; sourceUrl: string; changes: string
}
const CROP = 'Recortada a 3:2 y convertida a WebP (480, 960 y 1440 px).'
export const PHOTOS = {
  'barrio-gracia': { id: 'barrio-gracia', kind: 'documental', s480: gracia480, s960: gracia960, fallback: 'vila-de-gracia', alt: 'Plaça de la Virreina, en la Vila de Gràcia, con la iglesia de Sant Joan al fondo, árboles y gente paseando.', place: 'Plaça de la Virreina, Vila de Gràcia', taken: '2024', author: 'Joe Mabel', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', source: 'Wikimedia Commons', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Esgl%C3%A9sia_de_Sant_Joan_de_Gr%C3%A0cia,_Barcelona,_Pla%C3%A7a_de_la_Virreina,_Barcelona.jpg', changes: CROP + ' La versión adaptada se comparte con la misma licencia CC BY-SA 4.0.' },
  'barrio-sant-antoni': { id: 'barrio-sant-antoni', kind: 'documental', s480: santAntoni480, s960: santAntoni960, fallback: 'sant-antoni', alt: 'Fachada de hierro y ladrillo del Mercat de Sant Antoni, vista desde la calle en un día soleado.', place: 'Mercat de Sant Antoni', taken: '2023', author: 'Julian Lupyan', license: 'CC0 1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', source: 'Wikimedia Commons', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mercat_de_Sant_Antoni,_Barcelona.jpg', changes: CROP },
  'barrio-el-clot': { id: 'barrio-el-clot', kind: 'documental', s480: clot480, s960: clot960, fallback: 'el-clot', alt: 'Mercat del Clot, edificio de ladrillo y vidrio, con terrazas y gente sentada delante.', place: 'Mercat del Clot', taken: '2024', author: 'Enric', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', source: 'Wikimedia Commons', sourceUrl: 'https://commons.wikimedia.org/wiki/File:159_Mercat_del_Clot_(Barcelona),_angle_nord-est.jpg', changes: CROP },
  'barrio-poblenou': { id: 'barrio-poblenou', kind: 'documental', s480: poblenou480, s960: poblenou960, fallback: 'el-poblenou', alt: 'Rambla del Poblenou bajo los plátanos, con terrazas, comercios en planta baja y gente caminando.', place: 'Rambla del Poblenou', taken: '2024', author: 'Pere López Brosa', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', source: 'Wikimedia Commons', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Rambla_del_Poblenou_-_20240531_114056.jpg', changes: 'Original vertical: recorte horizontal 3:2 centrado en la calle y las terrazas. ' + CROP + ' La versión adaptada se comparte con la misma licencia CC BY-SA 4.0.' },
  'concept-coffee': { id: 'concept-coffee', kind: 'ilustrativa', s480: coffee480, s960: coffee960, fallback: 'specialty-coffee', alt: 'Barra de una cafetería en blanco y negro, con molinillo y máquina de espresso. Imagen genérica: no es un negocio de Clau.', place: null, taken: null, author: 'Haberdoedas', license: 'Licencia Unsplash', licenseUrl: 'https://unsplash.com/license', source: 'Unsplash', sourceUrl: 'https://unsplash.com/photos/barista-working-behind-a-coffee-shop-counter-jC_SGbAVGU8', changes: CROP },
  'concept-bakery': { id: 'concept-bakery', kind: 'ilustrativa', s480: bakery480, s960: bakery960, fallback: 'bakery-coffee', alt: 'Panes de masa madre en el expositor de una panadería. Imagen genérica: no es un negocio de Clau.', place: null, taken: null, author: 'tommao wang', license: 'Licencia Unsplash', licenseUrl: 'https://unsplash.com/license', source: 'Unsplash', sourceUrl: 'https://unsplash.com/photos/assortment-of-artisanal-sourdough-breads-in-a-bakery-display-8tIB5BBc6fc', changes: CROP },
  'concept-restaurant': { id: 'concept-restaurant', kind: 'ilustrativa', s480: restaurant480, s960: restaurant960, fallback: 'fast-casual', alt: 'Comedor de un restaurante con mesas puestas y sillones naranjas. Imagen genérica: no es un local de Clau.', place: null, taken: null, author: 'Antonio Araujo', license: 'Licencia Unsplash', licenseUrl: 'https://unsplash.com/license', source: 'Unsplash', sourceUrl: 'https://unsplash.com/photos/cozy-restaurant-interior-with-tables-and-seating-yQYtdkKOLnQ', changes: CROP },
  'concept-retail': { id: 'concept-retail', kind: 'ilustrativa', s480: retail480, s960: retail960, fallback: 'retail-front', alt: 'Interior de una tienda de ropa con vestidos colgados y un sillón. Imagen genérica: no es un local de Clau.', place: null, taken: null, author: 'Caroline Badran', license: 'Licencia Unsplash', licenseUrl: 'https://unsplash.com/license', source: 'Unsplash', sourceUrl: 'https://unsplash.com/photos/a-boutique-clothing-store-interior-with-dresses-and-accessories-wNudbCFp78k', changes: CROP },
  'space-storefront': { id: 'space-storefront', kind: 'ilustrativa', s480: storefront480, s960: storefront960, fallback: 'corner-storefront', alt: 'Escaparate de una cafetería visto desde la calle. Imagen genérica: no es ningún local analizado ni un anuncio.', place: null, taken: null, author: 'Kouji Tsuru', license: 'Licencia Unsplash', licenseUrl: 'https://unsplash.com/license', source: 'Unsplash', sourceUrl: 'https://unsplash.com/photos/a-store-front-with-a-window-that-has-a-coffee-shop-inside-of-it-jmuoZrIH70g', changes: CROP },
  'space-renovation': { id: 'space-renovation', kind: 'ilustrativa', s480: renovation480, s960: renovation960, fallback: 'empty-interior', alt: 'Nave interior vacía con luz entrando por las ventanas. Imagen genérica: no es ningún local analizado.', place: null, taken: null, author: 'Panos Katsigiannis', license: 'Licencia Unsplash', licenseUrl: 'https://unsplash.com/license', source: 'Unsplash', sourceUrl: 'https://unsplash.com/photos/empty-industrial-space-with-sunlight-streaming-through-windows-fdosDKSj0Uo', changes: CROP },
} satisfies Record<string, PhotoMeta>
export type PhId = keyof typeof PHOTOS
export const PHOTO_LIST: PhotoMeta[] = Object.values(PHOTOS)

/** Featured barrio slug → documentary photo of that barrio. Other barrios keep the original block geometry. */
export const BARRIO_PH: Record<string, PhId> = { 'vila-de-gracia': 'barrio-gracia', 'sant-antoni': 'barrio-sant-antoni', clot: 'barrio-el-clot', poblenou: 'barrio-poblenou' }
/** Fictional franchise id → illustrative concept photo. */
export const FRANCHISE_PH: Record<string, PhId> = { 'ejemplo-a': 'concept-coffee', 'ejemplo-b': 'concept-bakery', 'ejemplo-c': 'concept-restaurant' }

export const shortCredit = (m: PhotoMeta) => m.kind === 'documental' ? `${m.place}, ${m.taken} · Foto: ${m.author}, ${m.license}` : `Imagen ilustrativa · ${m.author} / ${m.source}`

/** 3:2 figure with width/height (no layout shift), lazy below the fold, caption on the image.
    caption: undefined = the photo's own caption (documentary credit or «Imagen ilustrativa»); string = override; null = none. */
export function Photo({ id, eager = false, caption, className = '', sizes = '(max-width: 700px) 100vw, 480px' }: { id: PhId; eager?: boolean; caption?: string | null; className?: string; sizes?: string }) {
  const m: PhotoMeta = PHOTOS[id]
  const cap = caption === undefined ? shortCredit(m) : caption
  return (
    <figure className={'ph ' + className} data-kind={m.kind}>
      <img src={m.s960} srcSet={`${m.s480} 480w, ${m.s960} 960w`} sizes={sizes} alt={m.alt} width={960} height={640} loading={eager ? 'eager' : 'lazy'} decoding="async" data-ph={id}
        onError={e => { const t = e.currentTarget; if (t.dataset.fallback) return; t.dataset.fallback = '1'; t.removeAttribute('srcset'); t.src = PH[m.fallback]; t.alt = 'Ilustración: la fotografía no se pudo cargar.' }} />
      {cap && <figcaption className="img-cap">{cap}</figcaption>}
    </figure>
  )
}
