# Clau · protótipo V4.3 — Urban Intelligence

Protótipo web navegável, em espanhol. A V4.3 executa o `Clau_Brief_V4_3_Urban_Intelligence.md` e a `Clau_Fotografia_V4_3.md` sobre a V4.2: **mapa real** de Barcelona (MapLibre GL JS) com os limites oficiais dos 73 bairros e os locais do censo por camada e ano, mapa no perfil do bairro e no análise do local, e **fotografias** reais com crédito. A V4.2 continua intacta na sua pasta e no seu Artifact. Tema sempre claro.

## Como abrir

- **Sem instalar nada:** abra `clau-prototipo-v43.html` num navegador recente. Arquivo único (≈7,9 MB: censo inteiro, limites oficiais, MapLibre e fotos dentro). Funciona offline; só as fontes vêm do Google Fonts. O mapa precisa de WebGL; sem ele, a página avisa e mostra a mesma informação em lista.
- **Código-fonte:** `npm install`, `npm run dev` ou `npm run build` (gera `dist/index.html`). React 19 + TypeScript + Vite + MapLibre GL JS 5.
- **Build hospedável (HTTPS):** `npm run build:hosted` → `dist-hosted/` com arquivos separados e as fotos em 1440 px. Para um mapa base de ruas licenciado: `VITE_MAP_STYLE=<URL do estilo> npm run build:hosted` (chave só de navegador, restrita por domínio; nunca chaves privadas no HTML).
- **Limites oficiais:** `npm run build:geo` regenera `src/data/geo.json` a partir de `tools/vendor/` (ver `tools/build-geo.mts`).
- **Testes ponta a ponta:** `npm i playwright-core`, `cp dist/index.html clau-prototipo-v43.html`, `node tests/e2e.mjs` (Chrome instalado; a parte V4.3 liga o WebGL por software). Capturas: `node tests/capturas-v43.mjs`.

Documentos da V4.3: `docs/V43_DISENO.md` (decisões), `docs/FUENTES_V43.md` (inventário de fontes e termos; o que é real, simulado e não suportado), `docs/tests-v43.md`. Capturas em `capturas-v43/`.

## Novidades da V4.3 (10/12/2026)

- **Explorar > Barrios: Lista / Mapa** (`#explorar-mapa`, também pelo link «Explorar en el mapa» da Home). Limites oficiais de bairros e distritos, locais do censo do ano escolhido desenhando as ruas, uma camada por vez (Restauración y bares, Degustación y panaderías, Comercio y servicios, Locales vacíos) agrupada por zoom, lista sincronizada, ficha do ponto com «Analizar dirección», busca de endereço.
- **Perfil do bairro**: «Mapa comercial» logo depois da foto e da síntese, com capa, ano e resumo; movimento e transporte como «Sin datos».
- **Análise do local**: o entorno em «¿Tiene sentido aquí?» é um mapa real com raio em linha reta; mapa e números mudam juntos com ano e raio. Novo bloco «Movimiento y demanda» sem dados inventados e conversão necessária só com a contagem da pessoa.
- **Fotos**: 4 documentais de bairro (Wikimedia Commons) e 6 ilustrativas (Unsplash), com autor, licença e alterações em Metodología › Créditos.
- **5 ferramentas novas** (`src/engine/geotools.ts`): get_neighborhood_profile, query_commercial_points, get_mobility_observations, compare_catchments, calculate_required_conversion.

## Roteiro sugerido (V4.3)

1. Home → «Explorar en el mapa» → toque a Vila de Gràcia na lista → o mapa vai até ela e o painel mostra os seis números do censo 2024.
2. Troque o ano para 2019 e a camada para «Locales vacíos»: pontos e números mudam juntos. Aproxime e toque um ponto → ficha → «Analizar dirección».
3. Barrio El Clot → «Mapa comercial» → «Explorar mapa».
4. Analizar «Consell de Cent 621» com restaurante → «¿Tiene sentido aquí?»: entorno real a 200 m; mude para 100 m. Em «Movimiento y demanda» escreva 2000 pessoas/dia.
5. Abra com WebGL desligado (ou um navegador antigo): aviso e lista.

