// Editorial word count for the Clau homepage (same rules for every version).
// Counts headings, paragraphs, list items, definitions and card text inside <main>.
// Excludes: navigation/header, footer, inputs, labels, actions (links/buttons of 6 words or fewer; text inside larger card links counts), status/alert regions,
// data labels and source/legal notes (classes or text patterns below), image captions, aria-hidden content.
import { chromium } from 'playwright-core'
const urls = process.argv.slice(2)
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const VPS = [['desktop', 1440, 900], ['mobile', 390, 844], ['narrow', 320, 568]]
const res = {}
for (const u of urls) {
  res[u] = {}
  for (const [name, w, h] of VPS) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } }); const pg = await ctx.newPage()
    await pg.goto(u + '#inicio'); await pg.waitForSelector('#q'); await pg.waitForTimeout(500)
    const r = await pg.evaluate(() => {
      const EXCL = 'header, nav, footer, input, textarea, select, label, .bx-cta, .cta-l, [role=status], [role=alert], [aria-hidden=true], figcaption, .sr, .lx-src, .src-note, .art-tag, .lx-kind, .img-cap, .src, [data-wc=skip]'
      const NOTE = /^(Fuente|Fuentes|Censo municipal 20\d\d.*consultad|Datos inventados|Imagen ilustrativa|Ilustración$)/i
      const vh = innerHeight
      const main = document.querySelector('main')
      const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT)
      let all = 0, fold = 0; const bySec = {}; const sample = []
      for (let n; (n = walker.nextNode());) {
        const t = n.textContent.replace(/\s+/g, ' ').trim(); if (!t) continue
        const el = n.parentElement
        if (el.closest(EXCL)) continue
        const act = el.closest('a, button'); if (act && act.textContent.trim().split(/\s+/).length <= 6) continue // short actions and chips
        const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || !el.getClientRects().length) continue
        const block = el.closest('p, li, h1, h2, h3, h4, dt, dd, div, span') ?? el
        if (NOTE.test(block.textContent.trim())) continue
        const words = t.split(' ').filter(x => /[\p{L}\p{N}]/u.test(x)).length
        if (!words) continue
        all += words
        const rect = el.getBoundingClientRect(); if (rect.top + scrollY < vh) fold += words
        const sec = el.closest('section, .hero41, .hero42, .hero4')
        const key = sec ? (sec.querySelector('h1,h2')?.textContent.trim().slice(0, 40) ?? sec.className) : '(otro)'
        bySec[key] = (bySec[key] ?? 0) + words
      }
      const q = document.querySelector('#q').getBoundingClientRect()
      const btn = [...document.querySelectorAll('.usearch button')].find(x => /Buscar/.test(x.textContent))?.getBoundingClientRect()
      return { all, fold, bySec, height: document.documentElement.scrollHeight, searchTop: Math.round(q.top + scrollY), searchBottom: Math.round(q.bottom + scrollY), buscarBottom: btn ? Math.round(btn.bottom + scrollY) : null, overflow: document.documentElement.scrollWidth > innerWidth }
    })
    res[u][name] = r
    await ctx.close()
  }
}
console.log(JSON.stringify(res, null, 1))
await b.close()
