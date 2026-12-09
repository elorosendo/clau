# Clau · protótipo V3.3 — Simplificação, não expansão

Protótipo web navegável, em espanhol. Une a estrutura editorial da V1, a organização modular da V2 e o motor de dados e regras da demo de inteligência. A V3.3 mantém o motor e os dados e simplifica o acesso: endereço + conceito → resposta preliminar → um achado → riscos críticos → um próximo passo.

## Como abrir

- **Sem instalar nada:** abra `clau-prototipo-v3.html` num navegador (Chrome, Safari, Firefox, Edge). É um arquivo único (≈3,9 MB, porque leva o censo de Barcelona inteiro dentro); só as fontes vêm do Google Fonts (sem internet, cai na fonte do sistema).
- **Código-fonte:** `npm install`, depois `npm run dev` (desenvolvimento) ou `npm run build` (gera `dist/index.html`). React 19 + TypeScript + Vite, build num único arquivo com `vite-plugin-singlefile`.
- **Testes ponta a ponta:** `npm i playwright-core` e `node tests/e2e.mjs` na pasta do projeto (usa o Chrome instalado; defina `CHROME=/caminho/do/chrome` se for outro). Capturas vão para `tests/shots/`.

O estado do projeto fica no `localStorage` do navegador (chave `clau-v3-project`). Nenhum documento pessoal é guardado. Para começar de novo: rodapé → «Reiniciar el prototipo».

Capturas da V3.3 (desktop 1440 × 900 e celular 390 × 844) em `capturas-v3.3/`. O que foi removido, movido e simplificado está em `CHANGELOG.md`.

## Novidades da V3.3 (08/12/2026)

- **Uma pergunta na Home**: «¿Puedes abrir tu negocio en este local?». Endereço + conceito (com «Aún no lo sé») e um botão, «Ver análisis gratis». Secundário: «Todavía no tengo local».
- **Sem questionário antes do resultado.** O local concreto, o orçamento e as perguntas técnicas aparecem depois, dentro do passaporte, quando melhoram a análise.
- **Passaporte em ordem fixa**: resposta preliminar (com alcance e fontes), um achado do censo, até 3 riscos críticos, um próximo passo. As 6 abas viraram 3 grupos: «¿Puedo abrir aquí?», «¿Tiene sentido aquí?», «¿Cuánto necesito?».
- **`#comprobar`**: todas as comprovações, com como fazer, quem pode resolver e por que importa; marcáveis e refletidas em Mis proyectos.
- **`#idea`**: o que procurar por conceito, sem endereço e sem recomendar zonas.
- **Navegação**: logo, Servicios e Mis proyectos. Datos y API, Área profesional, Monitor e serviços em preparação no rodapé. Assistente dentro do passaporte, com perguntas sugeridas.
- **Catálogo de lançamento**: Explore, Location Report (361,79 € IVA incl., preço piloto) e Expert Review; Find e Acquire sob pedido; o resto «en preparación». Relatório de exemplo em `#servicios-ejemplo`.
- **Visual**: Inter, mais fundo neutro, um botão laranja por tela.

## Novidades da V3.2 (08/12/2026)

- **Proposta de valor** do PDF de consultoria: «De la idea a la apertura». Home com três entradas (ideia, local, negócio), módulos Find / Acquire / Build / Operate / Brand / 360 e fecho «Discover. Create. Grow.».
- **Primeiro insight grátis**: ao digitar um endereço na Home aparece, sem clicar, o histórico do local, o entorno a 200 m e o que ainda não sabemos.
- **Planes y servicios** (`#planes`, `#planes-<id>`): Clau Intelligence (Explore, Plus, Project Pass), packs (License & Fit, Location Report, Compare, Expert Review, Market Discovery), consultoria (Find, Acquire, Build, Operate, Brand, 360, Growth), Pro (Technical, Agency, Expansion, API), rede de especialistas e tabela de preços. Catálogo em `src/data/offer.ts`.
- **Checkout simulado** com o que inclui, o que não inclui, prazo, responsável, IVA, extras nunca pré-selecionados e consentimento. Packs «contratam»; consultoria e Pro «pedem proposta».
- **Recomendação pelo que falta** (`src/engine/recommend.ts`): no passaporte, em Planes, no assistente («¿qué me recomiendas?») e no JSON (`recommended_services`). Os alertas críticos continuam grátis.
- **Mi proyecto** ganhou a jornada Find → Brand com o estado de cada etapa e um equipe de exemplo.
- Preços, nomes e limites são as hipóteses do Documento Vivo (Partes XIII–XV), antes de IVA.

## Novidades da V3.1 (08/12/2026)