## Novidades da V4.2 (versão anterior) (09/12/2026)

- **Home em seis blocos**: hero com busca, «¿Qué tienes en mente?» (4 intenções), «Explora Barcelona.», «Descubre posibilidades.», «Así funciona Clau.» e um bloco laranja «Intelligence meets experience.» com «Ver servicios».
- **Exemplos de busca no autocompletar**: tocar o campo vazio mostra «Prueba con» Sant Antoni, Consell de Cent 621 e «Quiero abrir una cafetería en el Clot».
- **Imagens ilustrativas** (placeholders originais do kit, em `src/assets/ph/`): 4 barrios destacados, 3 conceitos de franquia e os casos de análise. Sempre com «Imagen ilustrativa» visível e alt que diz que não é real; a de Consell de Cent 621 diz «no es este local».
- **Consell de Cent 621 uma vez só** na Home. «Lo que no ves en un anuncio» foi fundida no card do caso.
- **Diagnóstico / Validación / Ejecución em Servicios**, como três passos numerados.
- **Telas internas mais curtas**: perfil do barrio −27 %, Explorar › Locales −42 %, Explorar › Barrios −54 % (sem contar a lista de 73). O passaporte não mudou.

## Roteiro sugerido (V4.2)

1. Home em 390 px: a busca e «Buscar» estão na primeira tela. Toque o campo vazio → «Prueba con» → Sant Antoni.
2. Home → «¿Qué tienes en mente?» → «Mejorar mi negocio» → Servicios com a seção para quem já tem negócio primeiro.
3. Home → Explora Barcelona → El Clot (imagem ilustrativa na cabeça) → «Explorar locales» → Consell de Cent 621 → «Ver análisis» → escolha café y brunch: a resposta muda e os riscos críticos continuam à vista.
4. No passaporte → uma franquia fictícia (imagem de conceito) → «Guardar» → recarregue → Mis proyectos.
5. Home → bloco laranja → «Ver servicios» → Diagnóstico → Validación → Ejecución.
6. Busque «quiero abrir un gimnasio en el Clot»: Clau mantém o nome e não troca de conceito.

## Novidades da V4.1 (08/12/2026)

Capturas da V4.1 e comparações em `capturas-v41/` (na pasta da V4.1). Auditoria em `docs/V41_DISENO.md`; testes em `docs/tests-v41.md`.


- **Home de descoberta**: «Tu próximo negocio empieza aquí.», busca «¿Qué estás buscando?» com atalhos Barrio / Dirección / Pegar enlace, Explora Barcelona, Descubre oportunidades, Lo que no ves en un anuncio, Así funciona, Intelligence meets experience e um link discreto para quem já tem negócio.
- **Busca**: setas, Enter e Escape; botão para limpar; sem acentos; o texto volta quando você volta. Gràcia, Les Corts e Sant Andreu são distrito e barrio: Clau pergunta. O filtro de conceito aparece e sai com «Quitar».
- **Explorar** lembra aba, filtros e posição; o distrito escolhido chega filtrado.
- **Cards visuais** de barrio, local e franquia, com geometria de quarteirões rotulada «Ilustración». Três tipos de local: real de estudo, fictício, anúncio autorizado (ainda nenhum).
- **Contexto**: franquia → «Probar con otro local» → Analizar lembra a franquia → o passaporte a mostra primeiro. A página do barrio nunca cruza franquias com o local de outro projeto.
- **Carregamento** com as etapas reais do censo numa grade lilás; sem animação com movimento reduzido.
- **Link de anúncio** sobrevive a recarregar a página, só nesta aba, e é apagado ao concluir.

## Roteiro sugerido (V4.1)

