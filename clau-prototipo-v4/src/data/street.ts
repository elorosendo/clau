/* Street-name normaliser shared by the census builder (tools/build-bcn.mts) and the app.
   The census writes the same street differently across years (TRAVESSERA / TRAV, RB / RBLA, accents),
   and people type «Carrer de…», «c/», «Avinguda…». Everything goes through key(). */

const TYPES: [RegExp, string][] = [
  [/^(CARRER|CALLE|CL|C)$/, ''],
  [/^(AVINGUDA|AVENIDA|AVDA|AVD|AV)$/, 'AV'],
  [/^(PASSEIG|PASEO|PSG|PG)$/, 'PG'],
  [/^(PLACA|PLAZA|PZA|PL)$/, 'PL'],
  [/^(RAMBLA|RBLA|RB)$/, 'RBLA'],
  [/^(PASSATGE|PASAJE|PJE|PTGE)$/, 'PTGE'],
  [/^(TRAVESSERA|TRAVESIA|TRAV)$/, 'TRAV'],
  [/^(RONDA|RDA|RD)$/, 'RDA'],
  [/^(BAIXADA|BDA)$/, 'BDA'],
  [/^(CARRETERA|CTRA)$/, 'CTRA'],
  [/^(CAMI|CAMINO)$/, 'CAMI'],
  [/^(GV)$/, 'GV'],
]
const PARTICLES = new Set(['DE', 'DEL', 'DELS', 'D', 'LA', 'LES', 'ELS', 'EL', 'L', 'LOS', 'LAS', 'I', 'Y'])

export function clean(s: string): string {
  return s.toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/Ç/g, 'C').replace(/·/g, '')
    .replace(/\bG\.\s*V\.?/g, 'GV ').replace(/\bGRAN\s+VIA\b/g, 'GV').replace(/\bC\//g, 'C ')
    .replace(/['’`]/g, ' ').replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
}

/** { type, base }: canonical type token (may be '') and the remaining significant words. */
export function parts(street: string): { type: string; base: string } {
  let w = clean(street).split(' ').filter(Boolean)
  let type = ''
  // drop leading particles such as «La Rambla», «El Clot» before reading the type
  while (w.length > 1 && PARTICLES.has(w[0])) w = w.slice(1)
  if (w.length) {
    for (const [re, t] of TYPES) if (re.test(w[0])) { type = t; w = w.slice(1); break }
  }
  const base = w.filter(x => !PARTICLES.has(x)).join(' ')
  return { type, base }
}
export const key = (street: string) => { const { type, base } = parts(street); return ((type ? type + ' ' : '') + base).trim() }

const SMALL = new Set(['de', 'del', 'dels', 'la', 'les', 'els', 'el', 'i', "d'", "l'"])
const ABBR: Record<string, string> = { AV: 'Av.', PG: 'Pg.', PL: 'Pl.', RBLA: 'Rbla.', RB: 'Rbla.', PTGE: 'Ptge.', TRAV: 'Trav.', RDA: 'Rda.', RD: 'Rda.', 'G.V.': 'Gran Via', BDA: 'Bda.', CTRA: 'Ctra.' }
/** «CONSELL DE CENT» → «Consell de Cent»; «G.V. CORTS CATALANES» → «Gran Via Corts Catalanes». */
export function title(s: string): string {
  return s.trim().split(/\s+/).map((w, i) => {
    if (ABBR[w]) return ABBR[w]
    const l = w.toLowerCase()
    if (i > 0 && SMALL.has(l)) return l
    if (/^(i|ii|iii|iv|v|vi|vii|viii|ix|x|xi|xii|xiii)$/.test(l)) return w
    return l.replace(/(^|[-'’])(\p{L})/gu, (_, a, b) => a + b.toUpperCase())
  }).join(' ')
}
