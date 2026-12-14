/* V4.3 · Builds src/data/geo.json: official administrative boundaries (barrios, districts, city) in WGS84 (GeoJSON lon,lat).
   Source geometry: Ajuntament de Barcelona, CartoBCN «Unitats Administratives» (BCN_UNITATS_ADM), as packaged by
   barcelona-atlas 1.0.0 (MIT, npm, 2020; built from census tracts merged by BARRI / DISTRICTE, quantized 1e4).
   That package is pre-projected: ETRS89 / UTM 31N (EPSG:25831 ≈ 3043) through d3.geoIdentity().reflectY(true).fitSize([960,500]).
   This script recovers the linear transform (scale k, offsets) by least squares against the census coordinates
   (each barrio's census points ↔ the polygon that contains them), unprojects to lon/lat with proj4, and reports
   how many census points fall inside the polygon of their own barrio. Nothing is drawn by hand.
   Usage: node --experimental-strip-types tools/build-geo.mts tools/vendor/barcelona-atlas-1.0.0.topo.json src/data/bcn.b64 src/data/geo.json */
import fs from 'node:fs'
import zlib from 'node:zlib'
import proj4 from 'proj4'
import * as topo from 'topojson-client'

const [topoPath, b64, out] = process.argv.slice(2)
proj4.defs('EPSG:25831', '+proj=utm +zone=31 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs')
const T = JSON.parse(fs.readFileSync(topoPath, 'utf8'))
const R = JSON.parse(zlib.gunzipSync(Buffer.from(fs.readFileSync(b64, 'utf8').trim(), 'base64')).toString())
const strip = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const canonKey = (s: string) => strip(s).replace(/\s*-\s*|\s{2,}/g, ' ').replace(/\s+/g, ' ').trim()
const slugOf = (s: string) => canonKey(s).replace(/^(el|la|les|els|l')\s*/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const BARRIOS = JSON.parse(fs.readFileSync('src/data/barrios.json', 'utf8')).barrios as { slug: string; name: string; district: string }[]

type Ring = number[][]; type Poly = Ring[]
const polysOf = (g: any): Poly[] => g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []
const inRing = (x: number, y: number, r: Ring) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c } return c }
const inGeom = (x: number, y: number, ps: Poly[]) => ps.some(p => inRing(x, y, p[0]) && !p.slice(1).some(h => inRing(x, y, h)))
const area = (r: Ring) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return a / 2 }
const centroid = (ps: Poly[]) => { let A = 0, X = 0, Y = 0; for (const p of ps) { const r = p[0]; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const f = r[j][0] * r[i][1] - r[i][0] * r[j][1]; A += f; X += (r[j][0] + r[i][0]) * f; Y += (r[j][1] + r[i][1]) * f } } return [X / (3 * A), Y / (3 * A)] }

const nb = (topo.feature(T, T.objects.neighborhoods) as any).features as any[]
const ds = (topo.feature(T, T.objects.districts) as any).features as any[]
const city = (topo.feature(T, T.objects.city) as any).features as any[]
const nbPolys = nb.map(f => polysOf(f.geometry))

// census points (latest observation year of each unit), projected to UTM
const pts: { b: string; E: number; N: number }[] = []
for (const u of R.units) {
  const [barri] = (R.barris[u[7]] ?? '|').split('|'); if (!barri) continue
  const lat = R.base[0] + u[4] / 1e5, lon = R.base[1] + u[5] / 1e5
  const [E, N] = proj4('EPSG:4326', 'EPSG:25831', [lon, lat])
  pts.push({ b: slugOf(barri.replace(/\s{2,}/g, ' - ')), E, N })
}
const bySlug = new Map<string, { E: number; N: number }[]>()
for (const p of pts) { let a = bySlug.get(p.b); if (!a) bySlug.set(p.b, a = []); a.push(p) }
const med = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1] }

// initial transform: bbox of all census points ↔ bbox of the city geometry
const cx = city.flatMap(f => polysOf(f.geometry).flatMap(p => p[0]))
const pxMin = cx.reduce((m, c) => Math.min(m, c[0]), Infinity), pxMax = cx.reduce((m, c) => Math.max(m, c[0]), -Infinity)
const mn = (a: number[]) => a.reduce((m, v) => v < m ? v : m, Infinity), mx_ = (a: number[]) => a.reduce((m, v) => v > m ? v : m, -Infinity)
const Es = pts.map(p => p.E), Ns = pts.map(p => p.N)

let A = [0, 0, 0, 0, 0, 0] // x = A0·E + A1·N + A2, y = A3·E + A4·N + A5 (centred on E0,N0)
let E0 = 0, N0 = 0, pairs = 0
const toPx = (E: number, N: number) => [A[0] * (E - E0) + A[1] * (N - N0) + A[2], A[3] * (E - E0) + A[4] * (N - N0) + A[5]]