1. Home → digite «grà», use ↓ e Enter → la Vila de Gràcia. Volte: o texto continua no campo.
2. Home → «Gràcia» + Buscar → escolha «Todo el distrito de Gràcia» → Explorar com 5 barrios, «Quitar filtros».
3. Home → «Quiero abrir una cafetería en Gràcia» → «¿Dónde quieres abrir…?» → escolha o barrio; de volta à Home, «Buscando para: cafetería…» com «Quitar».
4. Home → «Lo que no ves en un anuncio» → «Ver el análisis de este local» (Consell de Cent 621).
5. Explorar → Franquicias → Ejemplo A → «Probar con otro local» → Carrer de Blai 47 → no passaporte, Ejemplo A aparece primeiro.
6. Home → «Pegar enlace» → cole um link do Idealista → recarregue a página → o link continua → «Añadir datos del anuncio».

## Novidades da V4 (08/12/2026)

- **Arquitetura**: Explorar / Analizar / Servicios / Mis proyectos. No celular: logo, «Mis proyectos» e «Menú».
- **Busca universal** na Home e em Explorar: bairro, endereço, link de anúncio ou frase («quiero abrir una cafetería en el Clot»). Um conceito que o motor ainda não avalia (peluquería, gimnasio…) mantém o nome e nunca vira outro sozinho.
- **Home**: «Encuentra el lugar para tu próximo negocio.», «Explora Barcelona», «Locales para investigar», «Así funciona Clau», «Intelligence meets experience».
- **Perfis dos 73 bairros** com o que o censo observou em 2016, 2019, 2022 e 2024, sempre com ano e cobertura. Sem demanda nem ranking.
- **Pegar enlace**: o anúncio fica guardado como fonte; Clau não o lê. A pessoa confirma o endereço e os dados, que aparecem no passaporte como «Anuncio de origen».
- **Passaporte**: migas Explorar › bairro › local, «Qué podría ser este local» e «Franquicias que podrías explorar» (depois dos riscos).
- **Franquias de exemplo** (fictícias) com cruzamento por critérios e 4 estados, sem porcentagem.
- **Mis proyectos** guarda bairros e franquias.
- **Kit de ilustrações** aplicado (Home, serviços, estados vazios, bairro), sempre decorativo.
- O formulário da V3.3 (endereço + conceito, «Ver análisis gratis») continua em `#analizar`.

## Dados: reais, fictícios e integrações pendentes

| Tipo | O quê |
|---|---|
| **Real** (Open Data BCN, cópia de 08/12/2026) | Censo de locais em planta baixa 2016, 2019, 2022 e 2024 da cidade inteira (endereços, portas, atividade, bairros, distritos) e os agregados dos 73 bairros. Catastro e informe urbanístico só de Consell de Cent 621 (B1806, sem valor normativo). |
| **Fictício** | Carrer de la Mostra 14 e o entorno; as três franquias de exemplo; preços dos serviços (hipóteses de piloto); informe de exemplo; pagamentos, pedidos, respostas do técnico e publicação no monitor. |
| **Declarado pela pessoa** | Dados de um anúncio: endereço, aluguel, superfície, traspasso e atividade indicada. Ficam como «declarado por la persona usuaria», com data. |
| **Integração pendente** | Leitura autorizada de anúncios (API ou acordo com portais); dados reais de franquiciadoras; Catastro e informe urbanístico para qualquer parcela; licenças; limites oficiais de bairro (mapa); demanda; reprocessar o censo com os CSV completos (hoje 64.243 de 68.024 linhas de 2024). |

## Roteiro sugerido (V4)

