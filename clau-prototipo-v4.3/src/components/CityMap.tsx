/* V4.3 · Real map of Barcelona (MapLibre GL JS). No third-party tiles by default: the page works offline and inside
   viewers that block remote requests. What you see is real data only:
   - official barrio and district boundaries (CartoBCN, src/data/geo.ts);
   - every ground-floor premises of the selected census year as a faint dot: together they draw the streets;
   - the chosen layer on top, clustered by zoom (counts in the panel come from the data, never from clusters).
   A hosted build can add an authorised vector basemap with VITE_MAP_STYLE (style URL; credits come from that style).
   If WebGL is not available the component says so and the caller shows the list. */
import { useEffect, useRef, useState } from 'react'
import maplibregl, { type GeoJSONSource, type Map as MLMap, type MapGeoJSONFeature } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { BARRIO_SHAPES, CITY_BOUNDS, DISTRICT_SHAPES, bboxOf, circle } from '../data/geo'
import { LAYERS, layerOfAct, type LayerId } from '../data/layers'
import { bcnReady, bcnUnits } from '../data/bcn'
import type { Year } from '../data/barrios'
import { useStore } from '../store'

export const MAP_STYLE_URL: string | undefined = import.meta.env.VITE_MAP_STYLE || undefined
export const MAP_ATTRIB = 'Límites: Ajuntament de Barcelona (CartoBCN) · Locales: Cens de locals en planta baixa, Open Data BCN (CC BY 4.0) · Mapa: Clau con MapLibre'