// official barrio codes (Codi_Barri ↔ Nom_Barri, census 2024) ↔ polygon ids of the package
const CODES: Record<string, string> = {"1": "el Raval", "10": "Sant Antoni", "11": "el Poble Sec", "12": "la Marina del Prat Vermell", "13": "la Marina de Port", "14": "la Font de la Guatlla", "15": "Hostafrancs", "16": "la Bordeta", "17": "Sants - Badal", "18": "Sants", "19": "les Corts", "2": "el Barri Gòtic", "20": "la Maternitat i Sant Ramon", "21": "Pedralbes", "22": "Vallvidrera, el Tibidabo i les Planes", "23": "Sarrià", "24": "les Tres Torres", "25": "Sant Gervasi - la Bonanova", "26": "Sant Gervasi - Galvany", "27": "el Putxet i el Farró", "28": "Vallcarca i els Penitents", "29": "el Coll", "3": "la Barceloneta", "30": "la Salut", "31": "la Vila de Gràcia", "32": "el Camp d'en Grassot i Gràcia Nova", "33": "el Baix Guinardó", "34": "Can Baró", "35": "el Guinardó", "36": "la Font d'en Fargues", "37": "el Carmel", "38": "la Teixonera", "39": "Sant Genís dels Agudells", "4": "Sant Pere, Santa Caterina i la Ribera", "40": "Montbau", "41": "la Vall d'Hebron", "42": "la Clota", "43": "Horta", "44": "Vilapicina i la Torre Llobeta", "45": "Porta", "46": "el Turó de la Peira", "47": "Can Peguera", "48": "la Guineueta", "49": "Canyelles", "5": "el Fort Pienc", "50": "les Roquetes", "51": "Verdun", "52": "la Prosperitat", "53": "la Trinitat Nova", "54": "Torre Baró", "55": "Ciutat Meridiana", "56": "Vallbona", "57": "la Trinitat Vella", "58": "Baró de Viver", "59": "el Bon Pastor", "6": "la Sagrada Família", "60": "Sant Andreu", "61": "la Sagrera", "62": "el Congrés i els Indians", "63": "Navas", "64": "el Camp de l'Arpa del Clot", "65": "el Clot", "66": "el Parc i la Llacuna del Poblenou", "67": "la Vila Olímpica del Poblenou", "68": "el Poblenou", "69": "Diagonal Mar i el Front Marítim del Poblenou", "7": "la Dreta de l'Eixample", "70": "el Besòs i el Maresme", "71": "Provençals del Poblenou", "72": "Sant Martí de Provençals", "73": "la Verneda i la Pau", "8": "l'Antiga Esquerra de l'Eixample", "9": "la Nova Esquerra de l'Eixample"}
const match = new Map<string, number>()
nb.forEach((f, i) => { const name = CODES[String(Number(f.id))]; if (name) match.set(slugOf(name), i) })
{ // least squares affine on ~1.000 control pairs: census-tract polygon centroid (px) ↔ mean UTM of its 2024 census points
  // (tools/vendor/tract-means-2024.json, from X_UTM_ETRS89 / Y_UTM_ETRS89 by Codi_Districte|Seccio_Censal). Tract ids repeat
  // across districts, so each tract takes the district whose polygon contains its centroid (exact, same topology).
  const TM = JSON.parse(fs.readFileSync('tools/vendor/tract-means-2024.json', 'utf8')).tracts as Record<string, [number, number, number]>
  const tr = (topo.feature(T, T.objects.census_tracts) as any).features as any[]
  const dPolys = ds.map(f => polysOf(f.geometry))
  const P: { E: number; N: number; x: number; y: number; w: number }[] = []
  for (const f of tr) {
    const [x, y] = centroid(polysOf(f.geometry)); const di = dPolys.findIndex(ps => inGeom(x, y, ps)); if (di < 0) continue
    const m = TM[`${String(ds[di].id).padStart(2, '0')}|${String(f.id).padStart(3, '0')}`]; if (!m || m[2] < 15) continue
    P.push({ E: m[0], N: m[1], x, y, w: 1 })
  }
  pairs = P.length
  const n = P.length; E0 = P.reduce((t, p) => t + p.E, 0) / n; N0 = P.reduce((t, p) => t + p.N, 0) / n
  const mx = P.reduce((t, p) => t + p.x, 0) / n, my = P.reduce((t, p) => t + p.y, 0) / n
  let see = 0, snn = 0, sen = 0, sex = 0, snx = 0, sey = 0, sny = 0
  for (const p of P) { const e = p.E - E0, m = p.N - N0; see += e * e; snn += m * m; sen += e * m; sex += e * (p.x - mx); snx += m * (p.x - mx); sey += e * (p.y - my); sny += m * (p.y - my) }
  const det = see * snn - sen * sen
  A = [(sex * snn - snx * sen) / det, (snx * see - sex * sen) / det, mx, (sey * snn - sny * sen) / det, (sny * see - sey * sen) / det, my]
}
// refine: maximise census points inside their own barrio (coarse-to-fine search on offsets and scale)
const sample = pts.filter((_, i) => i % 7 === 0)
const score = () => { let ok = 0; for (const p of sample) { const i = match.get(p.b); if (i === undefined) continue; const [x, y] = toPx(p.E, p.N); if (inGeom(x, y, nbPolys[i])) ok++ } return ok }
let best = score()
for (const step of [1, 0.5, 0.25, 0.1, 0.05, 0.02, 0.01, 0.005]) for (let rep = 0; rep < 4; rep++) for (let j = 0; j < 6; j++) for (const sg of [1, -1]) {
  const old = A[j]; const d = (j === 2 || j === 5) ? step : step * Math.abs(A[0]) / 200
  A[j] = old + sg * d; const sc = score(); if (sc > best) best = sc; else A[j] = old
}
const fromPx = (x: number, y: number) => { const dx = x - A[2], dy = y - A[5], D = A[0] * A[4] - A[1] * A[3]; const E = E0 + (A[4] * dx - A[1] * dy) / D, N = N0 + (-A[3] * dx + A[0] * dy) / D; const [lon, lat] = proj4('EPSG:25831', 'EPSG:4326', [E, N]); return [Math.round(lon * 1e5) / 1e5, Math.round(lat * 1e5) / 1e5] }
const conv = (g: any) => ({ type: g.type, coordinates: g.type === 'Polygon' ? g.coordinates.map((r: Ring) => r.map(c => fromPx(c[0], c[1]))) : g.coordinates.map((p: Poly) => p.map(r => r.map(c => fromPx(c[0], c[1])))) })
// GeoJSON RFC 7946 winding: exterior counter-clockwise in lon/lat (reflectY flipped it)
const rewind = (g: any) => { const fix = (p: Poly) => p.map((r, i) => (i === 0 ? area(r) < 0 : area(r) > 0) ? [...r].reverse() : r); return g.type === 'Polygon' ? { ...g, coordinates: fix(g.coordinates) } : { ...g, coordinates: g.coordinates.map(fix) } }

