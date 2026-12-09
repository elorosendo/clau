// Same editorial word-count rules as wordcount.mjs, applied to <main> of internal routes (desktop 1440×900; text is the same on mobile).
import { chromium } from 'playwright-core'
const urls = process.argv.slice(2)
const ROUTES = ['#explorar-barrios', '#barrio-vila-de-gracia', '#barrio-clot', '#explorar-locales', '#explorar-franquicias', '#franquicia-ejemplo-a', '#servicios', '#servicios-negocio', '#pasaporte']
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const res = {}
for (const u of urls) {
  res[u] = {}
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const pg = await ctx.newPage()
  await pg.goto(u + '#inicio'); await pg.waitForSelector('#q'); await pg.waitForTimeout(2500)
  for (const r of ROUTES) {
    if (r === '#pasaporte') {
      await pg.goto(u + '#explorar-locales'); await pg.waitForTimeout(1200)
      const btn = pg.locator('main a, main button').filter({ hasText: /^(Ver análisis|Analizar local)$/ }).first()
      await btn.click(); await pg.waitForTimeout(2500)
    } else { await pg.goto(u + r); await pg.waitForTimeout(1500) }
    res[u][r] = await pg.evaluate(() => {
      const EXCL = 'header, nav, footer, input, textarea, select, label, .bx-cta, .cta-l, [role=status], [role=alert], [aria-hidden=true], figcaption, .sr, .lx-src, .src-note, .art-tag, .lx-kind, .img-cap, .src, [data-wc=skip]'
      const NOTE = /^(Fuente|Fuentes|Censo municipal 20\d\d.*consultad|Datos inventados|Imagen ilustrativa|Ilustración$)/i
      const main = document.querySelector('main'); let all = 0
      const w = document.createTreeWalker(main, NodeFilter.SHOW_TEXT)
      for (let n; (n = w.nextNode());) {
        const t = n.textContent.replace(/\s+/g, ' ').trim(); if (!t) continue
        const el = n.parentElement; if (el.closest(EXCL)) continue
        const act = el.closest('a, button'); if (act && act.textContent.trim().split(/\s+/).length <= 6) continue
        const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || !el.getClientRects().length) continue
        const block = el.closest('p, li, h1, h2, h3, h4, dt, dd, div, span') ?? el
        if (NOTE.test(block.textContent.trim())) continue
        all += t.split(' ').filter(x => /[\p{L}\p{N}]/u.test(x)).length
      }
      return { words: all, route: location.hash, h: document.documentElement.scrollHeight }
    })
  }
  await ctx.close()
}
console.log(JSON.stringify(res, null, 1)); await b.close()
