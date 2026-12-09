/* Builds src/data/bcn.b64 from the four Open Data BCN CSVs of the «Cens de locals en planta baixa».
   Usage: node --experimental-strip-types tools/build-bcn.mts <csv-dir> <out.b64>
   Format v2 (gzip + base64 of JSON):
   { v, built, base:[lat,lon], years, streets:[display], keys:[key], acts:[name], barris:["barri|districte"], refs:[ref14],
     units:[[street, numIni, numFin, door, dLat·1e5, dLon·1e5, ref, barri, "16:a,19:a,22:a,24:a", name]] }   */
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { key } from '../src/data/street.ts'
import { FOOD, groupOfName } from '../src/data/groups.ts'

const [dir, out] = process.argv.slice(2)
const FILES: Record<number, string> = {
  2016: '2016_cens_locals_plantabaixa.csv',
  2019: '2019_censcomercialbcn_detall.csv',
  2022: '220930_censcomercialbcn_opendata_2022_v10_mod.csv',
  2024: '241021_censcomercialbcn_opendata_2024_v5.csv',
}

function* csv(text: string): Generator<string[]> {
  let i = 0, row: string[] = [], f = '', q = false
  const n = text.length
  while (i < n) {
    const c = text[i]
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { f += '"'; i += 2; continue } q = false; i++; continue }
      f += c; i++; continue
    }
    if (c === '"') { q = true; i++; continue }
    if (c === ',') { row.push(f); f = ''; i++; continue }
    if (c === '\r') { i++; continue }
    if (c === '\n') { row.push(f); yield row; row = []; f = ''; i++; continue }
    f += c; i++
  }
  if (f || row.length) { row.push(f); yield row }
}

const BASE = [41.3, 2.05]
const streets: string[] = [], keys: string[] = [], sIdx = new Map<string, number>(), sNames = new Map<string, Map<string, number>>()
const acts: string[] = [], aIdx = new Map<string, number>()
const barris: string[] = [], bIdx = new Map<string, number>()
const refs: string[] = [], rIdx = new Map<string, number>()
const idx = <T,>(arr: T[], m: Map<T, number>, v: T) => { let k = m.get(v); if (k === undefined) { k = arr.length; arr.push(v); m.set(v, k) } return k }

type U = { s: number; ini: number; fin: number; door: string; lat: number; lon: number; ref: number; barri: number; obs: Record<number, number>; name: string }
const units = new Map<string, U>()
const counts: Record<number, number> = {}
const seq16 = new Map<string, number>()

for (const [yS, file] of Object.entries(FILES)) {
  const year = Number(yS)
  const text = fs.readFileSync(path.join(dir, file), 'utf8').replace(/^﻿/, '')
  const it = csv(text)
  const head = it.next().value as string[]
  const col = (n: string) => { const i = head.indexOf(n); if (i < 0) throw new Error(`${file}: missing ${n}`); return i }
  const C = year === 2016
    ? { via: col('N_CARRER'), num: col('NUM_POLICI'), fin: -1, door: -1, lat: col('LATITUD'), lon: col('LONGITUD'), act: col('N_ACT'), name: col('N_LOCAL'), ref: col('REF_CAD'), barri: col('Nom_Barri'), dist: col('N_DISTRI') }
    : { via: col('Nom_Via'), num: col('Num_Policia_Inicial'), fin: col('Num_Policia_Final'), door: col('Porta'), lat: col('Latitud'), lon: col('Longitud'), act: col('Nom_Activitat'), name: col('Nom_Local'), ref: col(year === 2019 ? 'Referencia_cadastral' : 'Referencia_Cadastral'), barri: col('Nom_Barri'), dist: col('Nom_Districte') }
  let n = 0
  for (const r of it) {
    if (r.length < head.length - 1) continue
    const via = r[C.via].trim(), ini = parseInt(r[C.num], 10)
    const lat = parseFloat(r[C.lat]), lon = parseFloat(r[C.lon])
    if (!via || !Number.isFinite(ini) || !Number.isFinite(lat) || !Number.isFinite(lon)) continue
    const k = key(via)
    if (!k) continue
    const si = sIdx.get(k) ?? (() => { const i = streets.length; streets.push(via); keys.push(k); sIdx.set(k, i); sNames.set(k, new Map()); return i })()
    const nm = sNames.get(k)!; nm.set(via, (nm.get(via) ?? 0) + (year >= 2022 ? 10 : 1))
    const fin = C.fin >= 0 ? parseInt(r[C.fin], 10) : NaN
    const door = C.door >= 0 ? `LOC ${r[C.door].trim()}`.trim() : ''
    // 2016 has no door: several premises can share a street number, so each 2016 row is its own unit
    const id = year === 2016 ? `${si}|${ini}|#${seq16.set(`${si}|${ini}`, (seq16.get(`${si}|${ini}`) ?? 0) + 1).get(`${si}|${ini}`)}` : `${si}|${ini}|${door}`
    const act = idx(acts, aIdx, r[C.act].trim() || '-')
    let u = units.get(id)
    if (!u) {
      u = { s: si, ini, fin: Number.isFinite(fin) && fin > ini ? fin : 0, door, lat, lon, ref: -1, barri: idx(barris, bIdx, `${r[C.barri].trim()}|${r[C.dist].trim()}`), obs: {}, name: '' }
      units.set(id, u)
    }
    if (u.obs[year] !== undefined) continue
    u.obs[year] = act
    const ref = r[C.ref].trim()
    if (ref.length >= 14) u.ref = idx(refs, rIdx, ref.slice(0, 14))
    const name = r[C.name].trim()
    if (name && !/^(SN|S\/N|-)$/i.test(name) && FOOD.includes(groupOfName(acts[act]))) u.name = name
    n++
  }
  counts[year] = n
}
// display name = most frequent spelling, preferring recent years
for (const [k, m] of sNames) streets[sIdx.get(k)!] = [...m.entries()].sort((a, b) => b[1] - a[1])[0][0]

const rows = [...units.values()].map(u => [u.s, u.ini, u.fin, u.door, Math.round((u.lat - BASE[0]) * 1e5), Math.round((u.lon - BASE[1]) * 1e5), u.ref, u.barri,
  Object.entries(u.obs).map(([y, a]) => `${String(y).slice(2)}:${a}`).join(','), u.name])
const data = { v: 2, built: new Date().toISOString().slice(0, 10), base: BASE, years: [2016, 2019, 2022, 2024], counts, streets, keys, acts, barris, refs, units: rows }
const gz = zlib.gzipSync(JSON.stringify(data), { level: 9 })
fs.writeFileSync(out, gz.toString('base64'))
console.log({ counts, streets: streets.length, acts: acts.length, units: rows.length, gz: gz.length, b64: Math.ceil(gz.length * 4 / 3) })
