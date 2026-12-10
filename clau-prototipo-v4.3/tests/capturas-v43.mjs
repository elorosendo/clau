// V4.3 · capturas (desktop 1440×900 e celular 390×844, deviceScaleFactor 2). Uso: CLAU_URL=file:///…/clau-prototipo-v43.html node tests/capturas-v43.mjs
import { chromium } from 'playwright-core'
const URL = process.env.CLAU_URL ?? 'file://' + process.cwd() + '/clau-prototipo-v43.html'
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
for (const [dev, vp] of [['desktop', { width: 1440, height: 900 }], ['celular', { width: 390, height: 844 }]]) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 2 }); const pg = await ctx.newPage()
  const ready = async () => { await pg.waitForSelector('.cm-canvas[data-ready="1"]', { timeout: 40000 }); await pg.waitForFunction(() => Number(document.querySelector('.cm-canvas')?.dataset.fabric ?? 0) > 0); await pg.waitForTimeout(1800) }
  const shot = (n, full = false) => pg.screenshot({ path: `capturas-v43/${dev}-${n}.png`, fullPage: full })
  await pg.goto(URL); await pg.waitForTimeout(1600); await shot('01-home')
  await pg.goto(URL + '#explorar-mapa'); await ready(); await pg.locator('.mapx').scrollIntoViewIfNeeded(); await shot('02-mapa-ciudad')
  await pg.click('.mx-list button:has-text("la Vila de Gràcia")'); await pg.waitForTimeout(1800); await pg.locator('.citymap').scrollIntoViewIfNeeded(); await shot('03-mapa-barrio')
  await pg.evaluate(() => { const m = document.querySelector('.cm-canvas').__map; m.jumpTo({ center: [2.1595, 41.4027], zoom: 17.4 }) }); await pg.waitForTimeout(1800)
  const pxy = await pg.evaluate(() => { const m = document.querySelector('.cm-canvas').__map; const c = m.project(m.getCenter()); const fs = m.queryRenderedFeatures({ layers: ['pt'] }).map(f => ({ p: m.project(f.geometry.coordinates) })).sort((a, b) => Math.hypot(a.p.x - c.x, a.p.y - c.y) - Math.hypot(b.p.x - c.x, b.p.y - c.y)); const r = m.getCanvas().getBoundingClientRect(); return fs.length ? [r.left + fs[0].p.x, r.top + fs[0].p.y] : null })
  if (pxy) { await pg.mouse.click(pxy[0], pxy[1]); await pg.waitForTimeout(500) }
  await (dev === 'celular' ? pg.locator('.mx-card').first() : pg.locator('.citymap')).scrollIntoViewIfNeeded(); await shot('04-ficha-punto')
  await pg.goto(URL + '#barrio-clot'); await ready(); await shot('05-barrio-cabecera'); await pg.locator('.bmap').scrollIntoViewIfNeeded(); await pg.waitForTimeout(600); await shot('06-barrio-mapa-comercial')
  await pg.goto(URL + '#analizar'); await pg.fill('#addr', 'Consell de Cent 621'); await pg.locator('.pick-opt', { hasText: 'Restaurante' }).click(); await pg.click('button:has-text("Ver análisis gratis")'); await pg.waitForTimeout(900)
  await shot('07-pasaporte-conclusion')
  await pg.goto(URL + '#pasaporte-mercado'); await pg.waitForSelector('#g-sentido .cm-canvas[data-ready="1"]', { timeout: 40000 }); await pg.waitForTimeout(1800); await pg.locator('#g-sentido .citymap').scrollIntoViewIfNeeded(); await shot('08-pasaporte-entorno')
  await pg.locator('.demand').scrollIntoViewIfNeeded(); await pg.fill('#cv-p', '2000'); await pg.waitForTimeout(200); await shot('09-movimiento-demanda')
  await pg.goto(URL + '#datos'); await pg.waitForTimeout(500); await pg.locator('#creditos').scrollIntoViewIfNeeded(); await shot('10-creditos')
  await ctx.close()
}
await b.close(); console.log('ok')
