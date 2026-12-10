# Clau V4.3 · esquema, contratos e fixtures

**V4.3 (10/12/2026): o projeto salvo não mudou** (`clau.project/3`, exportação `clau.export/4`). Novos dados embutidos, só de leitura:

| Entidade | Campos | Onde |
|---|---|---|
| `GeoArea` | id (slug), kind (barrio · distrito), name, district, geometry (GeoJSON WGS84, lon,lat), source, license, validation (`inside`: % de pontos do censo do bairro dentro do polígono) | `src/data/geo.json` |
| `CommerceObservation` | unit index, lat, lon, year, activity_raw, layer (rest · cafe · com · vac · null), door, barri, method = medido | `src/data/bcn.b64` + `layers.ts` |
| `MobilityObservation` | id, geometry, period, collected_at, unit, method (medido · estimado · proxy), mode, value (nullable), spatial_resolution, error, license, source, version | contrato apenas; hoje `get_mobility_observations` devolve `observations: []`, `coverage: "sin_datos"` |
| `Source` / `Coverage` | id, label, license, attribution, retrieved, years, spatial_coverage, not_measured | `docs/FUENTES_V43.md`, Metodología |
| `AnalysisRun` | tool, input, year, radius_m, counts, sources[] | resultado das ferramentas de `engine/tools.ts` e `engine/geotools.ts` |
| `PhotoMeta` | id, kind (documental · ilustrativa), alt, place, taken, author, license, licenseUrl, source, sourceUrl, changes | `src/components/Photo.tsx` (nunca entra no projeto nem na evidência) |

sessionStorage novo: `clau.ex.layer`, `clau.ex.year`, `clau.ex.sel` (camada, ano e bairro do mapa).


**V4.2 (09/12/2026): o esquema não mudou.** Mesmo `clau.project/3` no `localStorage` (`clau-v4-project`), mesma exportação `clau.export/4`, mesmas entidades. A única adição é de assets: 12 imagens placeholder do kit em `src/assets/ph/` (`barrios/`, `conceptos/`, `locales/`, `manifest.json`), das quais 9 estão em uso via `src/components/Photo.tsx`. São `illustrative_placeholder`: não documentam nenhum local, barrio ou marca, sempre aparecem com «Imagen ilustrativa» e nunca entram no projeto, na exportação ou na evidência.

Regra geral: IDs persistentes; `null` significa **desconhecido**, nunca falso. Cada fato relevante aponta para uma `Evidence` com fonte, data, verificação, versão e granularidade. Dados reais e fictícios nunca se misturam (`fictional: true`).

## Entidades (src/data/model.ts, src/engine/project.ts)

| Entidade | Campos principais | Observações |
|---|---|---|
| `Parcel` | id, label, address, barrio, distrito, cadastral_ref, built, inmuebles, zoning, coords, fictional, evidence[], census{s, num}, curated | `cc621` real e curada (ref. 2044112DF3824C); `fic01` fictícia; `bcn:<rua>:<número>` criada do censo (sem Catastro nem informe urbanístico: `built`, `inmuebles`, `zoning` = null) |
| `CommercialUnit` | id, parcel_id, label, access, cadastral_use, surface_m2, census_link{door, confidence, note}, rent_asked, fictional | cc621: 3 imóveis catastrais reais + «sin identificar» (vínculo porta ↔ imóvel `no_confirmado`). `bcn:`: uma unidade por porta do censo (`<parcela>|LOC 10`) + `|unk`; `surface_m2` = null |
| `ActivityConcept` | id, label, cooking, competitor_groups[], complementary_groups[] | `cafe_sin_cocina`, `cafe_brunch`, `restaurante` |
| `RegulationVersion` | id, ref, title, scope, version, status, articles_structured, source, source_url, consulted, fictional | B1806 `pendiente_estructurar`; PU-FIC fictícia |
| `Evidence` | id, claim, source, source_url, locator, observed, valid_until, verification, version, granularity, fictional | verification: verificado_fuente · observado · declarado · estimado · pendiente · ficticio |
| `CensusObservation` | parcel_id, year, door, activity_raw, name, coverage, source | 2016 com taxonomia agregada e sem porta; 2024 completo (revisado em campo entre 2023 e 2024) |
| `MarketAnalysis` | location_id, concept_id, year, radius_m, observed, by_group, direct_competitors, complementary, vacant, vacancy_pct, rotation, coverage, demand=null | % = null quando o denominador é 0 |
| `Project` | schema `clau.project/3`, id, entry, loc, compare, concept (pode ser `null` = «Aún no lo sé»), budget, rents, answers, fin{concept: FinHyp}, versions[], snapshots[], tasks[], review, order, regMonitor, zone | fonte única de verdade. `zone` (V3.3): zona anotada em «Todavía no tengo local», texto livre, não é usada em cálculo. `tasks[]` com id `chk:<parcela>:<regra>` = comprovação marcada em `#comprobar` |
| `Assessment` | id, version, as_of, dimensions{regulatoria, tecnica, comercial, financiera}, rules[], critical_before_signing[], next_action, aggregate_score=null, preliminary_answer, top_risks[], recommended_services[] | sem nota agregada por desenho. `preliminary_answer` (V3.3) = {status, headline, why, scope}: frase prudente derivada das regras, sem probabilidade |
| `ExpertReview` | id, stage, version, scope[], gaps[], documents[], trail[], opinion | parecer exige responsável, nº de colegiado, alcance, evidências, data, versão, ditame e condições |