1. Home → «Gràcia» → perfil da Vila de Gràcia: composição por ano (2016 avisa a taxonomia), evolução, conceitos a investigar → «Guardar barrio».
2. Home → «Quiero abrir una cafetería en el Clot» → el Clot com o conceito marcado → «Explorar locales de este barrio» → Consell de Cent 621.
3. Home → «Consell de Cent 621» → passaporte → escolher «Cafetería sin cocina caliente» → descer até «Qué podría ser este local» e «Franquicias que podrías explorar».
4. Home → «Pegar enlace» → colar `https://www.idealista.com/inmueble/12345678/` → «Continuar» → endereço `Consell de Cent 621`, aluguel 1800, superfície 120 → passaporte com «Anuncio de origen».
5. Home → «quiero abrir una peluquería» → «Aún no analizamos «peluquería»» e as alternativas.
6. «Carrer de la Mostra 14» → Restaurante → Explorar › Franquicias › «Ejemplo C» → «Incompatibilidad identificada».
7. Mis proyectos → barrios, franquias e locais guardados.
8. Analizar (`#analizar`): o caminho da V3.3 inteiro (roteiro abaixo).

## Roteiro da V3.3 (a partir de `#analizar`)

1. Analizar → `Consell de Cent 621` → «Cafetería» → «Ver análisis gratis». Ou «Ver un ejemplo».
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
  data/barrios.json    V4 · agregados dos 73 bairros por ano, gerado por tools/build-barrios.mts
  data/barrios.ts      V4 · bairros, apelidos, busca de lugares, síntese, composição, oferta por conceito
  data/franchises.ts   V4 · três franquias fictícias de exemplo
  engine/search.ts     V4 · classificação da busca universal e sugestões
  engine/listing.ts    V4 · referência de anúncio (validação do link, nunca o abre)
  engine/match.ts      V4 · cruzamento local–franquia por critérios
  assets/kit/          V4 · kit de ilustrações Clau (SVG originais, manifest, README)
  components/Kit.tsx   V4 · ilustrações como <img> decorativas
  components/Search.tsx V4 · busca universal
  engine/recommend.ts  próximo serviço recomendado pelo que falta no projeto (só catálogo de lançamento)
  engine/answer.ts     camada de decisão (V3.3): resposta preliminar, riscos a mostrar, comprovações, guia sem endereço
  engine/tools.ts      as seis funções + dossier() que as compõe + flash_insight() (achado por ano) (fonte única para UI, assistente e exportação)
  engine/finance.ts    simulador determinista e validação
  engine/project.ts    contexto do projeto (tipos)
  engine/export.ts     JSON e relatório em texto
  store.tsx            estado, versões, diagnósticos guardados, persistência
  components/, screens/
tools/build-bcn.mts    gera src/data/bcn.b64 a partir dos 4 CSV do Open Data BCN
tools/build-barrios.mts gera src/data/barrios.json a partir de bcn.b64
tests/e2e.mjs          verificações automatizadas (V4 + regressão V3.3)
docs/V4_DISENO.md      revisão do brief V4, sitemap, fluxos e wireframes
SCHEMA.md              entidades, contratos e fixtures
CHANGELOG.md           mudanças e o que é implementado, simulado e não testado
```

Para atualizar o censo: baixe os quatro CSV do conjunto «Cens de locals en planta baixa» (Open Data BCN) numa pasta e rode `node --experimental-strip-types tools/build-bcn.mts <pasta> src/data/bcn.b64`, depois `node --experimental-strip-types tools/build-barrios.mts src/data/bcn.b64 src/data/barrios.json` e `npm run build`.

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


## Versões anteriores

### Novidades da V3.3 (08/12/2026)

- **Uma pergunta na Home**: «¿Puedes abrir tu negocio en este local?». Endereço + conceito (com «Aún no lo sé») e um botão, «Ver análisis gratis». Secundário: «Todavía no tengo local».
- **Sem questionário antes do resultado.** O local concreto, o orçamento e as perguntas técnicas aparecem depois, dentro do passaporte, quando melhoram a análise.
- **Passaporte em ordem fixa**: resposta preliminar (com alcance e fontes), um achado do censo, até 3 riscos críticos, um próximo passo. As 6 abas viraram 3 grupos: «¿Puedo abrir aquí?», «¿Tiene sentido aquí?», «¿Cuánto necesito?».
- **`#comprobar`**: todas as comprovações, com como fazer, quem pode resolver e por que importa; marcáveis e refletidas em Mis proyectos.
- **`#idea`**: o que procurar por conceito, sem endereço e sem recomendar zonas.
- **Navegação**: logo, Servicios e Mis proyectos. Datos y API, Área profesional, Monitor e serviços em preparação no rodapé. Assistente dentro do passaporte, com perguntas sugeridas.
- **Catálogo de lançamento**: Explore, Location Report (361,79 € IVA incl., preço piloto) e Expert Review; Find e Acquire sob pedido; o resto «en preparación». Relatório de exemplo em `#servicios-ejemplo`.
- **Visual**: Inter, mais fundo neutro, um botão laranja por tela.