- **Qualquer endereço de Barcelona.** O «Cens de locals en planta baixa» de 2016, 2019, 2022 e 2024 da cidade inteira (161.272 unidades, 3.467 ruas) vai dentro da página, comprimido. Ele serve como geocodificador (rua + número → portas do censo), histórico do endereço e mapa de mercado com dados reais a até 200 m.
- **O que cada endereço novo tem e não tem.** Tem: portas do censo, atividade por ano, nome dos estabelecimentos de restauração, referência catastral segundo o censo, bairro e distrito, concorrência e rotação reais. Não tem: superfícies e uso do Catastro, informe urbanístico e planos de usos, licenças. Por isso a dimensão regulatória fica em «Datos insuficientes» e a tela avisa.
- **Consell de Cent 621** continua com Catastro e informe urbanístico (curado). **Carrer de la Mostra 14** continua fictício.
- **Correção importante.** O censo 2024 *não* é parcial: a API do Open Data BCN devolvia no máximo 44.000 linhas, mas o CSV completo tem 68.024 (o Clot tem 922 locais em 2024 contra 904 em 2022). Em 2024 a porta LOC 20 de Consell de Cent 621 aparece como «Locals buits en lloguer» (vazio para alugar), revisado em 08/04/2024. O mercado agora usa 2024 por padrão.
- **Visual** segue o guia V2 Swiss Modular (Parte XII do Documento Vivo).
- Endereço ambíguo («Catalunya 10») pede para escolher a rua; número sem locais sugere números próximos; em «Comparar» dá para adicionar outro endereço.

## Roteiro sugerido

1. Início → `Consell de Cent 621` → «Cafetería» → «Ver análisis gratis». Ou «Ver un ejemplo».
2. Passaporte: resposta preliminar, «Lo que encontramos» (anos do censo), «Antes de firmar, comprueba», «Tu próximo paso».
3. «¿Sabes cuál es?» para escolher o local concreto (opcional). Trocar o conceito no seletor do cabeçalho: o diagnóstico salvo fica marcado para revisão.
4. Abrir os grupos: «¿Puedo abrir aquí?» (normas, técnica, perguntas opcionais), «¿Tiene sentido aquí?» (história, mercado por ano e raio, hipóteses), «¿Cuánto necesito?» (simulador: clientes/dia, margem 0 % → «No alcanzable», orçamento).
5. «Ver qué necesito comprobar» → marcar comprovações → Mis proyectos mostra as pendentes.
6. Perguntas sugeridas do passaporte abrem o assistente já respondido; «¿y si fuera cafetería sin cocina?» propõe a mudança e pede confirmação.
7. Servicios → «Ver un informe de ejemplo» → Location Report (preço com IVA, consentimento, pedido simulado). `#servicios-operate` mostra «En preparación».
8. Rodapé → Área profesional (`#pro`): atribuir, iniciar, tentar emitir parecer vazio (bloqueia). Monitor (`#pro-monitor`): publicação simulada exige revisor.
9. «Todavía no tengo local» → Restaurante → zona opcional → «Ver qué buscar».
10. Qualquer endereço: `Carrer de Blai 47`, `Passeig de Gràcia 20`, `Travessera de Gràcia 100`, `La Rambla 50`. Endereço ambíguo: `Catalunya 10`.
11. Mis proyectos → Comparar → `Carrer de la Mostra 14 (ficticio)`; Informe → JSON (mesmo estado da tela).

## Estrutura

```
src/
  data/bcn.b64         censo 2016–2024 da cidade inteira (gzip + base64), gerado por tools/build-bcn.mts
  data/bcn.ts          carga (DecompressionStream), índice por rua e grade espacial, busca de ruas e números
  data/street.ts       normalização de nomes de rua (Carrer de…, c/, Av., G.V., RB/RBLA, TRAVESSERA/TRAV…)
  data/groups.ts       grupos de atividade a partir do NOME da atividade (os códigos mudam entre anos)
  data/dynamic.ts      cria parcelas «bcn:<rua>:<número>» com unidades, evidências e histórico do censo
  data/census.ts       pontos em volta de um local; entorno fictício gerado (seed fixa) para fic01
  data/model.ts        entidades e fixtures curadas: Consell de Cent 621 e o local fictício
  data/offer.ts        catálogo comercial: camadas, planos, packs, consultoria e Pro (hipóteses)
  data/launch.ts       catálogo de lançamento (V3.3), preço final com IVA
  engine/recommend.ts  próximo serviço recomendado pelo que falta no projeto (só catálogo de lançamento)
  engine/answer.ts     camada de decisão (V3.3): resposta preliminar, riscos a mostrar, comprovações, guia sem endereço
  engine/tools.ts      as seis funções + dossier() que as compõe + flash_insight() (achado por ano) (fonte única para UI, assistente e exportação)
  engine/finance.ts    simulador determinista e validação
  engine/project.ts    contexto do projeto (tipos)
  engine/export.ts     JSON e relatório em texto
  store.tsx            estado, versões, diagnósticos guardados, persistência
  components/, screens/
tools/build-bcn.mts    gera src/data/bcn.b64 a partir dos 4 CSV do Open Data BCN
tests/e2e.mjs          122 verificações automatizadas
SCHEMA.md              entidades, contratos e fixtures
CHANGELOG.md           mudanças e o que é implementado, simulado e não testado
```