Estados por dimensão: `bloqueo` · `a_investigar` (Datos insuficientes) · `condicionado` · `sin_bloqueo` (Sin bloqueo identificado). A dimensão usa o pior estado das suas regras; as quatro dimensões nunca se somam.

## Entidades novas da V4

Quatro entidades separadas, como pede o brief. Nenhuma substitui `Parcel`/`CommercialUnit`: um bairro não é um local, um anúncio não é um fato e uma franquia não é um local.

| Entidade | Arquivo | Campos principais | Observações |
|---|---|---|---|
| `Neighborhood` (`Barrio`) | `src/data/barrios.ts` + `barrios.json` | slug, name, district, years{2016, 2019, 2022, 2024: {total, food, vacant, noinfo, groups{grupo: n}}} | 73 bairros oficiais do censo. Gerado por `tools/build-barrios.mts` a partir de `bcn.b64` (chave canônica junta grafias como «Les Corts»/«les Corts»). `food` = restaurante + bar + degustação/cafeteria. 2016 não separa vazios (`vacant` = 0 é «sem dado» e a tela mostra «—»). Apelidos (Gràcia → la Vila de Gràcia, Born, Poble Sec…) em `ALIAS`. Sem demanda, sem ranking. |
| `ListingReference` | `src/engine/listing.ts` | id, url, host, portal, read_status=`not_read`, fields{address, rent_eur_month, surface_m2, transfer_price_eur, declared_activity}, fields_source=`declarado por la persona usuaria`, saved_at, parcel_id, link_confidence (`declarada` · `aproximada` · null), zone_slug | Clau nunca abre o link. `checkUrl()` aceita só http/https, recusa credenciais na URL e hosts internos (localhost, IPs privados, `.local`, `.internal`). Um anúncio pertence a um local: ao trocar de local ele sai do projeto, salvo um anúncio só com bairro, que se liga ao primeiro endereço analisado nesse bairro. |
| `FranchiseConcept` | `src/data/franchises.ts` | id, name, sector, concept (conceito mais próximo que o motor avalia), summary, investment{min, max, includes[], excludes[]}, surface{min, max}, installations[], territory, activity, unknown[], source, as_of, status=`ficticio`, fictional=true | 3 perfis fictícios com os parâmetros do brief. Nenhuma marca, cânon ou território real. |
| `MatchAssessment` | `src/engine/match.ts` | franchise_id, parcel_id, unit_id, state, criteria[{id, label, state, text}], gaps[], as_of, fictional=true, note | Critérios: actividad (mesmas regras do passaporte), instalaciones (regras técnicas), superficie (Catastro; ou declarada no anúncio, então no máximo «condicionado»), presupuesto, territorio (sempre desconhecido). Estado geral: `incompatible` se algum critério conhecido não encaixa; `insuficiente` se atividade ou instalações são desconhecidas; `condicionado` se algum critério conhecido é condicionado; senão `compatible` («con los criterios conocidos»). Sem porcentagem. |

