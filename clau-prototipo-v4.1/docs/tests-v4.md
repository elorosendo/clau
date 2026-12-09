## Testes (08/12/2026, Chrome headless, build final V4)

Resultado: **209 de 209 verificações passaram** (`tests/e2e.mjs`: parte A = V4, parte B = regressão da V3.3 a partir de `#analizar`, cada uma num contexto de navegador limpo). A última verificação (sem erros de console) cobre as duas partes.

### Matriz

| Área | Verificações | Passaram |
|---|---|---|
| V4 · Início, navegação e kit | 13 | 13 |
| V4 · Perfil de bairro | 11 | 11 |
| V4 · Busca universal (conceito, zona, distrito, sugestões) | 8 | 8 |
| V4 · Passaporte: alternativas e franquias | 8 | 8 |
| V4 · Pegar enlace (fallback manual, validação, JSON) | 16 | 16 |
| V4 · Franquias fictícias e cruzamento | 6 | 6 |
| V4 · Mis proyectos, apelidos, voltar | 8 | 8 |
| V4 · Celular (menu, 390 e 320 px) | 19 | 19 |
| V3.3 · Analizar (endereço + conceito, erros) | 13 | 13 |
| V3.3 · Passaporte | 32 | 32 |
| V3.3 · Comprovações | 4 | 4 |
| V3.3 · Cenários, comparação, exportação | 9 | 9 |
| V3.3 · Assistente | 6 | 6 |
| V3.3 · Serviços de lançamento | 14 | 14 |
| V3.3 · Revisão técnica e área profissional | 4 | 4 |
| V3.3 · Mis proyectos e persistência | 7 | 7 |
| V3.3 · Celular, teclado, reinício | 17 | 17 |
| V3.3 · «Todavía no tengo local» | 6 | 6 |
| V3.3 · Qualquer endereço de Barcelona | 8 | 8 |

Não coberto por testes automáticos: leitores de tela reais, Safari e Firefox, conteúdo real de anúncios.

### Lista completa

**V4 · Início, navegação e kit**

- ✅ inicio: titular V4 (944 ms hasta el primer titular)
- ✅ inicio: subtítulo del brief
- ✅ búsqueda universal: placeholder del brief
- ✅ inicio: un solo botón principal, «Buscar»
- ✅ ejemplos: Gràcia, Consell de Cent 621, Pegar enlace
- ✅ navegación: Explorar, Analizar, Servicios, Mis proyectos (Explorar, Analizar, Servicios, Mis proyectos)
- ✅ inicio: «Explora Barcelona» con 4 barrios
- ✅ inicio: secciones del brief en orden
- ✅ inicio: «Así funciona» y Diagnóstico / Validación / Ejecución
- ✅ barrios destacados sin ranking ni demanda
- ✅ cifras de barrio con año y fuente
- ✅ ilustraciones del kit decorativas con alt vacío (4)
- ✅ Mostra 14 rotulado como ficticio en el inicio

**V4 · Perfil de bairro**

- ✅ buscar «Gràcia» abre el perfil del barrio
- ✅ barrio: nombre oficial y alias
- ✅ barrio: síntesis con año y fuente
- ✅ barrio: sin demanda, probabilidad ni ranking
- ✅ barrio: cobertura del censo declarada
- ✅ 2016: vacíos sin dato, no cero
- ✅ 2016: aviso de taxonomía
- ✅ barrio: un solo botón principal
- ✅ guardar barrio (aria-pressed)
- ✅ sin NaN/undefined en barrio
- ✅ barrio inexistente: estado vacío

**V4 · Busca universal (conceito, zona, distrito, sugestões)**

- ✅ «Quiero abrir una cafetería en el Clot» abre el Clot
- ✅ concepto detectado y marcado en el barrio
- ✅ el Clot: norma B1806 citada como dato de una parcela, no del barrio entero
- ✅ concepto no soportado: conserva su nombre
- ✅ concepto no soportado: no cambia de pantalla ni aplica otro concepto
- ✅ distrito: elige entre sus barrios
- ✅ sugerencias agrupadas por tipo mientras escribes
- ✅ búsqueda vacía: mensaje en el sitio

