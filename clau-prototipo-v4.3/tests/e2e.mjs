// Clau V4.3 · end-to-end checks (V4.2 suite + Part E, V4.3 map). Assertions changed by V4.3 are marked «// V4.3:».
// Clau V4.2 · end-to-end checks. Run from the project folder after `npm run build`:
//   cp dist/index.html clau-prototipo-v42.html && node tests/e2e.mjs
// Part A keeps the V4 checks; Part C the V4.1 checks; Part D adds the V4.2 checks; Part B is the V3.3 regression.
// Assertions changed by V4.1 are marked «// V4.1:», by V4.2 «// V4.2:» (listed in docs/tests-v41.md and docs/tests-v42.md).
// Part A covers the V4 slice (search, barrios, listing link, franchises, navigation).
// Part B is the V3.3 regression suite, now starting from #analizar. Each part uses its own browser context.
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
const URL = process.env.CLAU_URL ?? 'file://' + process.cwd() + '/clau-prototipo-v43.html'
mkdirSync('./tests/shots', { recursive: true })
const out = []
let part = ''
const ok = (c, m) => { out.push((c ? 'PASS ' : 'FAIL ') + part + m) }
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const errors = []
const watch = (page) => { page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/fonts|net::/.test(m.text())) errors.push(m.text()) }) }
const noBad = (t) => !/NaN|Infinity|undefined/.test(t.replace('(sin NaN ni Infinity)', ''))
const width = (page) => page.evaluate(() => document.documentElement.scrollWidth)

// =====================================================================
// PART A · V4
// =====================================================================
part = '[V4] '
try {
  const ctx = await b.newContext({ viewport: { width: 1360, height: 900 } })
  const pg = await ctx.newPage(); watch(pg)
  const go = async (r, w = 300) => { await pg.goto(URL + '#' + r); await pg.waitForTimeout(w) }
  const warm = () => pg.locator('main .btn.warm:visible').count()
  const search = async (v, w = 300) => { await pg.fill('#q', v); await pg.click('.usearch button:has-text("Buscar")'); await pg.waitForTimeout(w) }

  // A1 · shell first, census later
  const t0 = Date.now()
  await pg.goto(URL); await pg.waitForSelector('h1', { timeout: 20000 })
  const tShell = Date.now() - t0
  ok(await pg.getByRole('heading', { level: 1, name: 'Tu próximo negocio empieza aquí.' }).isVisible(), `inicio: titular V4.1 (${tShell} ms hasta el primer titular)`) // V4.1: titular cambiado
  ok(/Explora barrios, locales y franquicias\./.test(await pg.locator('.hero42').innerText()), 'inicio: subtítulo del brief V4.2') // V4.2: texto y clase
  ok((await pg.locator('#q').getAttribute('placeholder')) === '¿Qué estás buscando?', 'búsqueda universal: placeholder del brief V4.1') // V4.1: placeholder
  ok(await warm() === 1 && (await pg.locator('main .btn.warm').innerText()).trim() === 'Buscar', 'inicio: un solo botón principal, «Buscar»')
  // V4.2: los ejemplos dejan de ser texto de la página y pasan al autocompletado (campo vacío con foco)
  await pg.fill('#q', ''); await pg.focus('#q'); await pg.waitForTimeout(150)
  const ex = await pg.locator('.us-sugs').innerText()
  ok((await pg.locator('.us-ex').count()) === 0 && /Prueba con/i.test(ex) && /Sant Antoni/.test(ex) && /Consell de Cent 621/.test(ex) && /cafetería en el Clot/.test(ex), 'ejemplos en el autocompletado: Sant Antoni, Consell de Cent 621, frase con concepto')
  await pg.keyboard.press('Escape'); await pg.locator('h1').click()
  ok(/Barrio/.test(await pg.locator('.us-modes').innerText()) && /Dirección/.test(await pg.locator('.us-modes').innerText()) && /Pegar enlace/.test(await pg.locator('.us-modes').innerText()), 'atajos: Barrio, Dirección, Pegar enlace')
  const nav = (await pg.locator('#nav-main a').allInnerTexts()).map(s => s.trim())
  ok(nav.join('|') === 'Explorar|Analizar|Servicios|Mis proyectos', 'navegación: Explorar, Analizar, Servicios, Mis proyectos (' + nav.join(', ') + ')')
  const home = await pg.locator('main').innerText()
  ok(/Explora Barcelona/.test(home) && (await pg.locator('.bx-grid .bx-card').count()) === 4, 'inicio: «Explora Barcelona» con 4 barrios')
  // V4.2: secciones del brief V4.2 («Lo que no ves en un anuncio» se funde en el caso de estudio para no repetir Consell de Cent 621)
  const idx = ['¿Qué tienes en mente?', 'Explora Barcelona', 'Descubre posibilidades', 'Así funciona Clau', 'Intelligence meets experience'].map(t => home.indexOf(t))
  ok(idx.every((v, i) => v >= 0 && (i === 0 || v > idx[i - 1])), 'inicio: secciones del brief V4.2 en orden (' + idx.join(',') + ')')
  // V4.2: Diagnóstico / Validación / Ejecución pasan del inicio a Servicios (se comprueba en Servicios)
  ok(['Tell us.', 'We investigate.', 'Move forward.'].every(t => home.includes(t)) && !['Diagnóstico', 'Validación', 'Ejecución'].some(t => home.includes(t)), 'inicio: «Así funciona»; Diagnóstico / Validación / Ejecución ya no están en el inicio')
  // V4.2: sin el aviso repetido «no un ranking» en el inicio; la regla (sin ranking ni demanda) se sigue comprobando aquí y en el barrio
  ok(!/mejor barrio|alta demanda|más rentable|ranking/i.test(home), 'barrios destacados sin ranking ni demanda')
  const bx0 = await pg.locator('.bx-card').first().innerText()
  ok(/\d+\s+locales de restauración y bares/.test(bx0) && /Censo municipal 2024/.test(bx0), 'cifras de barrio con año y fuente') // V4.2: cifra + «Barrio · Censo municipal 2024»
  // V4.2: el kit sigue decorativo; las imágenes nuevas llevan el alt del manifiesto y el rótulo «Imagen ilustrativa»
  const kit = await pg.locator('main img.ill').evaluateAll(xs => xs.map(x => ({ alt: x.getAttribute('alt'), hidden: x.getAttribute('aria-hidden') })))
  ok(kit.length >= 3 && kit.every(i => i.alt === '' && i.hidden === 'true'), `ilustraciones del kit decorativas con alt vacío (${kit.length})`)
  ok(await pg.locator('main svg.blocks').evaluateAll(xs => xs.length >= 1 && xs.every(x => x.getAttribute('aria-hidden') === 'true')), 'geometría de manzanas decorativa (aria-hidden)')
  ok(/Ficticio · demostración/i.test(await pg.locator('.lx-grid').innerText()), 'Mostra 14 rotulado como ficticio en el inicio') // V4.1: rótulo en versalitas por CSS, comparación sin mayúsculas
  await pg.screenshot({ path: './tests/shots/v4-01-inicio.png' })

  // A2 · Gràcia → barrio profile
  // V4.1: «Gràcia» es distrito y barrio; Clau pregunta en vez de elegir solo
  await search('Gràcia', 500)
  ok(!pg.url().includes('#barrio') && /es un distrito y también el nombre de un barrio/.test(await pg.locator('.usearch .issue').innerText()), 'buscar «Gràcia»: pregunta distrito o barrio')
  await pg.locator('.usearch .issue .chip', { hasText: 'la Vila de Gràcia' }).click(); await pg.waitForTimeout(400)
  ok(pg.url().endsWith('#barrio-vila-de-gracia'), 'elegir «la Vila de Gràcia» abre el perfil del barrio')
  ok(await pg.getByRole('heading', { level: 1, name: 'la Vila de Gràcia' }).isVisible() && await pg.locator('main').getByText(/^Conocido como Gràcia\. No es todo el distrito/).isVisible(), 'barrio: nombre oficial y alias, sin confundir con el distrito')
  const bt = await pg.locator('main').innerText()
  ok(/En 2024 el censo municipal anotó \d+ locales en planta baja/.test(bt) && /Open Data BCN/.test(bt), 'barrio: síntesis con año y fuente')
  ok(/no tenemos datos de demanda/.test(bt) && !/probable|puntuación|ranking/i.test(bt.replace('no un ranking', '')), 'barrio: sin demanda, probabilidad ni ranking')
  ok(/64\.243 de las 68\.024/.test(bt), 'barrio: cobertura del censo declarada')
  ok((await pg.locator('.tbl tbody tr').first().locator('td').last().innerText()).trim() === '—', '2016: vacíos sin dato, no cero')
  await pg.click('section[aria-labelledby=bc-h] .seg button:has-text("2016")'); await pg.waitForTimeout(100) // V4.3: el mapa comercial tiene su propio selector de año
  ok(/2016 usa otra taxonomía/.test(await pg.locator('main').innerText()), '2016: aviso de taxonomía')
  ok(await warm() === 1, 'barrio: un solo botón principal')
  await pg.click('button:has-text("Guardar barrio")'); await pg.waitForTimeout(100)
  ok((await pg.locator('button:has-text("Barrio guardado")').getAttribute('aria-pressed')) === 'true', 'guardar barrio (aria-pressed)')
  ok(noBad(bt), 'sin NaN/undefined en barrio')
  await pg.screenshot({ path: './tests/shots/v4-02-barrio.png' })
  await go('barrio-no-existe')
  ok(/No encontramos ese barrio/i.test(await pg.locator('main').innerText()), 'barrio inexistente: estado vacío')

  // A3 · concept + zone in natural language
  await go('inicio'); await search('Quiero abrir una cafetería en el Clot', 500)
  ok(pg.url().endsWith('#barrio-clot'), '«Quiero abrir una cafetería en el Clot» abre el Clot')
  ok(/Cafetería sin cocina caliente/.test(await pg.locator('.kx.on').innerText()), 'concepto detectado y marcado en el barrio')
  ok(/B1806/.test(await pg.locator('main').innerText()), 'el Clot: norma B1806 citada como dato de una parcela, no del barrio entero')
  await go('inicio'); await search('quiero abrir una peluquería')
  const un = await pg.locator('.issue.unsup').innerText()
  ok(/Aún no analizamos «peluquería»/.test(un), 'concepto no soportado: conserva su nombre')
  ok(pg.url().endsWith('#inicio') || !pg.url().includes('#pasaporte'), 'concepto no soportado: no cambia de pantalla ni aplica otro concepto')
  await search('Sant Martí')
  ok((await pg.locator('.issue .chip').count()) >= 5, 'distrito: elige entre sus barrios')
  await pg.fill('#q', 'Gràc'); await pg.waitForTimeout(200)
  ok(/Gràcia/.test(await pg.locator('.us-sugs').innerText()), 'sugerencias agrupadas por tipo mientras escribes')
  await search('')
  ok((await pg.locator('.usearch .err').count()) === 1, 'búsqueda vacía: mensaje en el sitio')

  // A4 · address → passport (census loaded on demand)
  await go('inicio'); await search('Consell de Cent 621', 2500)
  ok(pg.url().endsWith('#pasaporte') && (await pg.locator('h1').first().innerText()).includes('Consell de Cent 621'), 'dirección: pasaporte directo')
  ok(/Explorar.*el Clot.*Consell de Cent 621/s.test(await pg.locator('.crumbs').innerText()), 'pasaporte: migas Explorar › barrio › local')
  await pg.selectOption('.p-meta select', 'cafe_sin_cocina'); await pg.waitForTimeout(300)
  const order = await pg.evaluate(() => { const r = document.querySelector('.risks'), a = document.querySelector('.alt'), f = document.querySelector('.frx'); return !!(r && a && f && (r.compareDocumentPosition(a) & 4) && (a.compareDocumentPosition(f) & 4)) })
  ok(order, 'pasaporte: riesgos, después alternativas, después franquicias')
  ok((await pg.locator('.alt-grid > li').count()) === 2, '«Qué podría ser este local»: los otros dos conceptos')
  const frx = await pg.locator('.frx').innerText()
  ok((await pg.locator('.frx .fr-card').count()) <= 3 && /Ejemplos ficticios/.test(frx), 'franquicias: máximo 3 y rotuladas como ficticias')
  ok(!/\d+\s*%/.test(frx) && !/probab|éxito garantizado/i.test(frx), 'franquicias: sin porcentajes ni promesas')
  ok(await pg.locator('.risks').isVisible(), 'riesgos críticos siguen visibles')
  await pg.screenshot({ path: './tests/shots/v4-03-pasaporte.png', fullPage: true })
  await pg.click('.alt a:has-text("Analizar como restaurante"), .alt button:has-text("Analizar como restaurante")'); await pg.waitForTimeout(300)
  ok((await pg.locator('.p-meta select').inputValue()) === 'restaurante', 'alternativa: cambia el concepto del análisis')

  // A5 · Idealista link → manual fallback → analysis with origin
  await go('inicio'); await search('https://www.idealista.com/inmueble/12345678/', 400)
  ok(pg.url().endsWith('#importar') && (await pg.locator('#lurl').inputValue()).includes('idealista.com'), 'enlace en la búsqueda: pasa a «Pegar enlace»')
  ok(/No hemos podido leer el anuncio\. Confirma la dirección y añade los datos que conozcas\./.test(await pg.locator('main').innerText()), 'fallback manual con el texto del brief')
  ok(/Idealista/.test(await pg.locator('.imp-data .note').innerText()), 'portal reconocido, sin leer el contenido')
  await pg.fill('#laddr', 'Consell de Cent 621'); await pg.fill('#lrent', '1800'); await pg.press('#lrent', 'Tab'); await pg.fill('#lsurf', '120'); await pg.press('#lsurf', 'Tab'); await pg.fill('#lact', 'bar restaurante')
  await pg.click('.imp-data .pick-opt:has-text("Cafetería")')
  await pg.click('button:has-text("Analizar con estos datos")'); await pg.waitForTimeout(1500)
  ok(pg.url().endsWith('#pasaporte'), 'datos del anuncio: pasaporte')
  const org = await pg.locator('.origin').innerText()
  ok(/Anuncio de origen/.test(org) && /Idealista/.test(org) && /1\.800/.test(org) && /120 m²/.test(org), 'pasaporte: anuncio de origen con datos declarados')
  ok(/Clau no ha leído el anuncio/.test(org), 'pasaporte: aviso de que el anuncio no se leyó')
  const a = pg.locator('.origin a:has-text("Ver anuncio original")')
  ok((await a.getAttribute('target')) === '_blank' && /noreferrer/.test(await a.getAttribute('rel')), 'enlace original en pestaña nueva, sin referrer')
  ok(/condicionado|Condicionado|declarad/i.test(await pg.locator('.frx').innerText()) || (await pg.locator('.frx .fr-card').count()) > 0, 'franquicias usan la superficie declarada como dato condicionado')
  await go('informe'); await pg.click('role=tab[name="JSON"]')
  const j = JSON.parse(await pg.locator('pre.json').innerText())
  ok(j.schema === 'clau.export/4' && j.listing_reference?.read_status === 'not_read' && j.listing_reference?.fields?.surface_m2 === 120, 'JSON: schema 4 con listing_reference no leído')
  ok(Array.isArray(j.franchise_matches) && j.franchise_matches.every(m => m.fictional === true), 'JSON: franchise_matches marcados como ficticios')
  // invalid links never leave the form
  await go('importar')
  for (const [u, why] of [['ftp://example.com/x', 'protocolo'], ['https://user:pw@idealista.com/inmueble/1', 'credenciales'], ['http://192.168.1.10/anuncio', 'red privada'], ['http://localhost:8080/x', 'localhost']]) {
    await pg.fill('#lurl', u); await pg.click('button:has-text("Continuar")'); await pg.waitForTimeout(100)
    ok((await pg.locator('.imp-url .err').count()) === 1 && !(await pg.locator('.imp-data').count()), `enlace rechazado: ${why}`)
  }
  await pg.click('button:has-text("No tengo el enlace")'); await pg.waitForTimeout(100)
  ok(await pg.locator('#laddr').isVisible(), 'sin enlace: datos manuales')
  await pg.fill('#laddr', 'Gràcia'); await pg.click('button:has-text("Analizar con estos datos")'); await pg.waitForTimeout(500)
  ok(pg.url().endsWith('#barrio-vila-de-gracia') && /la dirección es aproximada/.test(await pg.locator('.barrio .origin').innerText()), 'solo un barrio: va al barrio y pide confirmar la dirección')

  // A6 · franchises: fictional, criteria, incompatible
  await go('explorar-franquicias', 400); await pg.selectOption('.filter select', ''); await pg.waitForTimeout(150)
  ok((await pg.locator('.fr-card').count()) === 3 && (await pg.locator('main').innerText()).match(/ficticia/gi)?.length >= 3, 'tres franquicias ficticias rotuladas')
  await go('inicio')
  await pg.locator('.lx-card', { hasText: 'Mostra 14' }).locator('a, button').first().click(); await pg.waitForTimeout(1500)
  ok((await pg.locator('.origin').count()) === 0, 'un anuncio de otro barrio no se pega a otro local')
  await pg.selectOption('.p-meta select', 'restaurante'); await pg.waitForTimeout(300)
  await go('franquicia-ejemplo-c', 500)
  ok(/Franquicia ficticia/.test(await pg.locator('main').innerText()), 'ficha: «Franquicia ficticia»')
  ok(/Incompatibilidad identificada/.test(await pg.locator('.match').innerText()), 'Ejemplo C en Mostra 14: incompatibilidad identificada')
  ok((await pg.locator('.crit li').count()) === 5 && /Territorio/.test(await pg.locator('.crit').innerText()), 'cinco criterios, territorio siempre sin confirmar')
  ok(/Incluye/.test(await pg.locator('main').innerText()) && /No incluye/.test(await pg.locator('main').innerText()), 'inversión: qué incluye y qué no')
  await pg.click('button:has-text("Guardar franquicia")'); await pg.waitForTimeout(100)
  await pg.screenshot({ path: './tests/shots/v4-04-franquicia.png', fullPage: true })

  // A7 · workspace, aliases, back
  await go('mis-proyectos', 400)
  ok(/Mis proyectos/.test(await pg.locator('main').innerText()) && (await pg.locator('h1').count()) >= 1, 'alias #mis-proyectos')
  const ws = await pg.locator('main').innerText()
  ok(/Barrios guardados/.test(ws) && /la Vila de Gràcia/.test(ws), 'Mis proyectos: barrio guardado')
  ok(/Franquicias guardadas/.test(ws) && /Ejemplo C/.test(ws), 'Mis proyectos: franquicia guardada')
  await go('metodologia'); ok(/fuentes|Fuentes/.test(await pg.locator('main').innerText()), 'alias #metodologia → datos')
  await go('explorar', 400); ok((await pg.locator('.bx-list li').count()) === 73, 'alias #explorar: los 73 barrios del censo')
  await pg.fill('#bq', 'clot'); await pg.waitForTimeout(100)
  ok((await pg.locator('.bx-list li').allInnerTexts()).map(t => t.split('\n')[0]).join('|') === "el Camp de l'Arpa del Clot|el Clot|la Clota", 'filtro por nombre (clot → 3 barrios)')
  await go('barrio-sant-antoni', 300); await go('franquicia-ejemplo-a', 300)
  await pg.goBack(); await pg.waitForTimeout(300)
  ok(pg.url().endsWith('#barrio-sant-antoni'), 'atrás del navegador vuelve al barrio')
  await go('analizar', 300); await pg.fill('#addr', 'https://www.fotocasa.es/es/alquiler/local/1'); await pg.click('button:has-text("Ver análisis gratis")'); await pg.waitForTimeout(300)
  ok(pg.url().endsWith('#importar') && /Fotocasa/.test(await pg.locator('.imp-data .note').innerText()), 'Analizar: un enlace va a «Pegar enlace»')

  // A8 · mobile
  await pg.setViewportSize({ width: 390, height: 844 }); await go('inicio')
  ok(!(await pg.locator('#nav-main').isVisible()) && await pg.locator('.nav-m-proj').isVisible(), 'móvil: logo, Mis proyectos y menú')
  await pg.click('.nav-toggle'); await pg.waitForTimeout(100)
  ok((await pg.locator('.nav-toggle').getAttribute('aria-expanded')) === 'true' && await pg.locator('#nav-main a:has-text("Explorar")').isVisible(), 'móvil: menú abre con aria-expanded')
  await pg.click('#nav-main a:has-text("Explorar")'); await pg.waitForTimeout(300)
  ok(!(await pg.locator('#nav-main').isVisible()), 'móvil: el menú se cierra al navegar')
  for (const r of ['inicio', 'explorar-barrios', 'explorar-locales', 'explorar-franquicias', 'barrio-vila-de-gracia', 'barrio-clot', 'importar', 'franquicia-ejemplo-c', 'pasaporte', 'proyecto', 'analizar']) {
    await go(r, 400); const w = await width(pg)
    ok(w <= 391, `móvil 390 sin scroll horizontal en ${r} (${w}px)`)
  }
  await go('inicio'); await pg.screenshot({ path: './tests/shots/v4-m-inicio.png', fullPage: true })
  await pg.setViewportSize({ width: 320, height: 700 })
  for (const r of ['inicio', 'barrio-vila-de-gracia', 'importar', 'franquicia-ejemplo-c', 'pasaporte']) {
    await go(r, 400); const w = await width(pg)
    ok(w <= 321, `móvil 320 sin scroll horizontal en ${r} (${w}px)`)
  }
  await ctx.close()
} catch (e) { ok(false, 'excepción: ' + String(e.message).split('\n')[0]) }