`Project` (V4, ainda `clau.project/3`, chave `clau-v4-project`): + `listing: ListingReference | null`, `saved: { barrios: string[], franquicias: string[] }`, `explore: { concept: ConceptId | null }` (filtro de Explorar e conceito sugerido para a próxima análise). Projetos antigos carregam com os valores padrão.

**V4.1 (mesmo schema `clau.project/3`, mesma chave).** `explore.franchise: string | null` = franquia de exemplo que a pessoa está olhando ao ir para Analizar («Probar con otro local»); o pasaporte a mostra primeiro com «La que estás mirando» e a pessoa pode tirá-la. Ação nova do store: `focusFranchise`. Projetos sem o campo carregam com `null`.

Memória de navegação, só nesta aba (`sessionStorage`, prefixo `clau.`), nunca no projeto nem na exportação: `q.<id do campo>` (texto da busca), `import.url` (link do anúncio entre «Buscar» e «Analizar con estos datos»; apagado ao concluir ou ao ir para um barrio), `ex.name` e `ex.dist` (filtros de Explorar), `scroll.<rota>` (posição de leitura das rotas `explorar*`). Fechar a aba apaga tudo.

Carga do censo (`src/data/bcn.ts`): `bcnStage()` / `onBcnStage()` expõem as etapas reais `descomprimir` → `leer` → `indexar` → `listo`; cada etapa é pintada antes do trabalho pesado (dois frames). `bcnTimes` guarda início e fim para medir.

Exportação `clau.export/4`: + `listing_reference` (com nota de que Clau não leu o anúncio), `franchise_matches[]` (todos `fictional: true`), `saved`.

### Busca universal (`src/engine/search.ts`)

`classify(texto)` → `empty` · `url` · `barrio` · `places` (distrito ou correspondência parcial) · `concept` (conceito suportado, com ou sem zona) · `unsupported` (atividade conhecida que o motor ainda não avalia; guarda o nome e, se houver, um conceito próximo que só é oferecido) · `address`. Ordem: link → número sem verbo de intenção = endereço → «… en <zona>» → atividade → bairro exato → distrito → parcial → endereço. `suggest(texto)` devolve sugestões tipadas (bairro, distrito, rua quando o censo já carregou, conceito, link). Nada é enviado a servidores.

## As seis funções (src/engine/tools.ts)

| Função | Entrada | Validação |
|---|---|---|
| `resolve_address` | `{ address }` | vazio → erro; link → `link_not_supported`; rua inexistente → `out_of_coverage`; várias ruas → `ambiguous` + options; número sem locais → `not_in_census` + números próximos; sem número → `needs_number`; censo ainda carregando → `loading`. Cada endereço usa só os próprios dados |
| `get_location_history` | `{ location_id, unit_id? }` | location/unit inválidos → erro |
| `get_regulations` | `{ location_id, concept_id?, as_of? }` | conceito inválido → erro |
| `analyze_catchment_area` | `{ location_id, concept_id, year, radius_m }` | year ∈ 2016/2019/2022/2024; radius 25–200 m |
| `check_activity_feasibility` | `{ location_id, unit_id, concept_id, answers?, as_of? }` | conceito inválido → erro, **nunca** substitui pelo atual |
| `estimate_business_viability` | `{ concept_id, rent, budget?, params? }` | cada hipótese com faixa; erros listados; sem NaN/Infinity |

`dossier(project, loc?, concept?)` compõe as seis e é usado pelo passaporte, cenários, comparação, assistente e exportação.

## Fixtures

- **Consell de Cent 621 (real)**: Catastro (26 imóveis, planta baixa 68 + 57 + 24 m² como almacén-estacionamiento), censo 2016/2019/2022/2024 (489 unidades até 200 m), informe urbanístico (zona 13E; B1806, PECAB15, BE201C, 3221, B1878/B1649). Consultados em 08/12/2026.
- **Carrer de la Mostra 14 (fictício)**: 1 local de 82 m², aluguel 1.900 €/mês, histórico de padaria, plano de usos fictício que bloqueia cozinha completa, entorno gerado com seed fixa.
- **Hipóteses financeiras de exemplo** por conceito (`DEFAULT_FIN`), rotuladas na interface. Aluguel de exemplo 1.800 €/mês quando o usuário não informa.

## Contratos conceituais (não operacionais)