**V4 · Passaporte: alternativas e franquias**

- ✅ dirección: pasaporte directo
- ✅ pasaporte: migas Explorar › barrio › local
- ✅ pasaporte: riesgos, después alternativas, después franquicias
- ✅ «Qué podría ser este local»: los otros dos conceptos
- ✅ franquicias: máximo 3 y rotuladas como ficticias
- ✅ franquicias: sin porcentajes ni promesas
- ✅ riesgos críticos siguen visibles
- ✅ alternativa: cambia el concepto del análisis

**V4 · Pegar enlace (fallback manual, validação, JSON)**

- ✅ enlace en la búsqueda: pasa a «Pegar enlace»
- ✅ fallback manual con el texto del brief
- ✅ portal reconocido, sin leer el contenido
- ✅ datos del anuncio: pasaporte
- ✅ pasaporte: anuncio de origen con datos declarados
- ✅ pasaporte: aviso de que el anuncio no se leyó
- ✅ enlace original en pestaña nueva, sin referrer
- ✅ franquicias usan la superficie declarada como dato condicionado
- ✅ JSON: schema 4 con listing_reference no leído
- ✅ JSON: franchise_matches marcados como ficticios
- ✅ enlace rechazado: protocolo
- ✅ enlace rechazado: credenciales
- ✅ enlace rechazado: red privada
- ✅ enlace rechazado: localhost
- ✅ sin enlace: datos manuales
- ✅ solo un barrio: va al barrio y pide confirmar la dirección

**V4 · Franquias fictícias e cruzamento**

- ✅ tres franquicias ficticias rotuladas
- ✅ un anuncio de otro barrio no se pega a otro local
- ✅ ficha: «Franquicia ficticia»
- ✅ Ejemplo C en Mostra 14: incompatibilidad identificada
- ✅ cinco criterios, territorio siempre sin confirmar
- ✅ inversión: qué incluye y qué no

**V4 · Mis proyectos, apelidos, voltar**

- ✅ alias #mis-proyectos
- ✅ Mis proyectos: barrio guardado
- ✅ Mis proyectos: franquicia guardada
- ✅ alias #metodologia → datos
- ✅ alias #explorar: los 73 barrios del censo
- ✅ filtro por nombre (clot → 3 barrios)
- ✅ atrás del navegador vuelve al barrio
- ✅ Analizar: un enlace va a «Pegar enlace»

**V4 · Celular (menu, 390 e 320 px)**

- ✅ móvil: logo, Mis proyectos y menú
- ✅ móvil: menú abre con aria-expanded
- ✅ móvil: el menú se cierra al navegar
- ✅ móvil 390 sin scroll horizontal en inicio (390px)
- ✅ móvil 390 sin scroll horizontal en explorar-barrios (390px)
- ✅ móvil 390 sin scroll horizontal en explorar-locales (390px)
- ✅ móvil 390 sin scroll horizontal en explorar-franquicias (390px)
- ✅ móvil 390 sin scroll horizontal en barrio-vila-de-gracia (390px)
- ✅ móvil 390 sin scroll horizontal en barrio-clot (390px)
- ✅ móvil 390 sin scroll horizontal en importar (390px)
- ✅ móvil 390 sin scroll horizontal en franquicia-ejemplo-c (390px)
- ✅ móvil 390 sin scroll horizontal en pasaporte (390px)
- ✅ móvil 390 sin scroll horizontal en proyecto (390px)
- ✅ móvil 390 sin scroll horizontal en analizar (390px)
- ✅ móvil 320 sin scroll horizontal en inicio (320px)
- ✅ móvil 320 sin scroll horizontal en barrio-vila-de-gracia (320px)
- ✅ móvil 320 sin scroll horizontal en importar (320px)
- ✅ móvil 320 sin scroll horizontal en franquicia-ejemplo-c (320px)
- ✅ móvil 320 sin scroll horizontal en pasaporte (320px)

