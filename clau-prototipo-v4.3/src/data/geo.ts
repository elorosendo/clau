/* V4.3 · Official administrative boundaries (73 barrios, 10 districts) in WGS84, GeoJSON lon,lat.
   Built by tools/build-geo.mts from CartoBCN «Unitats Administratives» (Ajuntament de Barcelona), packaged by
   barcelona-atlas 1.0.0. The package was pre-projected (EPSG:25831 → pixels); the build recovers the transform
   with 1.019 census-tract control pairs and checks that 99,9 % of census points fall inside their own barrio. */
import GEO from './geo.json'

export type LonLat = [number, number]
type Ring = LonLat[]; type Poly = Ring[]
export interface BarrioFeature { type: 'Feature'; id: number; properties: { slug: string; name: string; district: string; inside: number }; geometry: { type: 'Polygon' | 'MultiPolygon'; coordinates: unknown } }
export const GEO_SOURCE: string = GEO.source
export const GEO_LICENSE: string = GEO.license
export const GEO_FIT = GEO.fit as { pairs: number; pointsInside: number; points: number; matched: number; missing: string[] }
export const BARRIO_SHAPES = GEO.barrios as unknown as { type: 'FeatureCollection'; features: BarrioFeature[] }
export const DISTRICT_SHAPES = GEO.districts as unknown as { type: 'FeatureCollection'; features: unknown[] }

const polys = (f: BarrioFeature): Poly[] => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) as Poly[]
export const shapeOf = (slug: string) => BARRIO_SHAPES.features.find(f => f.properties.slug === slug) ?? null

export function bboxOf(slug: string): [LonLat, LonLat] | null {
  const f = shapeOf(slug); if (!f) return null
  let x0 = 180, y0 = 90, x1 = -180, y1 = -90
  for (const p of polys(f)) for (const [x, y] of p[0]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
  return [[x0, y0], [x1, y1]]
}
export const CITY_BOUNDS: [LonLat, LonLat] = (() => {
  let x0 = 180, y0 = 90, x1 = -180, y1 = -90
  for (const f of BARRIO_SHAPES.features) for (const p of polys(f)) for (const [x, y] of p[0]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
  return [[x0, y0], [x1, y1]]
})()

const inRing = (x: number, y: number, r: Ring) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c } return c }
/** Barrio whose official polygon contains the point (lon, lat), or null (sea, port, outside the city). */
export function barrioAt(lon: number, lat: number): string | null {
  for (const f of BARRIO_SHAPES.features) if (polys(f).some(p => inRing(lon, lat, p[0]) && !p.slice(1).some(h => inRing(lon, lat, h)))) return f.properties.slug
  return null
}

/** Circle as a polygon (64 vertices, local metric approximation: exact enough under 1 km). Geometric radius, not walking distance. */
export function circle(lat: number, lon: number, r: number, n = 64): LonLat[] {
  const kx = 111320 * Math.cos(lat * Math.PI / 180), ky = 110574
  return Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 2 * Math.PI; return [lon + Math.cos(a) * r / kx, lat + Math.sin(a) * r / ky] as LonLat })
}