// =====================================================================
// PART C · V4.1 (discovery Home, accessible search, context, memory, loading)
// =====================================================================
part = '[V4.1] '
const timings = {}
try {
  // C1 · time to shell and real loading stages on a fresh deep link that needs the census
  const c0 = await b.newContext({ viewport: { width: 1360, height: 900 } })
  await c0.addInitScript(() => {
    window.__stages = []
    new MutationObserver(() => {
      const now = document.querySelector('.inv-steps li.now')
      const t = now ? now.textContent.trim() : null
      if (t && window.__stages[window.__stages.length - 1] !== t) window.__stages.push(t)
      if (document.querySelector('.inv[role=status]')) window.__sawInv = true
    }).observe(document, { subtree: true, childList: true, attributes: true, characterData: true })
  })
  const pl = await c0.newPage(); watch(pl)
  const t0 = Date.now()
  await pl.goto(URL + '#proyecto')
  await pl.waitForSelector('header', { timeout: 20000 }); timings.shell = Date.now() - t0
  await pl.waitForSelector('main h1', { timeout: 30000 }); await pl.waitForFunction(() => !document.querySelector('.inv-steps'), null, { timeout: 30000 }); timings.census = Date.now() - t0
  const stages = await pl.evaluate(() => window.__stages)
  const sawLoader = await pl.evaluate(() => window.__sawInv === true)
  ok(sawLoader, `carga real: aparece la cuadrícula lilás con role=status (cabecera en ${timings.shell} ms)`)
  ok(stages.length === 3 && stages.every(s => /censo|registros|calles/i.test(s)), `carga real: etapas del censo, no un temporizador (${stages.length}: ${stages.map(s => s.replace(/^\S+\s/, '').slice(0, 24)).join(' / ')})`)
  ok(timings.census < 20000, `censo listo en ${timings.census} ms`)
  await c0.close()
  // reduced motion: no spinning
  const cr = await b.newContext({ viewport: { width: 1360, height: 900 }, reducedMotion: 'reduce' })
  const pr = await cr.newPage(); watch(pr)
  await pr.goto(URL + '#proyecto')
  const anim = await pr.waitForSelector('.inv-steps li', { timeout: 5000 }).then(() => pr.evaluate(() => [...document.querySelectorAll('.inv-steps li span[aria-hidden]')].map(s => getComputedStyle(s).animationName))).catch(() => ['(sin cargador)'])
  ok(anim.every(a => a === 'none'), 'movimiento reducido: sin animación en la carga (' + anim.join(',') + ')')
  await cr.close()

  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } })
  const pg = await ctx.newPage(); watch(pg)
  const go = async (r, w = 300) => { await pg.goto(URL + '#' + r); await pg.waitForTimeout(w) }
  const warm = () => pg.locator('main .btn.warm:visible').count()
  const search = async (v, w = 300) => { await pg.fill('#q', v); await pg.click('.usearch button:has-text("Buscar")'); await pg.waitForTimeout(w) }
  await go('inicio', 500)

  // C2 · keyboard autocomplete
  await pg.click('#q'); await pg.keyboard.type('sant ant', { delay: 20 }); await pg.waitForTimeout(150)
  ok((await pg.getAttribute('#q', 'aria-expanded')) === 'true' && await pg.locator('[role=listbox]').isVisible(), 'autocompletar: combobox con lista abierta (aria-expanded)')
  await pg.keyboard.press('ArrowDown')
  const act = await pg.getAttribute('#q', 'aria-activedescendant')
  ok(!!act && (await pg.locator('#' + act).getAttribute('aria-selected')) === 'true' && /Sant Antoni/.test(await pg.locator('#' + act).innerText()), 'teclado: flecha abajo marca la opción activa (aria-activedescendant)')
  await pg.keyboard.press('Enter'); await pg.waitForTimeout(400)
  ok(pg.url().endsWith('#barrio-sant-antoni'), 'teclado: Enter abre la opción elegida')
  await pg.goBack(); await pg.waitForTimeout(400)
  ok((await pg.inputValue('#q')) === 'Sant Antoni', 'atrás: la búsqueda conserva el texto')
  await pg.fill('#q', ''); await pg.click('#q'); await pg.keyboard.type('gracia', { delay: 20 }); await pg.waitForTimeout(150)
  ok(/la Vila de Gràcia/.test(await pg.locator('.us-sugs').innerText()), 'sin tildes: «gracia» encuentra «la Vila de Gràcia»')
  ok(/Barrio · distrito de Gràcia/.test(await pg.locator('.us-sugs').innerText()) && /Distrito · 5 barrios/.test(await pg.locator('.us-sugs').innerText()), 'sugerencias: barrio y distrito diferenciados')
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(80)
  ok((await pg.getAttribute('#q', 'aria-expanded')) === 'false' && (await pg.inputValue('#q')) === 'gracia', 'Escape: cierra la lista y conserva el texto')
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(80)
  ok((await pg.inputValue('#q')) === '', 'Escape otra vez: borra la búsqueda')
  await pg.fill('#q', 'algo'); await pg.click('.us-clear'); await pg.waitForTimeout(80)
  ok((await pg.inputValue('#q')) === '' && await pg.evaluate(() => document.activeElement?.id === 'q'), 'botón borrar: vacía y devuelve el foco al campo')
  await pg.fill('#q', 'x'); await pg.focus('#q'); await pg.keyboard.press('Tab')
  const ring = await pg.evaluate(() => { const e = document.activeElement; const s = getComputedStyle(e); return { cls: e.className, o: s.outlineStyle, w: parseFloat(s.outlineWidth), sh: s.boxShadow } })
  ok(/us-clear/.test(ring.cls) && ((ring.o !== 'none' && ring.w > 0) || ring.sh !== 'none'), 'foco visible en el botón borrar')
  await pg.fill('#q', '')

  // C3 · helpers
  await pg.click('.us-modes button:has-text("Barrio")')
  ok((await pg.getAttribute('#q', 'placeholder')).startsWith('Un barrio') && (await pg.locator('.us-modes button:has-text("Barrio")').getAttribute('aria-pressed')) === 'true', 'atajo Barrio: cambia la pista del campo')
  await pg.click('.us-modes button:has-text("Dirección")')
  ok((await pg.getAttribute('#q', 'placeholder')).startsWith('Calle y número'), 'atajo Dirección: pide calle y número')
  await pg.click('.us-modes button:has-text("Dirección")')
  await pg.click('.us-modes a:has-text("Pegar enlace")'); await pg.waitForTimeout(300)
  ok(pg.url().endsWith('#importar') && /Añadir datos del anuncio|Pega el enlace/.test(await pg.locator('main').innerText()), 'atajo Pegar enlace: abre la importación manual')

  // C4 · ambiguous places, districts, concept + ambiguous zone, unsupported
  await go('inicio'); await search('Les Corts')
  ok(/es un distrito y también el nombre de un barrio/.test(await pg.locator('.usearch .issue').innerText()) && !pg.url().includes('#barrio'), '«Les Corts»: distrito y barrio, pregunta')
  await search('Gràcia')
  await pg.locator('.usearch .issue .chip', { hasText: 'Todo el distrito de Gràcia' }).click(); await pg.waitForTimeout(400)
  ok(pg.url().endsWith('#explorar-barrios') && (await pg.locator('.bx-list li').count()) === 5 && /5 barrios en el distrito de Gràcia/.test(await pg.locator('main').innerText()), 'distrito elegido: Explorar filtrado con sus 5 barrios y estado visible')
  await pg.click('button:has-text("Quitar filtros")'); await pg.waitForTimeout(150)
  ok((await pg.locator('.bx-list li').count()) === 73, '«Quitar filtros» vuelve a los 73 barrios')
  await go('inicio'); await search('Quiero abrir una cafetería en Gràcia')
  ok(/¿Dónde quieres abrir/.test(await pg.locator('.usearch .issue').innerText()), 'concepto + zona ambigua: pregunta dónde, no elige solo')
  await pg.locator('.usearch .issue .chip', { hasText: 'la Vila de Gràcia' }).click(); await pg.waitForTimeout(400)
  ok(pg.url().endsWith('#barrio-vila-de-gracia') && /Cafetería sin cocina caliente/.test(await pg.locator('.kx.on').innerText()), 'barrio elegido con el concepto aplicado')
  await go('inicio')
  ok(/Buscando para: cafetería sin cocina caliente/i.test(await pg.locator('.us-ctx').innerText()), 'filtro de concepto visible al volver al inicio')
  await pg.click('.us-ctx button:has-text("Quitar")'); await pg.waitForTimeout(100)
  ok((await pg.locator('.us-ctx').count()) === 0, 'filtro de concepto: «Quitar» lo borra')
  await search('Quiero abrir una peluquería en el Clot')
  ok(/«peluquería»/.test(await pg.locator('.issue.unsup').innerText()) && !pg.url().includes('#barrio') && (await pg.locator('.us-ctx').count()) === 0, 'concepto no soportado con zona: conserva el nombre y no aplica otro concepto')

  // C5 · three kinds of location, labeled
  const lx = (await pg.locator('.lx-grid').first().innerText()).toLowerCase()
  ok(/dirección real · caso de estudio/.test(lx) && /ficticio · demostración/.test(lx) && !/anuncios autorizados/.test(lx), 'inicio: casos rotulados real y ficticio, sin tarjeta de anuncios') // V4.2: la tarjeta de anuncios vive en Explorar › Locales
  await go('explorar-locales', 300)
  const lxe = (await pg.locator('.lx-grid').first().innerText()).toLowerCase()
  ok(/dirección real · caso de estudio/.test(lxe) && /ficticio · demostración/.test(lxe) && /anuncios autorizados · aún no hay/.test(lxe), 'Explorar › Locales: tres tipos de local rotulados: real, ficticio, anuncios (ninguno)')
  await go('inicio', 300)
  ok(/consultados el 08\/12\/2026/.test(lx), 'local real: fuente y fecha visibles')
  ok((await pg.locator('.intents a[href="#servicios-negocio"]').count()) === 1 && /Mejorar mi negocio/.test(await pg.locator('.intents').innerText()), 'inicio: camino para quien ya tiene negocio («Mejorar mi negocio»)') // V4.2: pasa a «¿Qué tienes en mente?»

  // C6 · listing link survives reload, is session-only, cleared after analysis
  await search('https://www.idealista.com/inmueble/99999999/', 400)
  await pg.reload(); await pg.waitForTimeout(500)
  ok(pg.url().endsWith('#importar') && (await pg.inputValue('#lurl')).includes('idealista.com/inmueble/99999999'), 'recargar #importar: el enlace sigue ahí')
  ok(await pg.evaluate(() => !(localStorage.getItem('clau-v4-project') ?? '').includes('99999999') && (sessionStorage.getItem('clau.import.url') ?? '').includes('99999999')), 'enlace solo en esta pestaña (sessionStorage), no en el proyecto guardado')
  ok(await pg.getByRole('heading', { name: 'Añadir datos del anuncio' }).isVisible(), 'fallback manual: «Añadir datos del anuncio»')
  await pg.fill('#laddr', 'Consell de Cent 621'); await pg.click('.imp-data .pick-opt:has-text("Cafetería")')
  await pg.click('button:has-text("Analizar con estos datos")'); await pg.waitForTimeout(1500)
  ok(pg.url().endsWith('#pasaporte') && await pg.evaluate(() => sessionStorage.getItem('clau.import.url') === null), 'tras analizar, el enlace temporal se borra')

  // C7 · franchise ↔ location context
  await go('franquicia-ejemplo-a', 400)
  ok(/Local seleccionado: Consell de Cent 621 · tu análisis es para cafetería/.test(await pg.locator('.sel').innerText()), 'ficha de franquicia: dice con qué local se compara')
  await pg.click('.sel a:has-text("Probar con otro local")'); await pg.waitForTimeout(300)
  ok(pg.url().endsWith('#analizar') && /Para comparar con Ejemplo A/.test(await pg.locator('main').innerText()), 'otro local: Analizar recuerda la franquicia')
  await pg.fill('#addr', 'Carrer de Blai 47'); await pg.click('button:has-text("Ver análisis gratis")'); await pg.waitForTimeout(800)
  ok(/La que estás mirando/.test(await pg.locator('.frx .fr-card').first().innerText()) && /Ejemplo A/.test(await pg.locator('.frx .fr-card').first().innerText()), 'pasaporte: la franquicia mirada va primero y está marcada')
  await pg.click('.fr-focus button:has-text("Quitar")'); await pg.waitForTimeout(150)
  ok((await pg.locator('.fr-focus').count()) === 0, 'marca de franquicia: «Quitar» la borra')
  const unk = await pg.locator('.frx').innerText()
  ok(/Información insuficiente|Sin datos suficientes/.test(unk) && /Falta saber|Sin datos/.test(unk) && !/\d+\s*%/.test(unk), 'cruce con datos desconocidos: «información insuficiente», sin porcentaje')
  await go('explorar-franquicias', 400)
  ok(/Estado calculado con el local de tu análisis: Blai 47/.test(await pg.locator('main').innerText()), 'lista de franquicias: dice qué local se usó')
  await go('barrio-sant-antoni', 400)
  const bz = await pg.locator('main').innerText()
  ok((await pg.locator('main .match').count()) === 0 && !/Compatible con criterios|Incompatibilidad identificada|Condicionado/.test(bz), 'barrio: no evalúa franquicias con el local de otro proyecto')
  ok(/Año 2024 · base: \d+ registros/.test(bz) && /cobertura/.test(bz) && /fuente/i.test(bz), 'gráfico del barrio: año, base, cobertura y fuente')

  // C8 · Explorar keeps tab state, filters and scroll on back
  await go('explorar-barrios', 400)
  ok((await pg.locator('.tabs4 a.on').innerText()).trim() === 'Barrios' && (await pg.locator('.tabs4 a[aria-current=page]').count()) === 1, 'Explorar: pestaña activa visible y con aria-current')
  await pg.fill('#bq', 'sant'); await pg.waitForTimeout(150)
  const nSant = await pg.locator('.bx-list li').count()
  await pg.evaluate(() => window.scrollTo(0, 700)); await pg.waitForTimeout(250)
  const y0 = await pg.evaluate(() => window.scrollY)
  await pg.locator('.bx-list li a').last().click(); await pg.waitForTimeout(400)
  ok(pg.url().includes('#barrio-'), 'Explorar: abre un barrio de la lista')
  await pg.goBack(); await pg.waitForTimeout(500)
  ok((await pg.inputValue('#bq')) === 'sant' && (await pg.locator('.bx-list li').count()) === nSant, `atrás: el filtro de Explorar se conserva (${nSant} barrios)`)
  const y1 = await pg.evaluate(() => window.scrollY)
  ok(Math.abs(y1 - y0) < 60, `atrás: la posición de lectura se conserva (${y0} → ${y1})`)
  await go('explorar-locales', 300)
  ok((await pg.locator('.tabs4 a.on').innerText()).trim() === 'Locales', 'Explorar: la pestaña activa cambia con la ruta')

  // C9 · saved items, workspace, services for businesses
  await go('barrio-sant-antoni', 300); await pg.click('button:has-text("Guardar barrio")'); await pg.waitForTimeout(100)
  await pg.reload(); await pg.waitForTimeout(500); await go('proyecto', 800)
  const wsp = await pg.locator('main').innerText()
  ok(/Barrios guardados/.test(wsp) && /Sant Antoni/.test(wsp), 'guardado: el barrio sigue en Mis proyectos tras recargar')
  ok(await warm() === 1 && /Continuar análisis/.test(await pg.locator('main .btn.warm:visible').innerText()), 'Mis proyectos: «Continuar análisis» es la única acción principal')
  await go('servicios-negocio', 400)
  const h2s = await pg.locator('main h2').allInnerTexts()
  ok(/¿Ya tienes un negocio\?/.test(h2s[0] ?? ''), '#servicios-negocio: la sección para negocios va primero')
  await go('franquicia-no-existe', 300)
  ok(await pg.getByRole('heading', { level: 1, name: 'No encontramos esa franquicia' }).isVisible(), 'franquicia inexistente: estado vacío con salida')

  // C10 · contrast of small text on V4.1 surfaces (WCAG AA 4.5:1)
  await go('inicio', 400)
  const contrast = await pg.evaluate(() => {
    const parse = (c) => { const m = c.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m[3] ?? 1 } }
    const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b) }
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c.a > .9) return c } return { r: 255, g: 255, b: 255 } }
    const sel = ['.hero42 p', '.us-modes .chip', '.intents a', '.img-cap', '.art-tag', '.lx-kind', '.src-note', '.lx-ins', '.lx-unk', '.lx-where', '.bx-name', '.bx-fact', '.bx-cta', '.sub-h', '.fr-card .fict', '.fr-kv dt', '.fr-kv dd', '.hw p', '.ix42 p', '.ix42 .btn', 'footer a', 'footer p'] // V4.2: selectores del inicio nuevo
    const res = []
    for (const s of sel) for (const el of document.querySelectorAll(s)) {
      if (!el.offsetParent) continue
      const fg = parse(getComputedStyle(el).color), bg = bgOf(el)
      const L1 = lum(fg), L2 = lum(bg), r = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05)
      res.push({ s, r: Math.round(r * 100) / 100, t: el.textContent.trim().slice(0, 30) })
    }
    return res
  })
  const low = contrast.filter(c => c.r < 4.5)
  ok(contrast.length > 20 && low.length === 0, `contraste AA en textos pequeños del inicio (${contrast.length} elementos; bajos: ${low.slice(0, 3).map(c => c.s + ' ' + c.r).join(', ')})`)

  // C11 · mobile search and widths 390 / 320 / 820 / 1440
  await pg.setViewportSize({ width: 390, height: 844 }); await go('inicio', 300)
  await pg.fill('#q', ''); await pg.click('#q'); await pg.keyboard.type('grà', { delay: 20 }); await pg.waitForTimeout(150)
  const box = await pg.locator('.us-sugs').boundingBox()
  ok(box && box.x >= 0 && box.x + box.width <= 390 && (await width(pg)) <= 391, 'móvil: la lista de sugerencias cabe en 390 px')
  await pg.locator('.us-opt', { hasText: 'la Vila de Gràcia' }).click(); await pg.waitForTimeout(400)
  ok(pg.url().endsWith('#barrio-vila-de-gracia'), 'móvil: tocar una sugerencia abre el barrio')
  const routes = ['inicio', 'explorar-barrios', 'explorar-locales', 'explorar-franquicias', 'barrio-vila-de-gracia', 'franquicia-ejemplo-a', 'importar', 'analizar', 'pasaporte', 'proyecto', 'servicios-negocio']
  for (const [vw, list] of [[390, ['explorar-locales', 'servicios-negocio', 'franquicia-ejemplo-a']], [320, routes], [820, routes], [1440, ['inicio', 'explorar-barrios', 'pasaporte']]]) {
    await pg.setViewportSize({ width: vw, height: 900 })
    const wide = []
    for (const r of list) { await go(r, 350); const w = await width(pg); if (w > vw + 1) wide.push(`${r} ${w}px`) }
    ok(wide.length === 0, `${vw} px sin scroll horizontal en ${list.length} pantallas${wide.length ? ': ' + wide.join(', ') : ''}`)
  }
  await pg.setViewportSize({ width: 320, height: 700 }); await go('inicio', 300)
  await pg.fill('#q', 'Gràcia'); await pg.click('.usearch button:has-text("Buscar")'); await pg.waitForTimeout(300)
  ok((await width(pg)) <= 321, '320 px: opciones de Gràcia sin desbordar')
  await ctx.close()
} catch (e) { ok(false, 'excepción: ' + String(e.message).split('\n')[0]) }
if (Object.keys(timings).length) console.log(`TIMING shell=${timings.shell}ms census=${timings.census}ms`)