**V3.3 · Analizar (endereço + conceito, erros)**

- ✅ analizar: titular «¿Puedes abrir tu negocio en este local?»
- ✅ analizar: cuatro opciones de concepto, incluida «Aún no lo sé»
- ✅ analizar: un solo botón principal, «Ver análisis gratis»
- ✅ analizar: camino secundario «Todavía no tengo local»
- ✅ asistente sin botón global
- ✅ pie: datos y API, área profesional y monitor
- ✅ analizar sin catálogo de planes
- ✅ calle inexistente: fuera de cobertura
- ✅ calle ambigua: opciones para elegir
- ✅ número sin locales: números cercanos
- ✅ dirección vacía: error
- ✅ con errores no sale de Analizar
- ✅ otro número de Consell de Cent: no reutiliza datos del 621

**V3.3 · Passaporte**

- ✅ dirección + concepto: pasaporte directo, sin cuestionario
- ✅ sin NaN/Infinity/undefined en pasaporte
- ✅ respuesta preliminar en lenguaje claro
- ✅ respuesta: alcance y cobertura visibles
- ✅ sin probabilidades ni notas
- ✅ hallazgo: años concretos del censo
- ✅ hallazgo: dirección ≠ local, sin inferir licencia
- ✅ riesgos críticos visibles sin pagar (3)
- ✅ B1806 en «Datos insuficientes»
- ✅ un único próximo paso principal
- ✅ tres grupos en lugar de seis pestañas
- ✅ grupos cerrados por defecto
- ✅ DENS-DEMO fuera de la evaluación
- ✅ cuatro estados independientes en los resúmenes de grupo
- ✅ el local concreto se pregunta después, de forma opcional
- ✅ ruta antigua #pasaporte-licencias abre «¿Puedo abrir aquí?»
- ✅ cambiar concepto marca el análisis anterior para revisión
- ✅ la respuesta se recalcula con el nuevo concepto
- ✅ humos: campana no resuelve licencia
- ✅ ruta antigua #pasaporte-finanzas abre «¿Cuánto necesito?»
- ✅ equilibrio calculado: 45 clientes/día
- ✅ margen 0: equilibrio no alcanzable
- ✅ sin NaN/Infinity/undefined en finanzas margen 0
- ✅ entrada inválida: error
- ✅ presupuesto se pide solo dentro de «¿Cuánto necesito?»
- ✅ sin NaN/Infinity/undefined en finanzas
- ✅ ruta antigua #pasaporte-mercado abre «¿Tiene sentido aquí?»
- ✅ 2024: aviso de fechas de revisión
- ✅ 2016: competidores no comparables
- ✅ mapa y texto coinciden en año y radio
- ✅ mercado: sin afirmar demanda a partir del censo
- ✅ sin NaN/Infinity/undefined en mercado

**V3.3 · Comprovações**

- ✅ página de comprobaciones
- ✅ cada comprobación dice cómo y quién (10)
- ✅ comprobación marcable
- ✅ comprobaciones: como mucho un botón principal

**V3.3 · Cenários, comparação, exportação**

- ✅ tres escenarios en el mismo local
- ✅ comparar: local ficticio rotulado, bloqueo para restaurante
- ✅ sin NaN/Infinity/undefined en comparar
- ✅ JSON == pantalla: Datos insuficientes / Datos insuficientes / Datos insuficientes / Condicionado
- ✅ JSON con concepto y presupuesto actuales
- ✅ sin nota agregada en el JSON
- ✅ JSON incluye la respuesta preliminar de la pantalla
- ✅ JSON solo recomienda servicios del catálogo de lanzamiento
- ✅ JSON registra comprobaciones marcadas

**V3.3 · Assistente**

- ✅ pregunta sugerida abre el asistente ya respondida
- ✅ asistente propone cambio y pide confirmación
- ✅ propuesta no aplicada sin confirmar
- ✅ asistente no ofrece servicios fuera del lanzamiento
- ✅ pregunta fuera de cobertura: declara cobertura
- ✅ modo Claude desactivado en HTML independiente