- OpenAPI 3.1 rascunho e servidor MCP somente leitura com as mesmas seis ferramentas: ver a tela «Datos y API» (`#datos`).
- Distribuição futura: HTML semântico + JSON-LD (schema.org `Place`, `Dataset`) por passaporte publicado.
- Exportação atual: `clau.export/3` (tela «Informe» → JSON). Responsável e nº de colegiado do parecer são omitidos.

## Censo de Barcelona embutido (src/data/bcn.b64)

Gerado por `tools/build-bcn.mts` a partir dos CSV do Open Data BCN (recursos e6e7610c 2016, d5225049 2019, 99764d55 2022, 38babeec 2024), em 08/12/2026. JSON comprimido com gzip e codificado em base64:

```
{ v: 2, built, base: [41.3, 2.05], years, counts,
  streets: [nome mais frequente], keys: [chave normalizada], acts: [nome da atividade], barris: ["barri|districte"], refs: [ref. catastral 14],
  units: [[rua, numInicial, numFinal|0, porta, dLat·1e5, dLon·1e5, ref|-1, barri, "16:a,19:a,22:a,24:a", nome (só restauração)]] }
```

Uma unidade = rua + número inicial + porta. 2016 não tem porta: cada linha de 2016 é uma unidade própria. Os grupos de atividade (restaurante, bar, vazio…) saem do nome da atividade por expressões regulares (`src/data/groups.ts`), porque códigos e grafias mudam entre os anos.

Linhas por ano: 2016 = 78.017 · 2019 = 76.464 · 2022 = 62.402 · 2024 = 64.243 (depois de juntar linhas repetidas da mesma porta).

## Oferta comercial (src/data/offer.ts) e recomendação (src/engine/recommend.ts)

`Offer`: id, layer (`digital` · `pack` · `consulting` · `pro`), name, hook, price, model, priceNote, tone (cor do módulo, sem significado de risco), who, includes[], deliverable{title, text}, excludes[], timing, responsible, priority (P0/P1/P2), cta. 18 ofertas: explore, plus, pass · fit, report, compare, expert, discovery · find, acquire, build, operate, brand, c360 · pro_tech, pro_agency, pro_exp, api. Growth aparece dentro de Operate e na tabela.

`recommend(project, dossier)` → até 2 `{ offer, why }`: bloqueio → Find; licença/normas desconhecidas → Location Report; cozinha sem saída de fumos conhecida → Expert Review; capital em jogo → Location Report; sem local (`entry = idea`) → Find. A exportação JSON inclui `assessment.recommended_services` com `price_before_vat`, `price_final` e `launch_catalogue`.

**Catálogo de lançamento (V3.3, `src/data/launch.ts`).** `LAUNCH_MODE = true`; `LAUNCH_CORE = explore, report, expert`; `ON_REQUEST = find, acquire`. Com o modo ligado, `recommend()` troca ofertas não lançadas pela lançada que cobre a mesma lacuna (`fit → report`) ou as descarta (compare, discovery, operate, brand, build, c360, plus, pass). O mesmo filtro vale no catálogo (`#servicios`), no assistente, na exportação e nas rotas de detalhe: uma oferta fora do lançamento mostra «En preparación» sem botão. `priceOf(offer)` devolve o preço final com IVA de 21 % sem arredondar (299 € → 361,79 €; faixas como 490–990 € → 592,90–1.197,90 €).

**Camada de decisão (V3.3, `src/engine/answer.ts`).** Não acrescenta dados: `preliminary(dossier)` resume as regras numa frase por estado (`bloqueo`, `a_investigar`, `condicionado`, `sin_bloqueo`); `risks(dossier, 3)` escolhe as comprovações críticas a mostrar (bloqueios nunca são cortados); `checks(dossier)` lista todas para `#comprobar`; `ideaGuide(concept)` monta o «qué buscar» a partir das mesmas regras e do simulador com hipóteses de exemplo. `flash_insight({location_id, concept_id?, unit_id?})` devolve o achado por ano (`years`, `food_years`, `granularity: puerta | direccion`).

`Order`: { id, plan (id da oferta), extras[], at, kind: `compra` · `propuesta` · `gratis` }. `Project.entry`: `local` · `idea` (e `negocio`, mantido no esquema, sem entrada na Home da V3.3).