// =====================================================================
// PART D · V4.2 (Show more. Say less.)
// =====================================================================
part = '[V4.2] '
const BASE_WORDS = 467 // V4.1, same rules (docs/palabras-v42.md)
const countWords = () => {
  const EXCL = 'header, nav, footer, input, textarea, select, label, .bx-cta, .cta-l, [role=status], [role=alert], [aria-hidden=true], figcaption, .sr, .lx-src, .src-note, .art-tag, .lx-kind, .img-cap, .src, [data-wc=skip]'
  const NOTE = /^(Fuente|Fuentes|Censo municipal 20\d\d.*consultad|Datos inventados|Imagen ilustrativa|Ilustración$)/i
  const vh = innerHeight, main = document.querySelector('main')
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT)
  let all = 0, fold = 0
  for (let n; (n = walker.nextNode());) {
    const t = n.textContent.replace(/\s+/g, ' ').trim(); if (!t) continue
    const el = n.parentElement
    if (el.closest(EXCL)) continue
    const act = el.closest('a, button'); if (act && act.textContent.trim().split(/\s+/).length <= 6) continue
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || !el.getClientRects().length) continue
    const block = el.closest('p, li, h1, h2, h3, h4, dt, dd, div, span') ?? el
    if (NOTE.test(block.textContent.trim())) continue
    const words = t.split(' ').filter(x => /[\p{L}\p{N}]/u.test(x)).length
    if (!words) continue
    all += words; if (el.getBoundingClientRect().top + scrollY < vh) fold += words
  }
  return { all, fold }
}
const measures = []
try {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } })
  const pg = await ctx.newPage(); watch(pg)
  const go = async (r, w = 350) => { await pg.goto(URL + '#' + r); await pg.waitForTimeout(w) }

  // D1 · first action above the fold, word count, height, no overflow (1440 × 900, 390 × 844, 320 × 568)
  for (const [vw, vh] of [[1440, 900], [390, 844], [320, 568]]) {
    await pg.setViewportSize({ width: vw, height: vh }); await go('inicio', 500)
    const q = await pg.locator('#q').boundingBox(), btn = await pg.locator('.usearch button:has-text("Buscar")').boundingBox()
    const wc = await pg.evaluate(countWords)
    const h = await pg.evaluate(() => document.documentElement.scrollHeight)
    measures.push(`${vw}×${vh}: palabras ${wc.all} (dobla ${wc.fold}), altura ${h} px, campo ${Math.round(q.y)}–${Math.round(q.y + q.height)} px, Buscar hasta ${Math.round(btn.y + btn.height)} px`)
    ok(q.y + q.height <= vh && btn.y + btn.height <= vh, `${vw}×${vh}: búsqueda y «Buscar» visibles sin desplazarse (Buscar acaba en ${Math.round(btn.y + btn.height)} px)`)
    ok(wc.all <= BASE_WORDS / 2, `${vw}×${vh}: palabras editoriales del inicio ${wc.all} (V4.1: ${BASE_WORDS}; −${Math.round((1 - wc.all / BASE_WORDS) * 100)} %)`)
    ok((await width(pg)) <= vw + 1, `${vw}×${vh}: inicio sin scroll horizontal`)
  }
  await pg.setViewportSize({ width: 1440, height: 900 }); await go('inicio', 400)

  // D2 · illustrative placeholders: bundled, loaded, alt from the manifest, caption, size attributes, lazy below the fold
  await pg.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 40)) } scrollTo(0, 0) })
  await pg.waitForTimeout(300)
  // V4.3: fotografías de la curadoria V4.3 en lugar de los marcadores ilustrativos (documentales de barrio + ilustrativas rotuladas)
  const phs = await pg.locator('main img[data-ph]').evaluateAll(xs => xs.map(x => ({ id: x.dataset.ph, kind: x.closest('figure')?.dataset.kind, src: x.getAttribute('src').slice(0, 15), ok: x.complete && x.naturalWidth >= 480 && Math.abs(x.naturalWidth / x.naturalHeight - 1.5) < .01, w: x.getAttribute('width'), h: x.getAttribute('height'), alt: x.getAttribute('alt'), lazy: x.getAttribute('loading'), hero: !!x.closest('.hero42'), cap: x.closest('figure')?.querySelector('figcaption')?.textContent ?? '' })))
  ok(phs.length === 10, `inicio: 10 imágenes (foto del hero, 4 barrios, 3 conceptos, 2 casos): ${phs.length}`)
  ok(phs.every(x => x.ok), 'imágenes cargadas en 3:2 (WebP): ' + phs.filter(x => !x.ok).map(x => x.id).join(', '))
  ok(phs.every(x => x.src.startsWith('data:image/webp')), 'imágenes empaquetadas en la página, sin URL remota')
  ok(phs.every(x => x.w === '960' && x.h === '640'), 'width y height en cada imagen (sin saltos de diseño)')
  ok(phs.filter(x => x.kind === 'ilustrativa').every(x => /Imagen genérica/.test(x.alt) && /^Imagen ilustrativa/.test(x.cap)), 'ilustrativas: texto alternativo y rótulo dicen que no son un local real')
  ok(phs.filter(x => x.kind === 'documental').every(x => /Foto: .+, (CC|CC0)/.test(x.cap) && /20\d\d/.test(x.cap)), 'documentales: lugar, año, autor y licencia visibles')
  ok(phs.filter(x => !x.hero).every(x => x.lazy === 'lazy') && phs.filter(x => x.hero).every(x => x.lazy === 'eager'), 'carga diferida bajo la dobra; solo la foto del hero se carga al inicio')
  ok(/no es este local/.test(phs.find(x => x.id === 'space-storefront')?.cap ?? ''), 'Consell de Cent 621: la imagen dice «no es este local»')
  ok(!phs.some(x => x.id === 'independent-retail'), 'la cuarta imagen de concepto no crea una franquicia')
  const home = await pg.locator('main').innerText()
  ok((home.match(/Consell de Cent 621/g) ?? []).length === 1, 'Consell de Cent 621 aparece una sola vez en el inicio')

  // D3 · intents: one label, one action, real routes
  const intents = await pg.locator('.intents a').evaluateAll(xs => xs.map(x => [x.textContent.replace('→', '').trim(), x.getAttribute('href')]))
  ok(intents.map(x => x[0]).join('|') === 'Abrir un negocio|Encontrar un local|Explorar franquicias|Mejorar mi negocio', '«¿Qué tienes en mente?»: cuatro entradas con una etiqueta cada una')
  for (const [label, href] of intents) {
    await go('inicio', 250); await pg.locator('.intents a', { hasText: label }).click(); await pg.waitForTimeout(350)
    const h1 = await pg.locator('main h1').first().innerText().catch(() => '')
    ok(pg.url().endsWith(href) && h1.length > 0 && !/No encontramos/.test(h1), `«${label}» abre ${href} («${h1}»), sin pedir dirección`)
  }
  await go('inicio', 250); await pg.focus('.us-modes a:has-text("Pegar enlace")'); await pg.keyboard.press('Tab')
  ok(await pg.evaluate(() => !!document.activeElement?.closest('.map-entry')), 'V4.3: «Explorar en el mapa» sigue a la búsqueda con el teclado'); await pg.keyboard.press('Tab') // V4.3
  const ring = await pg.evaluate(() => { const e = document.activeElement, s = getComputedStyle(e); return { inIntents: !!e.closest('.intents'), vis: (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none' } })
  ok(ring.inIntents && ring.vis, 'entradas accesibles con teclado y foco visible')

  // D4 · consulting block and Servicios
  ok(/Intelligence meets experience\./.test(await pg.locator('.ix42').innerText()) && /Tecnología para entender\. Especialistas para avanzar\./.test(await pg.locator('.ix42').innerText()), 'bloque naranja: título y frase del brief')
  await pg.click('.ix42 a:has-text("Ver servicios")'); await pg.waitForTimeout(350)
  const svc = await pg.locator('main').innerText()
  ok(pg.url().endsWith('#servicios') && ['Diagnóstico', 'Validación', 'Ejecución'].every(t => svc.includes(t)), '«Ver servicios»: Diagnóstico / Validación / Ejecución ahora en Servicios')
  ok(/en preparación/i.test(svc), 'Servicios: lo no disponible sigue marcado «en preparación»')

  // D5 · journey: barrio → locales → passport → concept change → franchise → saved project → reload → back
  await go('inicio', 300)
  await pg.locator('.bx-card', { hasText: 'El Clot' }).locator('a').click(); await pg.waitForTimeout(400)
  ok(pg.url().endsWith('#barrio-clot') && await pg.locator('.bh .ph img[data-ph="barrio-el-clot"]').isVisible() && /Foto: Enric/.test(await pg.locator('.bh .ph').innerText()), 'barrio destacado: foto documental con crédito en la cabecera') // V4.3: foto real en lugar del marcador ilustrativo
  await pg.click('a:has-text("Explorar locales de este barrio")'); await pg.waitForTimeout(350)
  ok(pg.url().endsWith('#explorar-locales'), 'barrio → Explorar locales')
  await pg.locator('.lx-card', { hasText: 'Consell de Cent 621' }).locator('button:has-text("Ver análisis")').click(); await pg.waitForTimeout(2000)
  ok(pg.url().endsWith('#pasaporte') && await pg.locator('.answer').isVisible() && /Consell de Cent 621/.test(await pg.locator('h1').first().innerText()), 'caso → pasaporte con respuesta preliminar')
  await pg.selectOption('.p-meta select', 'cafe_brunch'); await pg.waitForTimeout(300)
  ok(/brunch/i.test(await pg.locator('.answer').innerText()) && await pg.locator('.risks').isVisible(), 'cambiar el concepto actualiza la respuesta; riesgos críticos visibles')
  await pg.goBack(); await pg.waitForTimeout(400)
  ok(pg.url().endsWith('#explorar-locales'), 'atrás desde el pasaporte vuelve a Explorar locales')
  await pg.goForward(); await pg.waitForTimeout(400)
  await pg.locator('.frx .fr-card a').first().click(); await pg.waitForTimeout(400)
  ok(/#franquicia-/.test(pg.url()) && await pg.locator('.bh .ph img[data-ph]').isVisible(), 'pasaporte → franquicia ficticia con imagen de concepto')
  await pg.click('button:has-text("Guardar franquicia")'); await pg.waitForTimeout(150)
  await pg.reload(); await pg.waitForTimeout(600); await go('proyecto', 900)
  const ws = await pg.locator('main').innerText()
  ok(/Franquicias guardadas/.test(ws) && /Consell de Cent 621/.test(ws), 'Mis proyectos: local y franquicia guardados tras recargar')
  await go('barrio-clota', 400)
  ok(await pg.locator('.bh .art-tag').isVisible() && (await pg.locator('.bh img[data-ph]').count()) === 0, 'barrio sin imagen propia: geometría rotulada «Ilustración», no una foto genérica')

  // D6 · existing business → services; unsupported query; manual listing
  await go('inicio', 300); await pg.click('.intents a:has-text("Mejorar mi negocio")'); await pg.waitForTimeout(350)
  ok(/¿Ya tienes un negocio\?/.test((await pg.locator('main h2').allInnerTexts())[0] ?? ''), 'negocio existente → Servicios con su sección primero')
  await go('inicio', 300); await pg.fill('#q', 'quiero abrir un gimnasio'); await pg.click('.usearch button:has-text("Buscar")'); await pg.waitForTimeout(300)
  ok(/«gimnasio/.test(await pg.locator('.issue.unsup').innerText()) && !pg.url().includes('#pasaporte'), 'consulta no soportada: conserva «gimnasio…» y no cambia de concepto')
  await pg.click('.us-modes a:has-text("Pegar enlace")'); await pg.waitForTimeout(300)
  ok(pg.url().endsWith('#importar') && /no lee|No hemos podido leer|Pega el enlace/i.test(await pg.locator('main').innerText()), 'Pegar enlace: importación manual, sin leer el portal')

  // D7 · widths for the new home at 820 and reduced motion
  await pg.setViewportSize({ width: 820, height: 900 }); await go('inicio', 400)
  ok((await width(pg)) <= 821, '820 px: inicio sin scroll horizontal')
  await ctx.close()
} catch (e) { ok(false, 'excepción: ' + String(e.message).split('\n')[0]) }
for (const m of measures) console.log('MEASURE ' + m)

// =====================================================================
// PART B · V3.3 regression (from #analizar)
// =====================================================================
part = '[V3.3] '
const ctx = await b.newContext({ viewport: { width: 1360, height: 900 } })
const pg = await ctx.newPage(); watch(pg)
const bad = async (where) => { const t = await pg.locator('body').innerText(); ok(noBad(t), `sin NaN/Infinity/undefined en ${where}`) }
const shot = (n) => pg.screenshot({ path: `./tests/shots/${n}.png`, fullPage: false })
const warmCount = () => pg.locator('main .btn.warm:visible').count()
const go = async (r, w = 250) => { await pg.goto(URL + '#' + r); await pg.waitForTimeout(w) }

// ---------- 1 · Analizar: dirección + concepto, nada más ----------
await pg.goto(URL + '#analizar'); await pg.waitForSelector('#addr', { timeout: 20000 }); await pg.waitForTimeout(200)
await shot('01-analizar')
ok(await pg.getByRole('heading', { level: 1, name: '¿Puedes abrir tu negocio en este local?' }).isVisible(), 'analizar: titular «¿Puedes abrir tu negocio en este local?»')
ok((await pg.locator('.pick-opt').allInnerTexts()).join('|') === 'Cafetería|Café y brunch|Restaurante|Aún no lo sé', 'analizar: cuatro opciones de concepto, incluida «Aún no lo sé»')
ok(await warmCount() === 1 && /Ver análisis gratis/.test(await pg.locator('main .btn.warm').innerText()), 'analizar: un solo botón principal, «Ver análisis gratis»')
ok(await pg.locator('a:has-text("Todavía no tengo local")').isVisible(), 'analizar: camino secundario «Todavía no tengo local»')
ok(!(await pg.locator('header button:has-text("Preguntar a Clau")').count()), 'asistente sin botón global')
ok(await pg.locator('footer a[href="#datos"]').count() === 1 && await pg.locator('footer a[href="#pro"]').count() === 1 && await pg.locator('footer a[href="#pro-monitor"]').count() === 1, 'pie: datos y API, área profesional y monitor')
ok(!(await pg.locator('main').innerText()).includes('Project Pass'), 'analizar sin catálogo de planes')
const submit = async (v) => { await pg.fill('#addr', v); await pg.click('button:has-text("Ver análisis gratis")'); await pg.waitForTimeout(250) }
await submit('Carrer Inventadíssim 100')
ok(/No encontramos «.*» en el censo/.test(await pg.locator('.issue').innerText()), 'calle inexistente: fuera de cobertura')
await submit('Catalunya 10')
ok(/¿Cuál es\?/.test(await pg.locator('.issue').innerText()) && await pg.locator('.issue button:has-text("Rbla. Catalunya 10")').isVisible(), 'calle ambigua: opciones para elegir')
await submit('Consell de Cent 9999')
ok(/no registra locales/.test(await pg.locator('.issue').innerText()) && (await pg.locator('.issue .chip').count()) > 0, 'número sin locales: números cercanos')
await submit('')
ok(await pg.getByText('Escribe una dirección').isVisible(), 'dirección vacía: error')
ok(pg.url().indexOf('#pasaporte') < 0, 'con errores no sale de Analizar')
await submit('Consell de Cent 619')
const t619 = await pg.locator('main').innerText()
ok(!/Braseria|Kenji|2044112DF3824C/i.test(t619) && /Consell de Cent 619/.test(t619), 'otro número de Consell de Cent: no reutiliza datos del 621')
await go('analizar')

// ---------- 2 · Pasaporte: respuesta, hallazgo, riesgos, un paso ----------
await pg.fill('#addr', 'C/ Consell de Cent, 621'); await pg.click('.pick-opt:has-text("Cafetería")'); await pg.click('button:has-text("Ver análisis gratis")'); await pg.waitForTimeout(400)
ok(pg.url().endsWith('#pasaporte'), 'dirección + concepto: pasaporte directo, sin cuestionario')
await shot('02-pasaporte'); await bad('pasaporte')
const ans = await pg.locator('.answer').innerText()
ok(/Aún no podemos confirmar si puedes abrir una cafetería sin cocina caliente aquí/.test(ans), 'respuesta preliminar en lenguaje claro')
ok(/No es una licencia ni un parecer técnico/.test(ans) && /censo municipal 2016–2024/.test(ans), 'respuesta: alcance y cobertura visibles')
const main1 = await pg.locator('main').innerText()
ok(!/probable|probabilidad|puntuación|\d+\s*\/\s*100/i.test(main1), 'sin probabilidades ni notas')
const ins = await pg.locator('.insight').innerText()
ok(/registró hostelería en esta dirección en 2016, 2019 y 2022/.test(ins) && /2024 anotó un local vacío en alquiler/.test(ins), 'hallazgo: años concretos del censo')
ok(/no en un local concreto/.test(ins) && /No indican licencia/.test(ins), 'hallazgo: dirección ≠ local, sin inferir licencia')
const risksT = await pg.locator('.risks').innerText()
ok((await pg.locator('.risk').count()) === 3 && /Plan de usos de Sant Martí \(B1806\)/.test(risksT), 'riesgos críticos visibles sin pagar (3)')
ok(/Datos insuficientes/.test(risksT), 'B1806 en «Datos insuficientes»')
ok(await warmCount() === 1 && /Ver qué necesito comprobar/.test(await pg.locator('.next .btn.warm').innerText()), 'un único próximo paso principal')
ok((await pg.locator('details.grp').count()) === 3 && (await pg.locator('.grp-t').allInnerTexts()).join('|') === '¿Puedo abrir aquí?|¿Tiene sentido aquí?|¿Cuánto necesito?', 'tres grupos en lugar de seis pestañas')
ok((await pg.locator('details.grp[open]').count()) === 0, 'grupos cerrados por defecto')
ok(!(await pg.locator('main').innerText()).includes('DENS-DEMO'), 'DENS-DEMO fuera de la evaluación')
ok((await pg.locator('.grp-s .badge').count()) === 4, 'cuatro estados independientes en los resúmenes de grupo')
// unit is optional and comes after the answer
await pg.click('button:has-text("¿Sabes cuál es?")'); await pg.waitForTimeout(100)
ok(await pg.locator('.unit-pick').isVisible(), 'el local concreto se pregunta después, de forma opcional')
await pg.click('.unit-pick .pick-opt:has-text("No lo sé")'); await pg.waitForTimeout(100)
// groups open from old tab routes
await go('pasaporte-licencias', 400)
ok(await pg.locator('#g-abrir').evaluate(e => e.open) && (await pg.locator('#g-abrir .rule').first().innerText()).includes('Datos insuficientes'), 'ruta antigua #pasaporte-licencias abre «¿Puedo abrir aquí?»')
await shot('03-grupo-abrir')
// concept change recalculates and marks the earlier analysis
await pg.selectOption('.p-meta select', 'restaurante'); await pg.waitForTimeout(250)
ok(await pg.locator('.stale').isVisible(), 'cambiar concepto marca el análisis anterior para revisión')
ok(/restaurante con cocina caliente/.test(await pg.locator('.answer').innerText()), 'la respuesta se recalcula con el nuevo concepto')
await go('pasaporte-tecnica', 400)
ok(await pg.getByText('Una campana extractora no resuelve por sí sola la licencia').first().isVisible(), 'humos: campana no resuelve licencia')
// finance
await go('pasaporte-finanzas', 400)
ok(await pg.locator('#g-cuanto').evaluate(e => e.open), 'ruta antigua #pasaporte-finanzas abre «¿Cuánto necesito?»')
await pg.fill('#fin-clients_day', '45'); await pg.waitForTimeout(100)
const be1 = await pg.locator('.be-n').innerText()
ok(be1.length > 0, 'equilibrio calculado: ' + be1)
await pg.fill('#fin-margin_pct', '0'); await pg.waitForTimeout(100)
ok((await pg.locator('.be-n').innerText()) === 'No alcanzable', 'margen 0: equilibrio no alcanzable')
await bad('finanzas margen 0')
await pg.fill('#fin-margin_pct', 'abc'); await pg.waitForTimeout(100)
ok(await pg.getByText('Margen de contribución: introduce un número').isVisible(), 'entrada inválida: error')
await pg.fill('#fin-margin_pct', '62'); await pg.waitForTimeout(100)
await pg.fill('#budget2', '150000'); await pg.locator('#budget2').blur(); await pg.waitForTimeout(150)
ok((await pg.locator('#g-cuanto summary').innerText()).length > 0, 'presupuesto se pide solo dentro de «¿Cuánto necesito?»')
await shot('04-finanzas'); await bad('finanzas')
// market
await go('pasaporte-mercado', 400)
ok(await pg.locator('#g-sentido').evaluate(e => e.open), 'ruta antigua #pasaporte-mercado abre «¿Tiene sentido aquí?»')
await pg.click('.mk-controls button:has-text("2024")'); await pg.waitForTimeout(100)
ok(await pg.getByText('se revisó en la calle entre 2023 y 2024').isVisible(), '2024: aviso de fechas de revisión')
await pg.click('.mk-controls button:has-text("2016")'); await pg.waitForTimeout(100)
ok((await pg.locator('.metrics').innerText()).includes('No comparable'), '2016: competidores no comparables')
await pg.click('.mk-controls button:has-text("2022")'); await pg.click('.mk-controls button:has-text("50 m")'); await pg.waitForTimeout(100)
ok(/en 2022 a ≤50 m/.test(await pg.locator('figcaption').innerText()), 'mapa y texto coinciden en año y radio')
ok(/La demanda va aparte/.test(await pg.locator('#g-sentido').innerText()) && /Personas que pasan por delante\s*Sin datos/.test(await pg.locator('#g-sentido').innerText()), 'mercado: sin afirmar demanda a partir del censo') // V4.3: bloque «Movimiento y demanda»
await bad('mercado')

// ---------- 3 · Comprobaciones ----------
await go('comprobar')
ok(await pg.getByRole('heading', { level: 1, name: 'Qué necesitas comprobar' }).isVisible(), 'página de comprobaciones')
const nChk = await pg.locator('.chk').count()
ok(nChk >= 5 && /Cómo comprobarlo/.test(await pg.locator('.chk').first().innerText()) && /Quién puede resolverlo/.test(await pg.locator('.chk').first().innerText()), `cada comprobación dice cómo y quién (${nChk})`)
await pg.locator('.chk-box input').first().check(); await pg.waitForTimeout(100)
ok(await pg.locator('.chk-box input').first().isChecked(), 'comprobación marcable')
ok(await warmCount() <= 1, 'comprobaciones: como mucho un botón principal')
await shot('05-comprobar')

// ---------- 4 · Escenarios, comparar, exportación ----------
await go('escenarios'); ok((await pg.locator('.scen').count()) === 3, 'tres escenarios en el mismo local')
await go('comparar')
await pg.click('text=Carrer de la Mostra 14 (ficticio)'); await pg.waitForTimeout(200)
ok(/Bloqueo identificado/.test(await pg.locator('.cmp').innerText()) && await pg.locator('.cmp .fict').isVisible(), 'comparar: local ficticio rotulado, bloqueo para restaurante')
await bad('comparar')
await go('informe')
await pg.click('role=tab[name="JSON"]')
const json = JSON.parse(await pg.locator('pre.json').innerText())
await go('pasaporte')
const screenDims = (await pg.locator('.grp-s .badge').allInnerTexts()).map(s => s.trim())
const jsonDims = Object.values(json.assessment.dimensions).map(d => d.label)
ok(JSON.stringify(screenDims) === JSON.stringify(jsonDims), 'JSON == pantalla: ' + jsonDims.join(' / '))
ok(json.project.concept_id === 'restaurante' && json.project.budget_eur === 150000, 'JSON con concepto y presupuesto actuales')
ok(json.assessment.aggregate_score === null, 'sin nota agregada en el JSON')
ok(json.assessment.preliminary_answer?.headline === (await pg.locator('.answer-t').innerText()), 'JSON incluye la respuesta preliminar de la pantalla')
ok(Array.isArray(json.assessment.recommended_services) && json.assessment.recommended_services.every(s => ['explore', 'report', 'expert', 'find', 'acquire'].includes(s.id)), 'JSON solo recomienda servicios del catálogo de lanzamiento')
ok(json.project.checks_done.length >= 1, 'JSON registra comprobaciones marcadas')

// ---------- 5 · Asistente en contexto ----------
await pg.click('.ask .chip:has-text("¿Cuántos clientes necesito al día?")'); await pg.waitForTimeout(250)
ok(/clientes al día/.test(await pg.locator('.msg.clau').last().innerText()), 'pregunta sugerida abre el asistente ya respondida')
await pg.fill('#askq', '¿y si fuera cafetería sin cocina?'); await pg.press('#askq', 'Enter'); await pg.waitForTimeout(150)
ok(await pg.locator('.proposal').isVisible(), 'asistente propone cambio y pide confirmación')
ok((await pg.locator('.p-meta select').inputValue()) === 'restaurante', 'propuesta no aplicada sin confirmar')
await pg.fill('#askq', '¿qué servicios me recomiendas?'); await pg.press('#askq', 'Enter'); await pg.waitForTimeout(150)
const rec = await pg.locator('.msg.clau').last().innerText()
ok(!/Project Pass|Clau Plus|Operate|Brand|License & Fit/.test(rec), 'asistente no ofrece servicios fuera del lanzamiento')
await pg.fill('#askq', 'qué tiempo hace mañana'); await pg.press('#askq', 'Enter'); await pg.waitForTimeout(100)
ok(/Sin IA entiendo/.test(await pg.locator('.msg.clau').last().innerText()), 'pregunta fuera de cobertura: declara cobertura')
ok(await pg.locator('button:has-text("Con Claude")').isDisabled(), 'modo Claude desactivado en HTML independiente')
await shot('06-asistente')
await pg.click('.assistant header >> text=Cerrar')

// ---------- 6 · Servicios de lanzamiento ----------
await go('servicios')
ok((await pg.locator('.svc').count()) === 3 && /Location Report/.test(await pg.locator('.svc-main').innerText()), 'servicios: Explore, Location Report y Expert Review')
const req = await pg.locator('.svc-req').innerText()
ok(/Find/.test(req) && /Acquire/.test(req), 'Find y Acquire bajo petición')
ok(!/Project Pass|Clau Plus|Operate|Brand|Growth/.test((await pg.locator('main').innerText()).replace(/servicios en preparación/i, '')), 'resto de la oferta fuera del catálogo por defecto')
ok(/361,79 €/.test(await pg.locator('.svc-main').innerText()), 'precio final con IVA: 361,79 €')
ok(await warmCount() === 1, 'servicios: un solo botón principal')
await shot('07-servicios')
await go('servicios-ejemplo')
ok(await pg.locator('.watermark').isVisible() && (await pg.locator('.adds').count()) >= 3, 'informe de ejemplo con marca EJEMPLO y apartados «Lo añade el informe»')
await go('servicios-report')
const buyBtn = pg.locator('.buy .btn.warm')
ok(await buyBtn.isDisabled(), 'pedir exige aceptar alcance y simulación')
ok(/361,79 €/.test(await pg.locator('.buy').innerText()) && /299 € \+ 62,79 € de IVA/.test(await pg.locator('.buy').innerText()), 'desglose del IVA antes de pedir')
await pg.locator('.buy .consent input').check(); await buyBtn.click(); await pg.waitForTimeout(150)
ok(/Solicitud simulada .* registrada/.test(await pg.locator('.buy').innerText()), 'solicitud simulada registrada, sin cobro')
for (const r of ['servicios-operate', 'planes-plus', 'planes-pass']) {
  await go(r)
  ok(/En preparación/.test(await pg.locator('main').innerText()) && (await pg.locator('.buy .btn.warm').count()) === 0, `${r}: «en preparación», sin botón de compra`)
}
await go('planes-acquire')
ok(/Solicitar propuesta/.test(await pg.locator('.buy').innerText()), 'Acquire: propuesta, no compra directa')
await go('pasaporte')
ok(/Location Report|Expert Review|Clau Find|Clau Acquire/.test(await pg.locator('.oq').innerText()), 'pasaporte: oferta discreta después del análisis gratuito')

// ---------- 7 · Revisión técnica y área profesional ----------
await go('revision')
await pg.click('text=Solicitar presupuesto técnico (simulado)'); await pg.waitForTimeout(200)
await go('pro')
await pg.fill('#who', 'Arq. Prueba'); await pg.click('button:has-text("Asignar")'); await pg.waitForTimeout(100)
await pg.click('text=Empezar revisión'); await pg.waitForTimeout(100)
await pg.fill('#o-resp', ''); await pg.click('text=Emitir parecer'); await pg.waitForTimeout(100)
ok(/No se puede emitir un parecer incompleto/.test(await pg.locator('.opinion-form .warn').innerText().catch(() => '')), 'parecer vacío bloqueado')
await pg.fill('#o-resp', 'Arq. Prueba'); await pg.fill('#o-lic', 'COAC-12345'); await pg.fill('#o-scope', 'Salida de humos y licencia previa')
await pg.locator('.opinion-form .opts.checks label').first().click()
await pg.click('text=Favorable con condiciones'); await pg.fill('#o-cond', 'Condicionado a conducto por patio hasta cubierta y licencia previa vigente.')
await pg.click('text=Emitir parecer'); await pg.waitForTimeout(150)
ok((await pg.locator('.pill').first().innerText()) === 'Parecer emitido', 'parecer completo emitido')
await go('pro-monitor', 150)
ok(await pg.locator('button:has-text("Publicar tras revisión")').isDisabled(), 'monitor exige revisor')
await pg.fill('#rev', 'Revisora'); await pg.check('.pro input[type=checkbox]'); await pg.click('text=Publicar tras revisión'); await pg.waitForTimeout(150)
await go('pasaporte-licencias', 400)
ok((await pg.locator('#g-abrir .rule').first().innerText()).includes('Datos insuficientes'), 'B1806 sigue en datos insuficientes tras publicación simulada')

// ---------- 8 · Mis proyectos ----------
await go('proyecto')
ok(await pg.locator('.ws-next').isVisible() && /Lo más importante ahora/.test(await pg.locator('.ws-next').innerText()), 'Mis proyectos: lo más importante ahora')
ok(/Locales guardados/.test(await pg.locator('main').innerText()) && /Comprobaciones pendientes/.test(await pg.locator('main').innerText()), 'Mis proyectos: locales guardados y comprobaciones pendientes')
ok(!(await pg.locator('.jr-steps').count()) && !/Equipo del proyecto|ejemplo de equipo/i.test(await pg.locator('main').innerText()), 'sin jornada Find→Brand ni equipo de ejemplo')
ok(/En curso/.test(await pg.locator('main').innerText()), '«En curso» aparece solo con revisión o solicitud')
ok(await warmCount() === 1, 'Mis proyectos: un solo botón principal')
await shot('08-proyecto')
// persistence
await pg.reload(); await pg.waitForSelector('.ws-next', { timeout: 20000 })
await go('pasaporte')
ok((await pg.locator('.p-meta select').inputValue()) === 'restaurante', 'estado persiste tras recargar')
await go('datos', 150); await bad('datos')

// ---------- 9 · Móvil ----------
await pg.setViewportSize({ width: 390, height: 844 })
for (const r of ['analizar', 'pasaporte', 'pasaporte-mercado', 'pasaporte-finanzas', 'comprobar', 'servicios', 'servicios-ejemplo', 'servicios-report', 'proyecto', 'idea', 'comparar']) {
  await go(r)
  const w = await pg.evaluate(() => document.documentElement.scrollWidth)
  ok(w <= 391, `móvil 390 sin scroll horizontal en ${r} (${w}px)`)
}
await go('pasaporte')
const ansBox = await pg.locator('.answer').boundingBox()
ok(ansBox && ansBox.y < 844, 'móvil: la respuesta preliminar aparece en la primera pantalla')
await shot('m-pasaporte')
await pg.setViewportSize({ width: 320, height: 700 })
for (const r of ['analizar', 'pasaporte', 'servicios']) {
  await go(r)
  const w = await pg.evaluate(() => document.documentElement.scrollWidth)
  ok(w <= 321, `móvil 320 sin scroll horizontal en ${r} (${w}px)`)
}
await pg.setViewportSize({ width: 1360, height: 900 })
// keyboard
const p2 = await ctx.newPage(); await p2.goto(URL); await p2.waitForSelector('#q', { timeout: 20000 }); await p2.waitForTimeout(100); await p2.keyboard.press('Tab')
ok((await p2.evaluate(() => document.activeElement?.textContent)) === 'Saltar al contenido', 'teclado: enlace de salto primero')
await p2.close()
// reset
await go('analizar')
await pg.click('text=Reiniciar el prototipo'); await pg.click('text=Sí, borrar'); await pg.waitForTimeout(200)
await go('pasaporte')
ok(await pg.getByText('Aún no hay un local').isVisible(), 'reinicio vacía el proyecto')

// ---------- 10 · «Todavía no tengo local» (sin dirección) ----------
await go('idea')
await pg.click('.pick-opt:has-text("Restaurante")'); await pg.fill('#zone', 'Gràcia'); await pg.click('button:has-text("Ver qué buscar")'); await pg.waitForTimeout(250)
const idea = await pg.locator('#idea-out').innerText()
ok(/Aún no comparamos zonas ni recomendamos dónde abrir/.test(idea) && /Gràcia/.test(idea), 'idea: sin dirección, sin recomendar zonas, anota la zona')
ok(/Plan de usos/.test(idea) && /Humos/.test(idea), 'idea: qué buscar según el concepto')
ok(await warmCount() === 1 && /Solicitar ayuda para encontrar local/.test(await pg.locator('main .btn.warm').innerText()), 'idea: un solo paso principal (Find bajo petición)')
await shot('09-idea')
await go('proyecto')
ok(/Sin local todavía/.test(await pg.locator('main').innerText()), 'Mis proyectos funciona sin dirección')
// «Aún no lo sé» at an address
await go('analizar')
await pg.fill('#addr', 'Consell de Cent 621'); await pg.click('.pick-opt:has-text("Aún no lo sé")'); await pg.click('button:has-text("Ver análisis gratis")'); await pg.waitForTimeout(300)
ok(/necesitamos saber qué quieres abrir/.test(await pg.locator('.answer').innerText()) && await warmCount() === 1, '«Aún no lo sé»: respuesta a nivel de dirección y un paso principal')
ok(/2016, 2019 y 2022/.test(await pg.locator('.insight').innerText()), '«Aún no lo sé»: el hallazgo del censo se muestra igual')

// ---------- 11 · Cualquier dirección de Barcelona ----------
const p3 = await ctx.newPage(); watch(p3)
await p3.goto(URL + '#analizar'); await p3.waitForSelector('#addr', { timeout: 20000 })
await p3.fill('#addr', 'Carrer de Blai, 47, 08004 Barcelona'); await p3.click('.pick-opt:has-text("Café y brunch")'); await p3.click('button:has-text("Ver análisis gratis")'); await p3.waitForTimeout(400)
ok(await p3.getByRole('heading', { level: 1, name: 'Blai 47' }).isVisible(), 'dirección cualquiera resuelta con el censo')
ok(/Datos insuficientes/.test(await p3.locator('.risks').innerText()) && /aún no tenemos Catastro ni informe urbanístico/.test(await p3.locator('.answer').innerText()), 'dirección nueva: datos insuficientes y aviso de cobertura')
await p3.click('button:has-text("¿Sabes cuál es?")'); await p3.waitForTimeout(100)
ok(await p3.locator('.unit-pick .pick-opt:has-text("LOC 10")').first().isVisible(), 'puertas del censo como unidades, opcionales')
await p3.locator('.unit-pick .pick-opt', { hasText: 'LOC 10' }).first().click(); await p3.waitForTimeout(150)
await p3.goto(URL + '#pasaporte-historia'); await p3.waitForTimeout(400)
ok(/BODEGUETA/i.test(await p3.locator('#g-sentido').innerText()), 'historia real de la dirección (censo)')
ok((await p3.locator('#g-sentido svg circle').count()) > 20 || Number(await p3.locator('#g-sentido .cm-canvas').getAttribute('data-extra').catch(() => 0)) > 20, 'mapa con locales reales alrededor') // V4.3: mapa real (MapLibre) o, sin WebGL, el esquema
ok(!/NaN|Infinity|undefined/.test(await p3.locator('body').innerText()), 'sin NaN/Infinity/undefined en dirección nueva')
await p3.reload(); await p3.waitForSelector('.p-head', { timeout: 20000 })
ok((await p3.locator('h1').first().innerText()).includes('Blai 47'), 'dirección nueva persiste tras recargar')
await p3.screenshot({ path: './tests/shots/10-blai.png' })
await p3.close()

// =====================================================================
// PART E · V4.3 (Urban Intelligence: real map, official boundaries, counts = engine, photos, fallbacks)
// =====================================================================
part = '[V4.3] '
try {
  const { readFileSync } = await import('node:fs')
  const AGG = JSON.parse(readFileSync('./src/data/barrios.json', 'utf8')).barrios
  const LG = { rest: ['rest', 'bar', 'ocio', 'agg16'], cafe: ['cafe', 'pan'], com: ['alim', 'moda', 'otro'], vac: ['vacio'] }
  const agg = (slug, y, l) => { const a = AGG.find(b => b.slug === slug).years[y]; return l === 'total' ? a.total : l === 'sin' ? (a.groups.sin ?? 0) : LG[l].reduce((s, g) => s + (a.groups[g] ?? 0), 0) }
  const city = (y, l) => AGG.reduce((s, b) => s + agg(b.slug, y, l), 0)
  const gl = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  const ctx = await gl.newContext({ viewport: { width: 1440, height: 900 } })
  const pg = await ctx.newPage(); watch(pg)
  const remote = []
  pg.on('request', r => { const u = r.url(); if (!/^(data:|blob:|file:|about:)/.test(u) && !/fonts\.(googleapis|gstatic)\.com/.test(u)) remote.push(u) })
  const ready = async () => { await pg.waitForSelector('.cm-canvas[data-ready="1"]', { timeout: 40000 }); await pg.waitForFunction(() => Number(document.querySelector('.cm-canvas')?.dataset.fabric ?? 0) > 0, null, { timeout: 40000 }) }
  const attr = (k) => pg.locator('.cm-canvas').first().getAttribute('data-' + k).then(Number)
  const hitAt = (lon, lat) => pg.evaluate(([lon, lat]) => { const m = document.querySelector('.cm-canvas').__map; m.jumpTo({ center: [lon, lat], zoom: 15 }); const p = m.project([lon, lat]); return m.queryRenderedFeatures(p, { layers: ['b-fill'] })[0]?.properties?.slug ?? null }, [lon, lat])

  // E1 · entry from the home, the map opens with real data and credits
  await pg.goto(URL); await pg.waitForSelector('h1')
  await pg.click('.map-entry a'); await ready()
  ok(pg.url().endsWith('#explorar-mapa') && await pg.locator('.view-toggle a.on').innerText() === 'Mapa', '«Explorar en el mapa» abre Explorar > Barrios en modo mapa')
  ok(await pg.locator('.cm-canvas canvas').count() === 1, 'mapa WebGL real (MapLibre), no un SVG')
  const attrib = await pg.locator('.maplibregl-ctrl-attrib').innerText()
  ok(/CartoBCN/.test(attrib) && /Open Data BCN/.test(attrib) && /CC BY 4\.0/.test(attrib), 'atribución visible: límites CartoBCN y censo Open Data BCN (CC BY 4.0)')
  ok(/Cada punto gris: un local en planta baja del censo 2024/.test(await pg.locator('.cm-legend').innerText()), 'leyenda con año')
  ok(/Sin datos de peatones, tráfico ni alquileres/.test(await pg.locator('.mx-src').innerText()), 'el mapa dice lo que no muestra')

  // E2 · counts come from the data and match the published aggregates (not from clusters)
  ok(await attr('fabric') === city(2024, 'total'), `2024: ${await attr('fabric')} puntos del censo = suma de los 73 barrios (${city(2024, 'total')})`)
  ok(await attr('points') === city(2024, 'rest'), `capa restauración 2024: ${await attr('points')} = agregados (${city(2024, 'rest')})`)
  await pg.click('.mx-ctl .seg button:has-text("2019")'); await pg.waitForTimeout(800)
  ok(await attr('fabric') === city(2019, 'total') && await attr('points') === city(2019, 'rest'), `2019: puntos y capa = agregados (${city(2019, 'total')}, ${city(2019, 'rest')})`)
  await pg.click('.chip-r:has-text("Locales vacíos")'); await pg.waitForTimeout(800)
  ok(await attr('points') === city(2019, 'vac'), `vacíos 2019 = agregados (${city(2019, 'vac')})`)
  await pg.click('.mx-ctl .seg button:has-text("2024")'); await pg.click('.chip-r:has-text("Restauración y bares")'); await pg.waitForTimeout(800)

  // E3 · official boundaries in the right place (real coordinates)
  ok(await hitAt(2.18605, 41.40648) === 'clot', 'Consell de Cent 621 cae dentro del polígono de el Clot')
  ok(await hitAt(2.1617, 41.4036) === 'vila-de-gracia', 'Plaça de la Virreina cae dentro de la Vila de Gràcia')
  ok(await hitAt(2.1744, 41.4036) === 'sagrada-familia', 'la Sagrada Família cae dentro de su barrio')
  ok(await hitAt(2.1700, 41.3809) === 'raval' || await hitAt(2.1700, 41.3809) === 'barri-gotic', 'la Rambla separa el Raval y el Gòtic')
  ok(await pg.evaluate(() => document.querySelector('.cm-canvas').__map.querySourceFeatures('barrios').map(f => f.properties.slug).filter((v, i, a) => a.indexOf(v) === i).length) === 73, '73 polígonos de barrio cargados')

  // E4 · list ↔ map: same selection, panel counts = aggregates
  await pg.click('.mx-list button:has-text("la Vila de Gràcia")'); await pg.waitForTimeout(900)
  const panel = await pg.locator('.mx-card[data-sel="vila-de-gracia"]').evaluate(x => Object.fromEntries([...x.querySelectorAll('dd[data-layer]')].map(d => [d.dataset.layer, Number(d.textContent.replace(/\./g, ''))])))
  ok(['rest', 'cafe', 'com', 'vac', 'sin', 'total'].every(l => panel[l] === agg('vila-de-gracia', 2024, l)), 'Vila de Gràcia 2024: las seis cifras del panel = barrios.json ' + JSON.stringify(panel))
  ok(await pg.locator('.mx-list li.on').innerText().then(t => /la Vila de Gràcia/.test(t)), 'la lista marca el barrio seleccionado')
  await pg.selectOption('#md', 'Gràcia'); await pg.waitForTimeout(300)
  ok(await pg.locator('.mx-list li').count() === AGG.filter(b => b.district === 'Gràcia').length, 'filtro de distrito: la lista se reduce (5 barrios de Gràcia)')
  await pg.click('.mapx button:has-text("Quitar filtros")'); await pg.waitForTimeout(200)

  // E5 · a point opens a compact sheet that leads to the passport
  await pg.locator('.citymap').scrollIntoViewIfNeeded(); await pg.evaluate(() => { const m = document.querySelector('.cm-canvas').__map; m.jumpTo({ center: [2.1595, 41.4027], zoom: 17.2 }) }); await pg.waitForTimeout(1500)
  const pxy = await pg.evaluate(() => { const m = document.querySelector('.cm-canvas').__map; const c = m.project(m.getCenter()); const fs = m.queryRenderedFeatures({ layers: ['pt'] }).map(f => ({ f, p: m.project(f.geometry.coordinates) })).sort((a, b) => Math.hypot(a.p.x - c.x, a.p.y - c.y) - Math.hypot(b.p.x - c.x, b.p.y - c.y)); if (!fs.length) return null; const r = m.getCanvas().getBoundingClientRect(); return [r.left + fs[0].p.x, r.top + fs[0].p.y] })
  if (pxy) { await pg.mouse.click(pxy[0], pxy[1]); await pg.waitForTimeout(400) }
  const sheet = await pg.locator('.mx-card[aria-label="Ficha del punto"]').innerText().catch(() => '')
  ok(/Censo 2024/.test(sheet) && /no es un negocio activo verificado/.test(sheet), 'ficha del punto: año del censo y «no es un negocio activo verificado»')
  await pg.click('.mx-card button:has-text("Analizar dirección")').catch(() => {}); await pg.waitForTimeout(900)
  ok(/#pasaporte/.test(pg.url()) && (await pg.locator('h1').first().innerText()).length > 3, '«Analizar dirección» abre el análisis del local: ' + (await pg.locator('h1').first().innerText().catch(() => '')))
  await pg.goBack(); await ready(); await pg.waitForTimeout(400)
  ok(await pg.locator('.mx-card[data-sel="vila-de-gracia"]').count() === 1 && await pg.locator('.chip-r.on').innerText().then(t => /Restauración/.test(t)), 'al volver: barrio seleccionado y capa conservados')

  // E6 · address search on the map
  await pg.fill('#mx-a', 'Carrer de Blai 47'); await pg.click('.mx-addr button:has-text("Ir")'); await pg.waitForTimeout(600)
  ok(/Blai 47/.test(await pg.locator('.mx-card[aria-label="Dirección"]').innerText().catch(() => '')), 'ir a una dirección: marcador y ficha con «Analizar dirección»')
  await pg.fill('#mx-a', 'Carrer de la Mostra 14'); await pg.click('.mx-addr button:has-text("Ir")'); await pg.waitForTimeout(300)
  ok(/ficticia/.test(await pg.locator('.mx-addr').innerText()), 'la dirección ficticia no se coloca en el mapa real')

  // E7 · barrio profile: map section, photo with credit
  await pg.goto(URL + '#barrio-clot'); await ready(); await pg.waitForTimeout(500)
  const bm = await pg.locator('.bmap').innerText()
  ok(/Mapa comercial/.test(bm) && Number((await pg.locator('.bmap dd[data-layer="total"]').innerText()).replace(/\./g, '')) === agg('clot', 2024, 'total'), 'perfil del barrio: «Mapa comercial» con el total del censo = agregados')
  ok(/Movimiento de personas\s*Sin datos/.test(bm), 'perfil del barrio: movimiento «Sin datos», no cero')
  ok(/Mercat del Clot, 2024 · Foto: Enric, CC BY 4\.0/.test(await pg.locator('.bh .ph').innerText()), 'perfil del barrio: foto documental con lugar, año, autor y licencia')
  const order = await pg.evaluate(() => [...document.querySelectorAll('main h2')].map(h => h.textContent))
  ok(order.indexOf('Mapa comercial') < order.indexOf('Composición comercial'), 'orden del perfil: foto e insight, después el mapa, después los detalles')

  // E8 · location passport: conclusion and risks before the map; map counts = engine
  await pg.goto(URL + '#analizar'); await pg.fill('#addr', 'Consell de Cent 621'); await pg.locator('.pick-opt', { hasText: 'Restaurante' }).click(); await pg.click('button:has-text("Ver análisis gratis")'); await pg.waitForTimeout(800)
  await pg.goto(URL + '#pasaporte-mercado'); await pg.waitForTimeout(600)
  await pg.waitForSelector('#g-sentido .cm-canvas[data-ready="1"]', { timeout: 40000 }); await pg.waitForTimeout(600)
  const obs = async () => Number(/(\d+) locales observados/.exec(await pg.locator('#g-sentido figcaption').first().innerText())?.[1])
  ok(await pg.locator('#g-sentido .cm-canvas').getAttribute('data-extra').then(Number) === await obs(), `entorno a 200 m: puntos dibujados = recuento del motor (${await obs()})`)
  await pg.click('#g-sentido .seg button:has-text("100 m")'); await pg.waitForTimeout(700)
  ok(await pg.locator('#g-sentido .cm-canvas').getAttribute('data-extra').then(Number) === await obs(), `radio 100 m: el mapa y el recuento cambian juntos (${await obs()})`)
  ok(/en línea recta, no a pie/.test(await pg.locator('#g-sentido .cm-legend').innerText()), 'radio geométrico rotulado: no es distancia a pie')
  const pos = await pg.evaluate(() => ({ dec: document.querySelector('.decision')?.getBoundingClientRect().top ?? 1e9, map: document.querySelector('#g-sentido .citymap')?.getBoundingClientRect().top ?? -1 }))
  ok(pos.dec < pos.map, 'la conclusión y los riesgos van antes del mapa')
  ok(/Falta el número de pasos/.test(await pg.locator('.conv').innerText()), 'conversión: sin conteo no se calcula')
  await pg.fill('#cv-p', '2000'); await pg.waitForTimeout(150)
  ok(/\d+(,\d)? % · \d+ clientes al día para el equilibrio ÷ 2\.000 personas/.test(await pg.locator('.conv').innerText()), 'conversión necesaria = clientes de equilibrio ÷ personas contadas')

  // E9 · fictional address keeps the schematic map, never the real one
  await pg.goto(URL + '#analizar'); await pg.fill('#addr', 'Carrer de la Mostra 14'); await pg.locator('.pick-opt', { hasText: 'Restaurante' }).click(); await pg.click('button:has-text("Ver análisis gratis")'); await pg.waitForTimeout(600)
  await pg.goto(URL + '#pasaporte-mercado'); await pg.waitForTimeout(600)
  ok(await pg.locator('#g-sentido .cm-canvas').count() === 0 && await pg.locator('#g-sentido svg circle').count() > 20, 'local ficticio: esquema rotulado, nunca sobre el mapa real')

  // E10 · credits and tools
  await pg.goto(URL + '#datos'); await pg.waitForTimeout(400)
  ok(await pg.locator('tr[data-credit]').count() === 10 && await pg.locator('tr[data-credit] a[href*="creativecommons.org"], tr[data-credit] a[href*="unsplash.com/license"]').count() === 10, 'créditos: 10 imágenes con autor, fuente y licencia enlazados')
  ok(/Las 11 herramientas/.test(await pg.locator('main').innerText()) && /calculate_required_conversion/.test(await pg.locator('main').innerText()), 'herramientas geográficas documentadas')
  ok(remote.length === 0, 'sin peticiones a servidores externos (aparte de las fuentes): ' + remote.slice(0, 3).join(' '))

  // E11 · mobile 390 and 320: dedicated map, panel below, no horizontal scroll
  for (const w of [390, 320]) {
    await pg.setViewportSize({ width: w, height: 844 }); await pg.goto(URL + '#explorar-mapa'); await ready(); await pg.waitForTimeout(400)
    const h = await pg.locator('.citymap').boundingBox()
    ok((await width(pg)) <= w + 1 && h.height >= 300 && await pg.locator('.mx-list li').count() === 73, `${w} px: mapa de ${Math.round(h.height)} px, lista debajo y sin scroll horizontal`)
  }
  await pg.setViewportSize({ width: 1440, height: 900 })

  // E12 · keyboard
  await pg.goto(URL + '#explorar-mapa'); await ready()
  ok(await pg.locator('.cm-canvas canvas').getAttribute('tabindex') === '0' && (await pg.locator('.cm-canvas').getAttribute('aria-label')).length > 20, 'mapa enfocable con el teclado y con descripción')
  await pg.focus('.mx-list li:first-child button'); await pg.keyboard.press('Enter'); await pg.waitForTimeout(500)
  ok(await pg.locator('.mx-list li.on').count() === 1, 'la lista funciona con el teclado (Enter selecciona)')
  await pg.screenshot({ path: './tests/shots/v43-mapa.png' })
  await ctx.close()

  // E13 · without WebGL: an honest message and the same data as a list
  const c2 = await gl.newContext({ viewport: { width: 1280, height: 900 } }); const p2 = await c2.newPage(); watch(p2)
  await p2.addInitScript(() => { window.__CLAU_NO_WEBGL = true })
  await p2.goto(URL + '#explorar-mapa'); await p2.waitForTimeout(900)
  ok(/no puede mostrar el mapa \(WebGL\)/.test(await p2.locator('main').innerText()) && await p2.locator('.mx-list li').count() === 73, 'sin WebGL: aviso y lista de los 73 barrios')
  await p2.goto(URL + '#barrio-clot'); await p2.waitForTimeout(600)
  ok(/no puede mostrar el mapa/.test(await p2.locator('.bmap').innerText()) && /\d/.test(await p2.locator('.bmap dd[data-layer="total"]').innerText()), 'sin WebGL: el perfil mantiene el resumen del censo')
  await c2.close(); await gl.close()
} catch (e) { ok(false, 'excepción en la parte E: ' + e.message) }

ok(errors.length === 0, 'sin errores de consola: ' + errors.slice(0, 3).join(' | '))
console.log(out.join('\n'))
console.log(out.filter(x => x.startsWith('FAIL')).length + ' fallos de ' + out.length)
await b.close()