**V3.3 · Serviços de lançamento**

- ✅ servicios: Explore, Location Report y Expert Review
- ✅ Find y Acquire bajo petición
- ✅ resto de la oferta fuera del catálogo por defecto
- ✅ precio final con IVA: 361,79 €
- ✅ servicios: un solo botón principal
- ✅ informe de ejemplo con marca EJEMPLO y apartados «Lo añade el informe»
- ✅ pedir exige aceptar alcance y simulación
- ✅ desglose del IVA antes de pedir
- ✅ solicitud simulada registrada, sin cobro
- ✅ servicios-operate: «en preparación», sin botón de compra
- ✅ planes-plus: «en preparación», sin botón de compra
- ✅ planes-pass: «en preparación», sin botón de compra
- ✅ Acquire: propuesta, no compra directa
- ✅ pasaporte: oferta discreta después del análisis gratuito

**V3.3 · Revisão técnica e área profissional**

- ✅ parecer vacío bloqueado
- ✅ parecer completo emitido
- ✅ monitor exige revisor
- ✅ B1806 sigue en datos insuficientes tras publicación simulada

**V3.3 · Mis proyectos e persistência**

- ✅ Mis proyectos: lo más importante ahora
- ✅ Mis proyectos: locales guardados y comprobaciones pendientes
- ✅ sin jornada Find→Brand ni equipo de ejemplo
- ✅ «En curso» aparece solo con revisión o solicitud
- ✅ Mis proyectos: un solo botón principal
- ✅ estado persiste tras recargar
- ✅ sin NaN/Infinity/undefined en datos

**V3.3 · Celular, teclado, reinício**

- ✅ móvil 390 sin scroll horizontal en analizar (390px)
- ✅ móvil 390 sin scroll horizontal en pasaporte (390px)
- ✅ móvil 390 sin scroll horizontal en pasaporte-mercado (390px)
- ✅ móvil 390 sin scroll horizontal en pasaporte-finanzas (390px)
- ✅ móvil 390 sin scroll horizontal en comprobar (390px)
- ✅ móvil 390 sin scroll horizontal en servicios (390px)
- ✅ móvil 390 sin scroll horizontal en servicios-ejemplo (390px)
- ✅ móvil 390 sin scroll horizontal en servicios-report (390px)
- ✅ móvil 390 sin scroll horizontal en proyecto (390px)
- ✅ móvil 390 sin scroll horizontal en idea (390px)
- ✅ móvil 390 sin scroll horizontal en comparar (390px)
- ✅ móvil: la respuesta preliminar aparece en la primera pantalla
- ✅ móvil 320 sin scroll horizontal en analizar (320px)
- ✅ móvil 320 sin scroll horizontal en pasaporte (320px)
- ✅ móvil 320 sin scroll horizontal en servicios (320px)
- ✅ teclado: enlace de salto primero
- ✅ reinicio vacía el proyecto

**V3.3 · «Todavía no tengo local»**

- ✅ idea: sin dirección, sin recomendar zonas, anota la zona
- ✅ idea: qué buscar según el concepto
- ✅ idea: un solo paso principal (Find bajo petición)
- ✅ Mis proyectos funciona sin dirección
- ✅ «Aún no lo sé»: respuesta a nivel de dirección y un paso principal
- ✅ «Aún no lo sé»: el hallazgo del censo se muestra igual

**V3.3 · Qualquer endereço de Barcelona**

- ✅ dirección cualquiera resuelta con el censo
- ✅ dirección nueva: datos insuficientes y aviso de cobertura
- ✅ puertas del censo como unidades, opcionales
- ✅ historia real de la dirección (censo)
- ✅ mapa con locales reales alrededor
- ✅ sin NaN/Infinity/undefined en dirección nueva
- ✅ dirección nueva persiste tras recargar
- ✅ sin errores de consola:
