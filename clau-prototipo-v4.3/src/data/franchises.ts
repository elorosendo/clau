/* V4 · Franchise intelligence, prototype fixtures. Three FICTIONAL profiles with the illustrative parameters of
   the V4 brief (§8). They are not brands, not market prices and not offers: no fee, territory or availability. */
import type { ConceptId } from './model'

export interface FranchiseConcept {
  id: string
  name: string
  sector: string
  concept: ConceptId          // closest concept the engine can evaluate
  summary: string
  investment: { min: number; max: number; includes: string[]; excludes: string[] }
  surface: { min: number; max: number }
  installations: string[]
  territory: string
  activity: string
  unknown: string[]
  source: string
  as_of: string
  status: 'ficticio'
  fictional: true
}

const COMMON_EXCLUDES = ['Alquiler, fianza y garantías del local', 'Traspaso, si lo hay', 'Licencia y proyecto técnico del local concreto', 'Capital circulante de los primeros meses']
const COMMON_UNKNOWN = ['Territorio y exclusividad', 'Canon y royalties reales', 'Si la franquiciadora busca abrir en Barcelona', 'Condiciones del contrato']

export const FRANCHISES: FranchiseConcept[] = [
  {
    id: 'ejemplo-a', name: 'Ejemplo A · Café de barrio', sector: 'Cafetería sin cocina', concept: 'cafe_sin_cocina',
    summary: 'Café y bollería sin cocina caliente, barra y pocas mesas.',
    investment: { min: 70000, max: 100000, includes: ['Adecuación del local (orientativa)', 'Mobiliario y equipamiento de barra', 'Imagen y rótulo', 'Formación inicial'], excludes: COMMON_EXCLUDES },
    surface: { min: 60, max: 100 }, installations: ['Sin salida de humos', 'Acceso sin escalón y aseo adaptado', 'Potencia eléctrica para cafetera y vitrinas'],
    territory: 'Sin confirmar', activity: 'Cafetería sin cocina caliente: comunicación o licencia según el plan de usos de la zona.',
    unknown: COMMON_UNKNOWN, source: 'Ficticio · parámetros ilustrativos del brief V4, no son precios de mercado', as_of: '2026-12-08', status: 'ficticio', fictional: true,
  },
  {
    id: 'ejemplo-b', name: 'Ejemplo B · Panadería y café', sector: 'Bakery & coffee', concept: 'cafe_brunch',
    summary: 'Pan y bollería horneados en el local, café y algo de comida ligera.',
    investment: { min: 100000, max: 160000, includes: ['Adecuación del local (orientativa)', 'Hornos y obrador', 'Mobiliario', 'Imagen y formación'], excludes: COMMON_EXCLUDES },
    surface: { min: 80, max: 140 }, installations: ['Hornos eléctricos y ventilación del obrador', 'Potencia eléctrica alta', 'Acceso sin escalón y aseo adaptado'],
    territory: 'Sin confirmar', activity: 'Obrador y degustación: el encaje con la licencia depende de la zona y de la cocina; se analiza como café y brunch.',
    unknown: COMMON_UNKNOWN, source: 'Ficticio · parámetros ilustrativos del brief V4, no son precios de mercado', as_of: '2026-12-08', status: 'ficticio', fictional: true,
  },
  {
    id: 'ejemplo-c', name: 'Ejemplo C · Fast casual con cocina', sector: 'Restauración rápida con cocina', concept: 'restaurante',
    summary: 'Carta corta con cocina caliente, servicio rápido y comida para llevar.',
    investment: { min: 150000, max: 250000, includes: ['Adecuación del local (orientativa)', 'Cocina y extracción', 'Mobiliario', 'Imagen y formación'], excludes: COMMON_EXCLUDES },
    surface: { min: 100, max: 180 }, installations: ['Salida de humos a cubierta', 'Cocina completa con extracción', 'Acceso sin escalón y aseo adaptado'],
    territory: 'Sin confirmar', activity: 'Restaurante con cocina caliente: licencia de restauración, condicionada por el plan de usos y la salida de humos.',
    unknown: COMMON_UNKNOWN, source: 'Ficticio · parámetros ilustrativos del brief V4, no son precios de mercado', as_of: '2026-12-08', status: 'ficticio', fictional: true,
  },
]
export const franchiseById = (id: string) => FRANCHISES.find(f => f.id === id) ?? null