const inv = new Map([...match].map(([s, i]) => [i, s]))
let all = 0, ok = 0
const perBarrio: Record<string, number> = {}
for (const [s, a] of bySlug) { const i = match.get(s); let o = 0; for (const p of a) { all++; if (i !== undefined) { const [x, y] = toPx(p.E, p.N); if (inGeom(x, y, nbPolys[i])) { ok++; o++ } } } perBarrio[s] = Math.round(o / a.length * 1000) / 10 }
const missing = BARRIOS.filter(b => !match.has(b.slug)).map(b => b.slug)
const features = nb.map((f, i) => { const s = inv.get(i) ?? null; const b = BARRIOS.find(x => x.slug === s); return { type: 'Feature', id: i, properties: { slug: s, name: b?.name ?? null, district: b?.district ?? null, inside: s ? perBarrio[s] : null }, geometry: rewind(conv(f.geometry)) } })
const dists = ds.map((f, i) => ({ type: 'Feature', id: i, properties: {}, geometry: rewind(conv(f.geometry)) }))
const res = {
  built: new Date().toISOString().slice(0, 10),
  source: 'Límites administrativos: Ajuntament de Barcelona, CartoBCN «Unitats Administratives» (vía barcelona-atlas 1.0.0, 2020). Georreferenciado por Clau contra las coordenadas del censo.',
  license: 'Datos del Ajuntament de Barcelona (CC BY 4.0); paquete barcelona-atlas (MIT).',
  fit: { pairs, affine: A, origin: [E0, N0], crs: 'EPSG:25831', pointsInside: Math.round(ok / all * 1000) / 10, points: all, matched: match.size, missing },
  barrios: { type: 'FeatureCollection', features },
  districts: { type: 'FeatureCollection', features: dists },
}
fs.writeFileSync(out, JSON.stringify(res))
console.log(JSON.stringify(res.fit), (JSON.stringify(res).length / 1024).toFixed(0) + ' KB')
console.log('peores:', Object.entries(perBarrio).sort((a, b) => a[1] - b[1]).slice(0, 8))