let webgl: boolean | null = null
export function hasWebGL(): boolean {
  if (webgl !== null) return webgl
  try {
    if ((window as unknown as { __CLAU_NO_WEBGL?: boolean }).__CLAU_NO_WEBGL) return (webgl = false)
    const c = document.createElement('canvas')
    webgl = !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch { webgl = false }
  return webgl
}

type FC = { type: 'FeatureCollection'; features: { type: 'Feature'; id: number; geometry: { type: 'Point'; coordinates: [number, number] }; properties: Record<string, string | number> }[] }
const fc = (features: FC['features']): FC => ({ type: 'FeatureCollection', features })
function yearPoints(year: Year, layer: LayerId | null): { fabric: FC; pts: FC } {
  const fabric: FC['features'] = [], pts: FC['features'] = []
  if (!bcnReady()) return { fabric: fc([]), pts: fc([]) }
  for (const u of bcnUnits()) {
    const a = u.obs[year]; if (a === undefined) continue
    const f = { type: 'Feature' as const, id: u.i, geometry: { type: 'Point' as const, coordinates: [u.lon, u.lat] as [number, number] }, properties: {} as Record<string, string | number> }
    fabric.push(f)
    if (layer && layerOfAct(a) === layer) pts.push({ ...f, properties: { i: u.i } })
  }
  return { fabric: fc(fabric), pts: fc(pts) }
}

export interface MapMarker { lat: number; lon: number; label: string; radius?: number | null }
export interface CityMapProps {
  year: Year; layer: LayerId | null; focus?: string | null; selected?: string | null; dim?: string[] | null
  marker?: MapMarker | null; height?: string; label: string; interactive?: boolean
  /** Points computed elsewhere (e.g. the engine's catchment), drawn as they are, with their own colour. */
  extra?: { lat: number; lon: number; color: string; big?: boolean }[] | null; onExtra?: (idx: number) => void
  onBarrio?: (slug: string | null) => void; onPoint?: (i: number) => void; onFail?: () => void
}

export function CityMap({ year, layer, focus = null, selected = null, dim = null, marker = null, height = '560px', label, interactive = true, extra = null, onBarrio, onPoint, onFail, onExtra }: CityMapProps) {
  const box = useRef<HTMLDivElement>(null)
  const map = useRef<MLMap | null>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(!hasWebGL())
  const [tip, setTip] = useState<{ x: number; y: number; t: string } | null>(null)
  const cb = useRef({ onBarrio, onPoint, onExtra }); cb.current = { onBarrio, onPoint, onExtra }
  const { ready: census } = useStore()
  const color = LAYERS.find(l => l.id === layer)?.color ?? '#FF5B2E'

  // create once
  useEffect(() => {
    if (failed || !box.current) return
    let m: MLMap
    try {
      m = new maplibregl.Map({
        container: box.current,
        style: MAP_STYLE_URL ?? { version: 8, sources: {}, layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#E6E2D8' } }] },
        bounds: CITY_BOUNDS as [[number, number], [number, number]], fitBoundsOptions: { padding: 16 },
        maxBounds: [[CITY_BOUNDS[0][0] - .12, CITY_BOUNDS[0][1] - .08], [CITY_BOUNDS[1][0] + .12, CITY_BOUNDS[1][1] + .08]],
        minZoom: 10.5, maxZoom: 19, attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, cooperativeGestures: !interactive,
      })
    } catch (e) { console.warn('Mapa no disponible', e); setFailed(true); onFail?.(); return }
    map.current = m
    ;(box.current as unknown as { __map?: MLMap }).__map = m // read-only hook for the e2e tests (geometry checks)
    m.touchZoomRotate.disableRotation()
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right')
    m.addControl(new maplibregl.AttributionControl({ compact: false, customAttribution: MAP_ATTRIB }), 'bottom-right')
    m.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left')
    m.on('error', e => console.warn('maplibre', e?.error?.message ?? e))
    m.on('load', () => {
      m.addSource('barrios', { type: 'geojson', data: BARRIO_SHAPES as never, promoteId: 'slug' })
      m.addSource('districts', { type: 'geojson', data: DISTRICT_SHAPES as never })
      m.addSource('fabric', { type: 'geojson', data: fc([]) as never })
      m.addSource('pts', { type: 'geojson', data: fc([]) as never, cluster: true, clusterRadius: 26, clusterMaxZoom: 15 })
      m.addSource('marker', { type: 'geojson', data: fc([]) as never })
      m.addSource('radius', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } as never })
      m.addLayer({ id: 'b-fill', type: 'fill', source: 'barrios', paint: { 'fill-color': ['case', ['boolean', ['feature-state', 'sel'], false], '#BDB6F2', ['boolean', ['feature-state', 'hover'], false], '#DCE5D8', '#FAF8F4'], 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 12, ['case', ['boolean', ['feature-state', 'dim'], false], .45, ['boolean', ['feature-state', 'sel'], false], .55, .95], 16, ['case', ['boolean', ['feature-state', 'dim'], false], .45, ['boolean', ['feature-state', 'sel'], false], .22, .95]] } })
      m.addLayer({ id: 'fabric', type: 'circle', source: 'fabric', paint: { 'circle-color': '#0E0E0E', 'circle-opacity': ['interpolate', ['linear'], ['zoom'], 11, .1, 15, .22], 'circle-radius': ['interpolate', ['linear'], ['zoom'], 11, .45, 14, 1.2, 17, 2.6] } })
      m.addLayer({ id: 'b-line', type: 'line', source: 'barrios', paint: { 'line-color': '#0E0E0E', 'line-opacity': .38, 'line-width': ['interpolate', ['linear'], ['zoom'], 11, .5, 15, 1.4] } })
      m.addLayer({ id: 'd-line', type: 'line', source: 'districts', paint: { 'line-color': '#0E0E0E', 'line-opacity': .7, 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 1.3, 15, 2.6] } })
      m.addLayer({ id: 'b-sel', type: 'line', source: 'barrios', filter: ['==', ['get', 'slug'], ''], paint: { 'line-color': '#FF5B2E', 'line-width': 3 } })
      m.addLayer({ id: 'radius', type: 'line', source: 'radius', paint: { 'line-color': '#0E0E0E', 'line-width': 1.6, 'line-dasharray': [3, 2] } })
      m.addLayer({ id: 'clusters', type: 'circle', source: 'pts', filter: ['has', 'point_count'], paint: { 'circle-color': color, 'circle-opacity': .82, 'circle-stroke-color': '#FAF8F4', 'circle-stroke-width': 1.5, 'circle-radius': ['step', ['get', 'point_count'], 7, 10, 10, 50, 14, 200, 19, 800, 25] } })
      m.addLayer({ id: 'pt', type: 'circle', source: 'pts', filter: ['!', ['has', 'point_count']], paint: { 'circle-color': color, 'circle-radius': ['interpolate', ['linear'], ['zoom'], 13, 3.5, 17, 6.5], 'circle-stroke-color': '#FAF8F4', 'circle-stroke-width': 1.3 } })
      m.addSource('extra', { type: 'geojson', data: fc([]) as never })
      m.addLayer({ id: 'extra', type: 'circle', source: 'extra', paint: { 'circle-color': ['get', 'c'], 'circle-radius': ['case', ['==', ['get', 'b'], 1], 6.5, 4.5], 'circle-stroke-color': ['case', ['==', ['get', 'c'], '#FAF8F4'], '#0E0E0E', '#FAF8F4'], 'circle-stroke-width': 1.4 } })
      m.addLayer({ id: 'marker', type: 'circle', source: 'marker', paint: { 'circle-color': '#FF5B2E', 'circle-radius': 8, 'circle-stroke-color': '#FAF8F4', 'circle-stroke-width': 3 } })
      let hovered: string | null = null
      const setHover = (s: string | null) => { if (hovered) m.setFeatureState({ source: 'barrios', id: hovered }, { hover: false }); hovered = s; if (s) m.setFeatureState({ source: 'barrios', id: s }, { hover: true }) }
      m.on('mousemove', 'b-fill', e => { const f = e.features?.[0] as MapGeoJSONFeature | undefined; const s = (f?.properties?.slug as string) ?? null; setHover(s); setTip(s ? { x: e.point.x, y: e.point.y, t: String(f!.properties!.name) } : null); m.getCanvas().style.cursor = 'pointer' })
      m.on('mouseleave', 'b-fill', () => { setHover(null); setTip(null); m.getCanvas().style.cursor = '' })
      m.on('click', e => {
        const ex = m.queryRenderedFeatures(e.point, { layers: ['extra'] })[0]
        if (ex) { cb.current.onExtra?.(Number(ex.properties!.k)); return }
        const hit = m.queryRenderedFeatures(e.point, { layers: ['clusters', 'pt'] })[0]
        if (hit?.layer.id === 'clusters') {
          const src = m.getSource('pts') as GeoJSONSource
          void src.getClusterExpansionZoom(hit.properties!.cluster_id as number).then(z => m.easeTo({ center: (hit.geometry as unknown as { coordinates: [number, number] }).coordinates, zoom: z }))
          return
        }
        if (hit?.layer.id === 'pt') { cb.current.onPoint?.(Number(hit.properties!.i)); return }
        const b = m.queryRenderedFeatures(e.point, { layers: ['b-fill'] })[0]
        cb.current.onBarrio?.(b ? String(b.properties!.slug) : null)
      })
      m.on('mouseenter', 'pt', () => { m.getCanvas().style.cursor = 'pointer' })
      m.on('mouseenter', 'clusters', () => { m.getCanvas().style.cursor = 'zoom-in' })
      setReady(true)
    })
    return () => { m.remove(); map.current = null; setReady(false) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [failed])

  // year and layer → data (built from the census, not from what is on screen)
  useEffect(() => {
    const m = map.current; if (!m || !ready) return
    const { fabric, pts } = yearPoints(year, layer)
    ;(m.getSource('fabric') as GeoJSONSource).setData(fabric as never)
    ;(m.getSource('pts') as GeoJSONSource).setData(pts as never)
    m.setPaintProperty('clusters', 'circle-color', color); m.setPaintProperty('pt', 'circle-color', color)
    box.current?.setAttribute('data-points', String(pts.features.length))
    box.current?.setAttribute('data-fabric', String(fabric.features.length))
  }, [year, layer, ready, color, census])

  useEffect(() => {
    const m = map.current; if (!m || !ready) return
    ;(m.getSource('extra') as GeoJSONSource).setData(fc((extra ?? []).map((x, k) => ({ type: 'Feature', id: k, geometry: { type: 'Point', coordinates: [x.lon, x.lat] }, properties: { c: x.color, b: x.big ? 1 : 0, k } }))) as never)
    box.current?.setAttribute('data-extra', String(extra?.length ?? 0))
  }, [extra, ready])

  // selection, dimming and focus
  useEffect(() => {
    const m = map.current; if (!m || !ready) return
    for (const f of BARRIO_SHAPES.features) m.setFeatureState({ source: 'barrios', id: f.properties.slug }, { sel: f.properties.slug === selected, dim: !!dim && !dim.includes(f.properties.slug) })
    m.setFilter('b-sel', ['==', ['get', 'slug'], selected ?? ''])
  }, [selected, dim, ready])
  useEffect(() => {
    const m = map.current; if (!m || !ready) return
    const bb = focus ? bboxOf(focus) : null
    if (bb) m.fitBounds(bb as [[number, number], [number, number]], { padding: 36, duration: 450, maxZoom: 16 })
  }, [focus, ready])
  useEffect(() => {
    const m = map.current; if (!m || !ready) return
    ;(m.getSource('marker') as GeoJSONSource).setData(fc(marker ? [{ type: 'Feature', id: 0, geometry: { type: 'Point', coordinates: [marker.lon, marker.lat] }, properties: {} }] : []) as never)
    ;(m.getSource('radius') as GeoJSONSource).setData({ type: 'FeatureCollection', features: marker?.radius ? [{ type: 'Feature', geometry: { type: 'LineString', coordinates: circle(marker.lat, marker.lon, marker.radius) }, properties: {} }] : [] } as never)
    if (marker) {
      if (marker.radius) { const r = circle(marker.lat, marker.lon, marker.radius * 1.15); const xs = r.map(p => p[0]), ys = r.map(p => p[1]); m.fitBounds([[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]], { padding: 24, duration: 400 }) }
      else m.easeTo({ center: [marker.lon, marker.lat], zoom: Math.max(m.getZoom(), 16.5), duration: 450 })
    }
  }, [marker?.lat, marker?.lon, marker?.radius, ready]) // eslint-disable-line react-hooks/exhaustive-deps

  if (failed) return (
    <div className="map-fail" role="status" style={{ minHeight: 120 }}>
      <p><b>Este navegador no puede mostrar el mapa</b> (necesita WebGL). Los mismos datos están en la lista.</p>
    </div>
  )
  return (
    <div className="citymap" style={{ height }}>
      <div ref={box} className="cm-canvas" role="region" aria-label={label} data-ready={ready ? '1' : '0'} />
      {!ready && <p className="cm-wait small" role="status">Preparando el mapa…</p>}
      {tip && <span className="cm-tip" style={{ left: tip.x + 12, top: tip.y + 12 }} aria-hidden="true">{tip.t}</span>}
    </div>
  )
}

/** Legend shared by every map: what each mark is, and what it is not. */
export function MapLegend({ layer, year, extra }: { layer: LayerId | null; year: Year; extra?: React.ReactNode }) {
  const L = LAYERS.find(l => l.id === layer)
  return (
    <ul className="cm-legend small" aria-label="Leyenda del mapa">
      <li><i className="lg-dot fab" aria-hidden="true" />Cada punto gris: un local en planta baja del censo {year}</li>
      {L && <li><i className="lg-dot" style={{ background: L.color }} aria-hidden="true" />{L.label} ({year}). Círculos grandes: grupos de locales; acércate para verlos uno a uno</li>}
      <li><i className="lg-line" aria-hidden="true" />Límites oficiales de barrio y, más gruesos, de distrito</li>
      {extra}
    </ul>
  )
}