Para atualizar o censo: baixe os quatro CSV do conjunto «Cens de locals en planta baixa» (Open Data BCN) numa pasta e rode `node --experimental-strip-types tools/build-bcn.mts <pasta> src/data/bcn.b64`, depois `npm run build`.

## Testes (08/12/2026, Chrome headless, build final V3.3)

Resultado: **122 de 122 verificações passaram.**

- ✅ inicio: titular «¿Puedes abrir tu negocio en este local?»
- ✅ inicio: cuatro opciones de concepto, incluida «Aún no lo sé»
- ✅ inicio: un solo botón principal, «Ver análisis gratis»
- ✅ inicio: camino secundario «Todavía no tengo local»
- ✅ navegación global: solo Servicios y Mis proyectos (Servicios, Mis proyectos)
- ✅ asistente sin botón global
- ✅ pie: datos y API, área profesional y monitor
- ✅ inicio sin catálogo de planes
- ✅ enlace: no soportado, pide la dirección
- ✅ calle inexistente: fuera de cobertura
- ✅ calle ambigua: opciones para elegir
- ✅ número sin locales: números cercanos
- ✅ dirección vacía: error
- ✅ con errores no sale del inicio
- ✅ otro número de Consell de Cent: no reutiliza datos del 621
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
- ✅ página de comprobaciones
- ✅ cada comprobación dice cómo y quién (10)
- ✅ comprobación marcable
- ✅ comprobaciones: como mucho un botón principal
- ✅ tres escenarios en el mismo local
- ✅ comparar: local ficticio rotulado, bloqueo para restaurante
- ✅ sin NaN/Infinity/undefined en comparar
- ✅ JSON == pantalla: Datos insuficientes / Datos insuficientes / Datos insuficientes / Condicionado
- ✅ JSON con concepto y presupuesto actuales
- ✅ sin nota agregada en el JSON
- ✅ JSON incluye la respuesta preliminar de la pantalla
- ✅ JSON solo recomienda servicios del catálogo de lanzamiento
- ✅ JSON registra comprobaciones marcadas
- ✅ pregunta sugerida abre el asistente ya respondida
- ✅ asistente propone cambio y pide confirmación
- ✅ propuesta no aplicada sin confirmar
- ✅ asistente no ofrece servicios fuera del lanzamiento
- ✅ pregunta fuera de cobertura: declara cobertura
- ✅ modo Claude desactivado en HTML independiente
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
- ✅ parecer vacío bloqueado
- ✅ parecer completo emitido
- ✅ monitor exige revisor
- ✅ B1806 sigue en datos insuficientes tras publicación simulada
- ✅ Mis proyectos: lo más importante ahora
- ✅ Mis proyectos: locales guardados y comprobaciones pendientes
- ✅ sin jornada Find→Brand ni equipo de ejemplo
- ✅ «En curso» aparece solo con revisión o solicitud
- ✅ Mis proyectos: un solo botón principal
- ✅ estado persiste tras recargar
- ✅ sin NaN/Infinity/undefined en datos
- ✅ móvil 390 sin scroll horizontal en inicio (390px)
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
- ✅ móvil 320 sin scroll horizontal en inicio (320px)
- ✅ móvil 320 sin scroll horizontal en pasaporte (320px)
- ✅ móvil 320 sin scroll horizontal en servicios (320px)
- ✅ teclado: enlace de salto primero
- ✅ reinicio vacía el proyecto
- ✅ idea: sin dirección, sin recomendar zonas, anota la zona
- ✅ idea: qué buscar según el concepto
- ✅ idea: un solo paso principal (Find bajo petición)
- ✅ Mis proyectos funciona sin dirección
- ✅ «Aún no lo sé»: respuesta a nivel de dirección y un paso principal
- ✅ «Aún no lo sé»: el hallazgo del censo se muestra igual
- ✅ dirección cualquiera resuelta con el censo
- ✅ dirección nueva: datos insuficientes y aviso de cobertura
- ✅ puertas del censo como unidades, opcionales
- ✅ historia real de la dirección (censo)
- ✅ mapa con locales reales alrededor
- ✅ sin NaN/Infinity/undefined en dirección nueva
- ✅ dirección nueva persiste tras recargar
- ✅ sin errores de consola:

**Não testado:** leitores de tela reais (só navegação por teclado básica), Safari/Firefox, o modo «Con Claude» do assistente (só funciona dentro do Artifact e depende de permissão; no HTML independente fica desativado e foi testado assim), impressão, desempenho em celulares antigos (a página descomprime cerca de 18 MB de JSON ao abrir). A busca de ruas foi testada com uma amostra de endereços, não com todas as 3.467 ruas.
