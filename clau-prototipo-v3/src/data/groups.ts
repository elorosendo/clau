/* Activity groups, decided from the census activity NAME (the codes and spellings change between 2016, 2019, 2022 and 2024). */
export type Group = 'rest' | 'bar' | 'cafe' | 'pan' | 'alim' | 'ocio' | 'moda' | 'vacio' | 'sin' | 'agg16' | 'otro'
export const GROUPS: Record<Group, { label: string; color: string }> = {
  rest: { label: 'Restaurante', color: '#FF5B2E' },
  bar: { label: 'Bar', color: '#F29A3B' },
  cafe: { label: 'Degustación, chocolatería o heladería', color: '#D9B44A' },
  pan: { label: 'Panadería y pastelería', color: '#B07A2C' },
  alim: { label: 'Alimentación', color: '#6E8B3D' },
  ocio: { label: 'Bar musical o pub', color: '#8D5AA8' },
  moda: { label: 'Moda y calzado', color: '#8C9BD9' },
  agg16: { label: 'Restauración y bares (categoría agregada de 2016)', color: '#C8632F' },
  vacio: { label: 'Local vacío', color: 'none' },
  sin: { label: 'Sin información', color: '#9a9a9a' },
  otro: { label: 'Otros comercios y servicios', color: '#7E74D0' },
}
const RULES: [Group, RegExp][] = [
  ['vacio', /^locals? buits?|^local buit/],
  ['sin', /^sense informacio|^en reforma|^-$|^$/],
  ['agg16', /serveis de menjar i begudes/],
  ['ocio', /bars especials|bars musicals|discoteques|\bpub\b|oci nocturn/],
  ['rest', /^restaurants?|take away|menjar rapid/],
  ['bar', /^bars?\b|cibercafe/],
  ['cafe', /xocolateries|geladeries|degustacio/],
  ['pan', /^pa,|pastisseria|forn de pa/],
  ['alim', /supermercat|autoservei|fruites|^carn|peix|^begudes|resta alimentacio|queviures|congelats/],
  ['moda', /^vestir|calcat/],
]
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim()
export function groupOfName(name: string): Group {
  const n = norm(name)
  for (const [g, re] of RULES) if (re.test(n)) return g
  return 'otro'
}
export const FOOD: Group[] = ['rest', 'bar', 'cafe', 'ocio', 'pan', 'agg16']
