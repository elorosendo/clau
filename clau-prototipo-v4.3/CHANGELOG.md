# Changelog · Clau

## 10/12/2026 · V4.3 — Urban Intelligence

Executa `Clau_Brief_V4_3_Urban_Intelligence.md` e `Clau_Fotografia_V4_3.md` (Documento Vivo XXXII–XXXIII) sobre a V4.2. Escopo: P0 do brief. Decisões: `docs/V43_DISENO.md`. Fontes e termos: `docs/FUENTES_V43.md`. Testes: `docs/tests-v43.md`.

### Criado

- `src/components/CityMap.tsx`: mapa MapLibre sem tiles de terceiros (limites oficiais + locais do censo como trama de ruas + camada agrupada por zoom), atribuição, escala, legenda, teclado, aviso sem WebGL.
- `src/data/geo.ts` + `geo.json` (`tools/build-geo.mts`): 73 bairros e 10 distritos do CartoBCN em WGS84, georreferenciados com 1.019 pares de controle; 99,9 % dos pontos do censo dentro do próprio bairro.
- `src/data/layers.ts`: quatro camadas sobre os grupos do censo e as contagens por bairro/ano (iguais às de `barrios.json`).
- Explorar > Barrios > Mapa (`#explorar-mapa`), «Mapa comercial» no perfil do bairro, mapa real no passaporte do local, bloco «Movimiento y demanda».
- `src/engine/geotools.ts`: 5 ferramentas geográficas. Metodología: fontes novas, mobilidade «sin datos», créditos das imagens.
- 10 fotos em `src/assets/photos/` (480/960/1440 px). Build hospedável (`vite.hosted.config.ts`).

### Alterado

- `Photo.tsx`: fotos com tipo (documental / ilustrativa), crédito na imagem, `srcset`, e o placeholder da V4.2 como reserva se a foto falhar.
- Home: foto no hero (só desktop; no celular a busca continua sozinha acima da dobra) e link «Explorar en el mapa».
- `Market.tsx`: o esquema SVG fica só para o local fictício; os reais usam o mapa.
- `census.ts`/`tools.ts`: os pontos do entorno levam lat/lon. Nenhuma regra ou contagem do motor mudou.
- 8 verificações da V4.2 adaptadas (marcadas `// V4.3:` em `tests/e2e.mjs`).

### Real · simulado · não suportado

Ver `docs/FUENTES_V43.md`. Em resumo: limites, pontos e contagens são reais (censo datado, não negócios ativos); nada de pedestres, tráfego, transporte, renda, aluguéis, isócronas ou mapa base de ruas com nomes nesta versão.

## 09/12/2026 · V4.2 — Show more. Say less.

Executa o `Clau_Brief_V4_2.md` (kit `Clau_V4_2_Kit_Completo`) sobre o código da V4.1. Sprint de desenho e descoberta: nenhuma função nova, mesmo motor, mesmos dados, mesmas regras. Muda a hierarquia, a quantidade de texto e a imagem. Auditoria e decisões: `docs/V42_DISENO.md`. Contagem de palavras: `docs/palabras-v42.md`. Testes: `docs/tests-v42.md`.

### Removido

- **Seção «Lo que no ves en un anuncio»** da Home. O que ela dizia (observado / não sabemos) vive agora no card de Consell de Cent 621, que aparece uma só vez na Home.
- **Linha de exemplos visível sob a busca.** Os exemplos foram para o autocompletar («Prueba con»), que abre ao tocar o campo vazio.
- **Três cards Diagnóstico / Validación / Ejecución** do bloco laranja da Home.
- **Avisos repetidos na Home** («no es un ranking» em cada card, «Por investigar» em cada conceito). A regra continua valendo e testada; o aviso aparece uma vez no perfil do barrio.
- **Frases duplicadas no perfil do barrio**: a cobertura do censo 2024 (64.243 de 68.024 linhas) e «não são locais disponíveis» apareciam duas ou três vezes; agora uma.
- **Geometria de quarteirões** como imagem dos quatro barrios destacados, trocada por imagem ilustrativa.

### Movido

| O quê | De | Para |
|---|---|---|
| Diagnóstico / Validación / Ejecución | bloco laranja da Home | Servicios, como três passos numerados no topo |
| Exemplos de busca | linha sob o campo | autocompletar, tipo «Prueba con» |
| Consell de Cent 621 e Carrer de la Mostra 14 | «Descubre oportunidades» + «Lo que no ves» | «Descubre posibilidades → Ejemplos de análisis», uma vez cada |
| Card «Anuncios autorizados · aún no hay» | Home | só Explorar → Locales |
| «¿Ya tienes un negocio?» | link no bloco laranja | intenção «Mejorar mi negocio» em «¿Qué tienes en mente?» |
| «Por investigar» de cada conceito | cada card do barrio | nota única da seção «Conceptos a investigar aquí» |

### Criado

- **Home em seis blocos**: hero «Tu próximo negocio empieza aquí.» + «Explora barrios, locales y franquicias.» com a busca e «Buscar» acima da dobra em 1440 × 900, 390 × 844 e 320 × 568; «¿Qué tienes en mente?» (Abrir un negocio → `#idea`, Encontrar un local → `#explorar-locales`, Explorar franquicias → `#explorar-franquicias`, Mejorar mi negocio → `#servicios-negocio`); «Explora Barcelona.» (4 barrios com imagem, um dado com ano e fonte, «Explorar barrio»); «Descubre posibilidades.» (franquias de exemplo + exemplos de análisis, nenhum é anúncio); «Así funciona Clau.» (Tell us. / We investigate. / Move forward., com balão, camadas e porta aberta); um bloco laranja «Intelligence meets experience.» + «Tecnología para entender. Especialistas para avanzar.» + «Ver servicios».
- **Imagens ilustrativas** (`src/components/Photo.tsx`, arquivos em `src/assets/ph/`): 9 dos 12 placeholders do kit em uso (4 barrios, 3 conceitos de franquia, antigo restaurante, interior vazio, frente de loja). WebP embutido, `width`/`height` 1200 × 800, `loading="lazy"` abaixo da dobra, alt do manifesto, legenda «Imagen ilustrativa» sempre visível. A de Consell de Cent 621 diz «Imagen ilustrativa · no es este local». O quarto conceito (comércio independente) não foi usado, para não inventar uma franquia. Barrios não destacados mantêm a geometria rotulada «Ilustración».
- **Imagem de identidade** no topo do perfil de barrio destacado e da ficha de franquia.
- **Servicios**: «Diagnóstico → Validación → Ejecución» numerados; o que está em preparação continua dito como tal.
- **Medição**: `tests/e2e.mjs` parte D mede palavras, altura da Home e posição da busca nos três tamanhos e imprime linhas `MEASURE`.

### O que funciona, o que é simulado, o que não é suportado

| Estado | O quê |
|---|---|
| **Funciona com dados reais** | Busca de qualquer endereço de Barcelona no censo 2016–2024; perfis dos 73 barrios (censo); Consell de Cent 621 com Catastro e informe urbanístico; ambiguidade distrito/barrio; autocompletar com exemplos; carregamento por etapas; memória de navegação; exportações. |
| **Funciona com dados fictícios** | Carrer de la Mostra 14; três franquias de exemplo e o cruzamento por critérios; preços de serviços; informe de exemplo. |
| **Ilustrativo** | As 9 imagens da V4.2 (placeholders originais do kit, não são fotos de nenhum local, barrio ou marca) e as ilustrações do kit Clau. |
| **Declarado pela pessoa** | Dados de um anúncio (endereço, aluguel, superfície, traspasso, atividade). |
| **Simulado** | Pagamentos, pedidos, respostas do técnico, publicação no monitor, assistente (respostas a partir do mesmo dossiê). |
| **Não suportado** | Leitura de anúncios (nenhum portal autorizado); conceitos fora de cafetería, café e brunch, restaurante (mantêm o nome); Catastro e normas para outras parcelas; demanda; mapa oficial de limites de barrio; franquias reais; fotos reais dos lugares. |


## 08/12/2026 · V4.1 — Descobrir, entender e agir com o que Clau já sabe

Executa o `Clau_Prompt_V4_1.md` (Documento Vivo, parte XXV) sobre o código da V4. Nenhuma função nova de inteligência: o motor, os dados, as normas, o catálogo e as franquias fictícias são os mesmos. Muda como se chega a eles. Auditoria, sitemap e wireframes: `docs/V41_DISENO.md`. Relatório de testes: `docs/tests-v41.md`.

### Removido

- **Hero V4** «Encuentra el lugar para tu próximo negocio.» e a porta amarela grande do kit na Home.
- **Escolha silenciosa de «Gràcia»**: a V4 abria a Vila de Gràcia direto. Agora Clau pergunta (distrito ou barrio).
- **«Gràcia» e «Pegar enlace» nos exemplos** sob a busca (o primeiro virou ambíguo; o segundo virou atalho).
- **Ilustrações do kit nos cards de barrio**, trocadas pela geometria de quarteirões marcada «Ilustración».
- **Texto fixo de carregamento** («Cargando el censo de locales de Barcelona…»): agora a tela mostra as etapas reais do censo.

### Movido

| O quê | De | Para |
|---|---|---|
| «Locales para investigar» | Home, 2.ª seção | «Descubre oportunidades», com três tipos de local rotulados |
| «Pegar enlace» | exemplo sob a busca | atalho ao lado de Barrio e Dirección |
| Alias «Conocido como Gràcia» | frase curta | frase que diz que não é o distrito inteiro |
| Catálogo para quem já tem negócio | só Servicios | link discreto «¿Ya tienes un negocio?» no bloco laranja da Home → `#servicios-negocio`, com a seção no topo |
| Fonte e cobertura do gráfico do barrio | parágrafo acima | legenda do gráfico: ano, base, cobertura e fonte |

### Criado

- **Home de descoberta**: «Tu próximo negocio empieza aquí.», «Explora barrios, descubre oportunidades y analiza un local antes de decidir.», busca «¿Qué estás buscando?» com atalhos Barrio / Dirección / Pegar enlace, Explora Barcelona (4 barrios com uma frase cada), Descubre oportunidades, «Lo que no ves en un anuncio» (Consell de Cent 621: observado / não sabemos / próximo passo), Así funciona (Tell us / We investigate / Move forward), Intelligence meets experience (título laranja + 3 cards neutros numerados).
- **Busca acessível**: combobox com lista (`aria-expanded`, `aria-activedescendant`), setas, Enter, Escape (fecha, depois limpa), botão «Borrar búsqueda», sem distinção de acentos, dica «Barrio · distrito de X» / «Distrito · N barrios», texto guardado ao voltar.
- **Lugares ambíguos**: Gràcia, Les Corts e Sant Andreu oferecem o barrio, os outros barrios do distrito e «Todo el distrito». Com conceito («una cafetería en Gràcia») a pergunta vira «¿Dónde quieres abrir…?».
- **Filtro de conceito visível** na busca («Buscando para: …. Quitar»).
- **Explorar**: aba ativa com sublinhado laranja e `aria-current`; filtros e posição de leitura guardados ao voltar; distrito escolhido na busca chega filtrado, com linha de estado e «Quitar filtros».
- **Cards visuais** (`src/components/Cards.tsx`, `Blocks.tsx`): barrio (geometria + uma frase com ano), local (real · caso de estudo / fictício · demonstração / anúncios autorizados · ainda nenhum), franquia (geometria, investimento ilustrativo, espaço, precisa).
- **Contexto franquia → local**: a ficha diz com que local cruza; «Probar con otro local» leva a Analizar com a franquia lembrada e o conceito dela marcado; o passaporte mostra a franquia primeiro («La que estás mirando · Quitar»). A lista de franquias diz qual local foi usado.
- **Carregamento real**: grade lilás com as três etapas do censo (abrir, ler ~161.000 registros, ordenar ruas), `role=status`, sem animação com movimento reduzido.
- **Seção «¿Ya tienes un negocio?»** em Servicios.

### O que funciona, o que é simulado, o que não é suportado

| Estado | O quê |
|---|---|
| **Funciona com dados reais** | Busca de qualquer endereço de Barcelona no censo 2016–2024; perfis dos 73 barrios (censo); Consell de Cent 621 com Catastro e informe urbanístico; ambiguidade distrito/barrio; carregamento por etapas; memória de navegação. |
| **Funciona com dados fictícios** | Carrer de la Mostra 14; três franquias de exemplo e o cruzamento por critérios; preços de serviços; informe de exemplo. |
| **Declarado pela pessoa** | Dados de um anúncio (endereço, aluguel, superfície, traspasso, atividade). |
| **Simulado** | Pagamentos, pedidos, respostas do técnico, publicação no monitor, assistente (respostas a partir do mesmo dossiê). |
| **Não suportado** | Leitura de anúncios (nenhum portal autorizado: o card «Anuncios autorizados» diz «aún no hay»); conceitos fora de cafetería, café e brunch, restaurante (mantêm o nome); Catastro e normas para outras parcelas; demanda; mapa oficial de limites de barrio; franquias reais. |

## 08/12/2026 · V4 — Rearquitetura: descobrir, decidir, construir

Executa o P0 do Brief V4 (Documento Vivo, parte XXII) sobre a base da V3.3. O motor (`dossier()`, as seis funções, as normas, o simulador) e o catálogo de lançamento não mudaram. Mudam a arquitetura de informação, a Home, a busca e as entidades novas (bairro, anúncio, franquia, cruzamento). Desenho prévio (sitemap, fluxos, wireframes, conflitos com a V3.3): `docs/V4_DISENO.md`.

### Removido

- **Home V3.3 como primeira tela** («¿Puedes abrir tu negocio en este local?» com endereço + conceito). O formulário continua inteiro em `#analizar`.
- **Mensagem «no importa anuncios ni lee enlaces»** como resposta a um link: agora um link abre «Pegar enlace» com o fallback manual.
- **Navegação de 2 itens** (Servicios, Mis proyectos).
- **Ilustração geométrica da Home V3** (`HeroArt`), trocada pelas peças do kit.

### Movido

| O quê | De | Para |
|---|---|---|
| Formulário endereço + conceito | `#inicio` | `#analizar` (mesmos campos, mesmos erros, «Ver análisis gratis») |
| «Todavía no tengo local» | botão secundário da Home | link em Analizar e CTA «Definir qué local necesito» no perfil do bairro |
| Casos Consell de Cent 621 e Mostra 14 | «Ver un ejemplo» | «Locales para investigar» na Home e aba Locales de Explorar |
| Catálogo de serviços | só Servicios | também o bloco laranja «Intelligence meets experience» da Home (Diagnóstico / Validación / Ejecución) |
| Links de rodapé | Datos y API, Área profesional, Monitor | «Metodología, fuentes y cobertura», «Todos los barrios», «Para profesionales», «Monitor regulatorio», «Servicios en preparación» |

### Criado

- **Navegação**: Explorar / Analizar / Servicios / Mis proyectos. No celular: logo, «Mis proyectos» e botão «Menú» (aria-expanded, fecha ao navegar).
- **Busca universal** (`src/engine/search.ts`, `src/components/Search.tsx`) na Home e em Explorar: bairro (nome oficial ou apelido: Gràcia, Poblenou, Born…), distrito (lista os bairros), endereço, link de anúncio, frase com conceito («quiero abrir una cafetería en el Clot»). Sugestões agrupadas por tipo. Conceito não suportado (peluquería, gimnasio…) mantém o nome, oferece alternativas e nunca troca de conceito sozinho.
- **Home V4**: «Encuentra el lugar para tu próximo negocio.», busca, «Explora Barcelona» (4 bairros com dados de 2024), «Locales para investigar», «Así funciona Clau» (Tell us / We investigate / Move forward), «Intelligence meets experience».
- **Explorar** (`#explorar-barrios`, `#explorar-locales`, `#explorar-franquicias`): 73 bairros com filtro por nome e distrito; filtro de conceito persistente.
- **Perfil de bairro** (`#barrio-<slug>`): síntese, composição comercial por ano (2016–2024), evolução, «Qué consultar antes de buscar», conceitos a investigar (oferta parecida observada, sem demanda), locais e anúncios, franquias de exemplo, outros bairros do distrito, «Guardar barrio». Agregados gerados por `tools/build-barrios.mts` → `src/data/barrios.json` (47 KB).
- **Pegar enlace** (`#importar`): valida o link sem abri-lo (só http/https, sem credenciais, sem hosts internos), reconhece o portal, mostra «No hemos podido leer el anuncio. Confirma la dirección y añade los datos que conozcas.» e pede endereço, aluguel, superfície, traspasso, atividade indicada e conceito. Só bairro → abre o bairro e pede o endereço; o anúncio se liga ao primeiro endereço analisado nesse bairro.
- **Passaporte**: migas Explorar › bairro › local; «Anuncio de origen» (dados declarados, data, «Clau no ha leído el anuncio», link original em aba nova sem referrer, «Quitar anuncio»); «Qué podría ser este local» (os outros dois conceitos com resposta preliminar e risco principal); «Franquicias que podrías explorar» (até 3, depois dos riscos).
- **Franquias de exemplo** (`src/data/franchises.ts`, `#franquicia-<id>`): três perfis fictícios do brief (café sem cozinha 60–100 m² / 70–100 mil €; bakery & coffee 80–140 m² / 100–160 mil €; fast casual com cozinha 100–180 m² / 150–250 mil €), com o que a inversão inclui e não inclui e o que falta confirmar.
- **Cruzamento local–franquia** (`src/engine/match.ts`): 5 critérios (atividade, instalações, superfície, orçamento, território) e 4 estados, sem porcentagens. Território sempre «por confirmar».
- **Mis proyectos**: «Barrios guardados» e «Franquicias guardadas».
- **Exportação** `clau.export/4`: `listing_reference`, `franchise_matches`, `saved`.
- **Kit de ilustrações** (`src/assets/kit/`, `src/components/Kit.tsx`): Home (hero, «Así funciona»), serviços (cartões, detalhes, lista sob pedido), estados vazios, bairro, bairro inexistente. Sempre decorativas (`alt=""`, `aria-hidden`). Ícone novo do balão (`src/assets/clau/balloon.svg`), desenhado no estilo do kit.
- **Carregamento**: a página abre sem esperar o censo. Início, Explorar, bairro, franquia, Analizar, Pegar enlace e «Todavía no tengo local» não precisam dele; as outras telas mostram «Cargando el censo…» até ele chegar.
- **Chave nova de armazenamento** `clau-v4-project` (o esquema do projeto continua `clau.project/3`, com `listing`, `saved` e `explore`).

### Dados: reais, fixtures e integrações pendentes

| Tipo | O quê |
|---|---|
| **Real** (Open Data BCN, cópia de 08/12/2026) | Censo de locais em planta baixa 2016, 2019, 2022 e 2024 da cidade inteira: endereços, portas, atividade, bairros e distritos; agregados dos 73 bairros. Catastro e informe urbanístico só de Consell de Cent 621 (B1806, sem valor normativo). |
| **Fixture / fictício** | Carrer de la Mostra 14 e o entorno; as três franquias de exemplo; preços dos serviços (hipóteses de piloto); informe de exemplo; pagamentos, pedidos e respostas do técnico; publicação no monitor. |
| **Declarado pela pessoa** | Dados de um anúncio (endereço, aluguel, superfície, traspasso, atividade): ficam como «declarado por la persona usuaria», com data, nunca como fato. |
| **Integração pendente** | Leitura autorizada de anúncios (API ou acordo com portais); dados reais de franquiciadoras; Catastro e informe urbanístico para qualquer parcela; licenças; limites oficiais de bairro para o mapa; demanda; reprocessar o censo a partir dos CSV completos (ver abaixo). |

### Implementado, simulado e não verificado

- **Implementado**: tudo acima. 209 verificações automáticas passaram (`tests/e2e.mjs`): 89 da V4 e 120 da regressão da V3.3, adaptada para começar em `#analizar`. Matriz em `docs/tests-v4.md`.
- **Simulado**: franquias, pedidos, pagamentos, revisão técnica, monitor.
- **Não verificado**: leitores de tela reais; Safari e Firefox (testes só no Chrome); uso com dados reais de anúncios.
- **Limite conhecido do censo**: o arquivo embutido tem 64.243 registros de 2024 contra 68.024 linhas do CSV (linhas sem coordenadas ficam fora e portas repetidas na mesma rua e número se fundem). Os números de bairro podem ficar um pouco abaixo. A correção (P1) precisa dos CSV completos e de um novo `tools/build-bcn.mts`.

## 08/12/2026 · V3.3 — Simplificação, não expansão

Mesmo motor, mesmos dados, mesmas funções. A V3.3 muda o caminho até elas, a partir da Auditoria UX V3.2 (Documento Vivo, parte XVIII). Jornada: endereço + conceito → resposta preliminar → um achado → riscos críticos → um próximo passo → mais sob demanda.

### Removido do caminho padrão

- **Questionário antes do resultado** (`#analizar`: unidade, conceito e orçamento antes do diagnóstico). `Intake.tsx` foi apagado; `#analizar` abre o Início com o cursor no endereço.
- **Navegação global longa**: pílulas Planes, Datos y API, Área profesional e Monitor, botão global «Preguntar a Clau» e menu. Ficam só o logo (Início), Servicios e Mis proyectos.
- **Barra de contexto** fixa no topo de passaporte, relatório, revisão e comparação.
- **Home promocional**: três entradas (ideia, local, negócio), primeiro vistazo ao digitar, módulos Find → Brand, catálogo e faixas repetidas. «Ya tengo un negocio» sai da Home porque os serviços que atendia (Operate, Growth) não estão no catálogo de lançamento.
- **Seis abas do passaporte** como navegação principal.
- **Catálogo de 18 ofertas** no caminho padrão. Plus, Project Pass, License & Fit, Compare, Market Discovery, Build, Operate, Brand, 360, Growth e Pro aparecem como «En preparación», sem botão de compra, e saem das recomendações, do assistente, da exportação e do checkout. A flag fica em `src/data/launch.ts` (`LAUNCH_MODE`).
- **Mi proyecto**: jornada Find → Brand e equipe de exemplo (podia parecer equipe contratada).
- **Extras no checkout.**

### Movido

| O quê | De | Para |
|---|---|---|
| Datos y API, Área profesional, Monitor, serviços em preparação | navegação global | rodapé |
| Assistente | botão global | dentro do passaporte: 3 perguntas sugeridas que abrem o painel já respondido, mais «Escribir otra pregunta» |
| Local concreto (porta do censo ou imóvel) | questionário inicial | cabeçalho do passaporte, opcional: «¿Sabes cuál es?» |
| Orçamento | questionário inicial | grupo «¿Cuánto necesito?» |
| Perguntas técnicas | aba Técnica | «Afina el análisis técnico (opcional)», no grupo «¿Puedo abrir aquí?» |
| Licencias + Técnica | 2 abas | grupo «¿Puedo abrir aquí?» |
| Historia + Mercado + hipóteses | 2 abas | grupo «¿Tiene sentido aquí?» |
| Finanzas | aba | grupo «¿Cuánto necesito?» |
| Lista de comprovações | cartões de regra dentro das abas | página `#comprobar`: como comprovar, quem pode resolver, por que importa, marcável |
| Primeiro insight | Home, ao digitar | passaporte, «Lo que encontramos», com os anos concretos do censo |
| Oferta paga | topo do passaporte e Planes | um bloco discreto depois do conteúdo grátis |
| Planes (`#planes`) | menu | Servicios (`#servicios`). As rotas `#planes-<id>` e `#pasaporte-<aba>` antigas continuam funcionando e abrem o lugar certo |

### Simplificado

- **Home**: uma pergunta («¿Puedes abrir tu negocio en este local?»), um formulário (endereço + conceito, com «Aún no lo sé»), um botão laranja («Ver análisis gratis») e o secundário «Todavía no tengo local». Abaixo, um exemplo real calculado ao vivo (Consell de Cent 621) e três linhas de confiança.
- **Passaporte**: resposta preliminar numa frase, com alcance e cobertura no mesmo bloco («No es una licencia ni un parecer técnico»); um achado do censo; até 3 riscos críticos (bloqueios nunca são cortados) com o total («3 de 10»); um próximo passo. O resto fica em 3 grupos fechados, cada um com os estados no resumo. Sem probabilidade, sem nota.
- **Conceito desconhecido**: resposta no nível do endereço e um passo («Comparar los tres conceptos»).
- **«Todavía no tengo local»** (`#idea`): sem endereço; diz o que procurar por conceito, a partir das mesmas regras do motor, e não recomenda zonas (não temos dados de demanda). Find é oferecido sob pedido.
- **CTA**: um primário laranja por tela, secundário com contorno, terciário como link. Rótulos pelo contexto («Ver qué necesito comprobar», «Solicitar presupuesto técnico», «Ver un informe de ejemplo»).
- **Serviços**: Explore (grátis), Location Report e Expert Review; Find e Acquire sob pedido. Preço final com IVA (Location Report 361,79 € = 299 € + 62,79 € de IVA, preço piloto). Relatório de exemplo (`#servicios-ejemplo`) com marca «EJEMPLO»: dados grátis reais e, nas seções «Lo añade el informe», só a descrição do trabalho, sem resultados inventados.
- **Mis proyectos**: o mais importante agora, locais guardados com a resposta preliminar, comprovações pendentes e tarefas próprias. «En curso» só aparece se houver revisão ou pedido; histórico, versões e exportação ficam num bloco recolhido.
- **Visual**: Inter (Hanken Grotesk só no logo), mais fundo neutro, cor forte só para ênfase (lilás na resposta, preto no próximo passo, laranja no botão principal), sem pílulas decorativas.

### Preservado

As seis funções deterministas e `dossier()`, o modelo de evidências, o censo 2016–2024 da cidade inteira, Catastro e informe urbanístico de Consell de Cent 621, B1806 em «Datos insuficientes», o simulador financeiro, os cenários, a comparação, o relatório e o JSON, o fluxo de revisão técnica, a área profissional, o monitor regulatório e o assistente com confirmação antes de mudar o projeto.

### Corrigido durante a V3.3

- Mudar o conceito logo depois de salvar um diagnóstico não marcava esse diagnóstico para revisão: as edições rápidas do mesmo campo se fundiam numa só versão. Agora não se fundem depois de um diagnóstico salvo ou de um pedido de revisão.
- No celular, rótulos de unidade do simulador financeiro empurravam a página para os lados (407 px numa tela de 390). Textos longos de «Cómo lo sabemos» agora quebram linha.

### Exportação JSON

Novos campos: `assessment.preliminary_answer`, `assessment.top_risks`, `assessment.recommended_services` (com `price_before_vat`, `price_final`, `launch_catalogue`), `project.entry`, `project.unit_known`, `project.checks_done`. `Project.zone` guarda a zona anotada em «Todavía no tengo local».

### Limites conhecidos

- No celular (390 × 844) o botão do próximo passo fica a cerca de 1,8 telas do topo, porque a ordem pedida põe resposta, achado e riscos antes dele. No desktop (1440 × 900) aparece sem rolar.
- Não testado: leitores de tela reais, Safari e Firefox, modo «Con Claude» do assistente.

## 08/12/2026 · V3.2, V3.1 e V3

- V3.2 (08/12/2026): propuesta de valor «De la idea a la apertura» y arquitectura comercial del PDF de consultoría: Clau Intelligence (Explore, Plus, Project Pass), packs (License & Fit, Location Report, Compare, Expert Review, Market Discovery), consultoría modular (Find, Acquire, Build, Operate, Brand, 360, Growth) y Pro.
- V3.2: primer vistazo gratis en el inicio mientras escribes la dirección (historia, entorno y lo que falta), sin registro ni clic.
- V3.2: tres entradas: tengo una idea, tengo un local, ya tengo un negocio.
- V3.2: recomendación del siguiente servicio según lo que falta en el proyecto, en el pasaporte, en Planes y en el asistente; los avisos críticos siguen gratis.
- V3.2: checkout simulado con alcance, exclusiones, plazo, responsable, IVA, extras sin preseleccionar y consentimiento; la consultoría pide propuesta, no cobra directo.
- V3.2: «Mi proyecto» con la jornada Find → Brand, estado de cada etapa y equipo de ejemplo.
- V3.1 (08/12/2026): cualquier dirección de Barcelona. El censo de locales en planta baja 2016–2024 de toda la ciudad (unos 161.000 registros) va dentro de la página y sirve como geocodificador, historia y mercado.
- V3.1: direcciones ambiguas piden elegir la calle; números sin locales sugieren números cercanos; las puertas del censo son las unidades del local.
- V3.1: corrección. El censo 2024 no es parcial (la API devolvía como máximo 44.000 filas; el CSV completo tiene 68.024). En 2024 la puerta LOC 20 de Consell de Cent 621 aparece como local vacío en alquiler.
- V3.1: el mercado usa por defecto el censo 2024 y la rotación 2022→2024.
- V3.1: interfaz con el guía visual V2 Swiss Modular del Documento Vivo (Hanken Grotesk, naranja, amarillo, oliva, menta y lila).
- V3 (08/12/2026): une la estructura editorial de la V1, la organización modular de la V2 y el motor de datos de la demo de inteligencia.
- Seis funciones parametrizadas por location_id, unit_id, concept_id, año, radio y fecha, con validación de entradas.
- Un único contexto de proyecto: pantallas, asistente, informe y JSON salen del mismo estado.
- Cuatro estados independientes (regulatorio, técnico, comercial, financiero) en lugar de una nota.
- Retirada la regla DENS-DEMO de las evaluaciones; queda como ejemplo aislado en Datos y API.
- B1806 permanece en «datos insuficientes» hasta estructurar y revisar sus artículos.
- Taxonomía de 2016 tratada como agregada; año y radio del mapa coinciden con métricas y textos; sin porcentajes con denominador cero.
- Simulador financiero con IVA, alquiler separado, inversión, capital circulante, tres escenarios y validación (sin NaN ni Infinity).
- Escenarios de cafetería sin cocina, café y brunch y restaurante en el mismo local, con preguntas progresivas.
- Segundo local ficticio rotulado para comparar; direcciones fuera de cobertura muestran aviso sin reutilizar datos.
- Revisión técnica con validación del parecer y trazabilidad; monitor regulatorio con publicación simulada tras revisión humana.
- Asistente con modo determinista honesto y modo Claude cuando la vista lo permite; los cambios de proyecto requieren confirmación.

## Implementado

- Contexto único persistido en este navegador, con reinicio
- Motor de reglas y seis herramientas
- Pasaporte con seis secciones
- Cualquier dirección de Barcelona con locales en planta baja (censo municipal)
- Mapa de contexto por año y radio
- Simulador financiero
- Escenarios y comparación de locales
- Exportación JSON e informe
- Solicitud y panel de revisión con validación
- Versiones y diagnósticos que se marcan para revisión
- Planes, packs y consultoría con detalle y recomendación según el proyecto
- Jornada del negocio en Mi proyecto

## Simulado

- Pagos, pedidos y solicitudes de propuesta
- Precios, límites y nombres de planes y packs (hipótesis antes de IVA)
- Equipo del proyecto (ejemplo)
- Envío al técnico y su respuesta
- Publicación en el monitor regulatorio
- Segundo local (Carrer de la Mostra 14) y su entorno
- API, MCP y JSON-LD (solo contratos)

## No incluido o no probado

- Catastro e informe urbanístico fuera de Consell de Cent 621
- Integraciones en vivo (el censo es una copia del 08/12/2026)
- Registro de licencias
- Mapa municipal real
- Alertas reales
- Modelos predictivos
- Importación de anuncios o PDF
- Pruebas con lectores de pantalla reales