### Novidades da V3.2 (08/12/2026)

- **Proposta de valor** do PDF de consultoria: «De la idea a la apertura». Home com três entradas (ideia, local, negócio), módulos Find / Acquire / Build / Operate / Brand / 360 e fecho «Discover. Create. Grow.».
- **Primeiro insight grátis**: ao digitar um endereço na Home aparece, sem clicar, o histórico do local, o entorno a 200 m e o que ainda não sabemos.
- **Planes y servicios** (`#planes`, `#planes-<id>`): Clau Intelligence (Explore, Plus, Project Pass), packs (License & Fit, Location Report, Compare, Expert Review, Market Discovery), consultoria (Find, Acquire, Build, Operate, Brand, 360, Growth), Pro (Technical, Agency, Expansion, API), rede de especialistas e tabela de preços. Catálogo em `src/data/offer.ts`.
- **Checkout simulado** com o que inclui, o que não inclui, prazo, responsável, IVA, extras nunca pré-selecionados e consentimento. Packs «contratam»; consultoria e Pro «pedem proposta».
- **Recomendação pelo que falta** (`src/engine/recommend.ts`): no passaporte, em Planes, no assistente («¿qué me recomiendas?») e no JSON (`recommended_services`). Os alertas críticos continuam grátis.
- **Mi proyecto** ganhou a jornada Find → Brand com o estado de cada etapa e um equipe de exemplo.
- Preços, nomes e limites são as hipóteses do Documento Vivo (Partes XIII–XV), antes de IVA.

### Novidades da V3.1 (08/12/2026)

- **Qualquer endereço de Barcelona.** O «Cens de locals en planta baixa» de 2016, 2019, 2022 e 2024 da cidade inteira (161.272 unidades, 3.467 ruas) vai dentro da página, comprimido. Ele serve como geocodificador (rua + número → portas do censo), histórico do endereço e mapa de mercado com dados reais a até 200 m.
- **O que cada endereço novo tem e não tem.** Tem: portas do censo, atividade por ano, nome dos estabelecimentos de restauração, referência catastral segundo o censo, bairro e distrito, concorrência e rotação reais. Não tem: superfícies e uso do Catastro, informe urbanístico e planos de usos, licenças. Por isso a dimensão regulatória fica em «Datos insuficientes» e a tela avisa.
- **Consell de Cent 621** continua com Catastro e informe urbanístico (curado). **Carrer de la Mostra 14** continua fictício.
- **Correção importante.** O censo 2024 *não* é parcial: a API do Open Data BCN devolvia no máximo 44.000 linhas, mas o CSV completo tem 68.024 (o Clot tem 922 locais em 2024 contra 904 em 2022). Em 2024 a porta LOC 20 de Consell de Cent 621 aparece como «Locals buits en lloguer» (vazio para alugar), revisado em 08/04/2024. O mercado agora usa 2024 por padrão.
- **Visual** segue o guia V2 Swiss Modular (Parte XII do Documento Vivo).
- Endereço ambíguo («Catalunya 10») pede para escolher a rua; número sem locais sugere números próximos; em «Comparar» dá para adicionar outro endereço.

