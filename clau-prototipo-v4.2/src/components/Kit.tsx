/* V4 · Illustrations from Clau_Illustrations_Kit v1.0 (src/assets/kit, files unchanged) plus one new icon
   (assets/clau/balloon.svg). Decorative by default (alt=""). Brand shapes never signal risk, success or approval. */
import acquire from '../assets/kit/acquire.svg'
import brand from '../assets/kit/brand.svg'
import build from '../assets/kit/build.svg'
import c360 from '../assets/kit/clau-360.svg'
import emptyProject from '../assets/kit/empty-project.svg'
import financial from '../assets/kit/financial-simulator.svg'
import find from '../assets/kit/find.svg'
import layers from '../assets/kit/intelligence-layers.svg'
import license from '../assets/kit/license-documents.svg'
import history from '../assets/kit/location-history.svg'
import market from '../assets/kit/market-context.svg'
import missing from '../assets/kit/missing-evidence.svg'
import openBlock from '../assets/kit/open-block.svg'
import operate from '../assets/kit/operate.svg'
import technical from '../assets/kit/technical-feasibility.svg'
import urbanGrid from '../assets/kit/urban-grid.svg'
import balloon from '../assets/clau/balloon.svg'

export const KIT = { acquire, brand, build, c360, emptyProject, financial, find, layers, license, history, market, missing, openBlock, operate, technical, urbanGrid, balloon } as const
export type KitId = keyof typeof KIT
/** Suggested backgrounds from the kit manifest. */
export const KIT_BG: Partial<Record<KitId, string>> = { find: '#F2E443', acquire: '#FF5B2E', build: '#DCE5D8', operate: '#8E8A1E', brand: '#BDB6F2', c360: '#FAF8F4', openBlock: '#F2E443', layers: '#BDB6F2', urbanGrid: '#EEEAE2', license: '#DCE5D8', technical: '#DCE5D8', history: '#EEEAE2', market: '#F2E443', financial: '#BDB6F2', balloon: '#F2E443' }

export function Ill({ id, size = 96, alt = '', className = '' }: { id: KitId; size?: number; alt?: string; className?: string }) {
  return <img className={'ill ' + className} src={KIT[id]} width={size} height={size} alt={alt} decoding="async" aria-hidden={alt ? undefined : true} />
}
/** Service id → pack illustration (services detail pages only). */
export const SERVICE_ILL: Record<string, KitId> = { find: 'find', acquire: 'acquire', build: 'build', operate: 'operate', brand: 'brand', c360: 'c360', explore: 'urbanGrid', report: 'layers', expert: 'technical' }
