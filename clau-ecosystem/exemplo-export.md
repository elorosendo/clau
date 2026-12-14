# Clau — The Ecosystem

Versão 1.0.0 · rev 1 · exportado em 13/12/2026, 18:28:36

> Reduzir o risco de quem abre um negócio em Barcelona, antes de assinar e depois de abrir. Hipótese: nenhuma oferta validada com compra real até 13/12/2026.

**Foco recomendado (hipótese):** Recomendação (hipótese, para os founders decidirem): Validate de ponta a ponta (análise grátis N1 → relatório concierge → Validate com revisão humana) + piloto editorial de entrevistas. O resto alimenta ou espera sinais.

**Equipa:** Elô = experiência do usuário, dados e AI. Fran = hospitality e F&B. Responsáveis por área ficam «A definir» até os founders decidirem.

**Legenda de estado:** Em uso interno (Existe e é usado hoje pela equipe.); Protótipo / código (Construído e testável, sem clientes.); Desenhado (Especificado em documento; não construído.); Possibilidade futura (Ideia ainda sem desenho.)

## Mapa do ecossistema

### Clau Platform

`platform` · Pilar · **Protótipo / código** · Evidência documental · Agora · prioridade 3/3

O produto digital inteligente: da primeira pergunta grátis ao relatório que se paga.

- **Propósito:** Dar a quem quer abrir um negócio em Barcelona uma leitura independente, com fontes, do lugar e do conceito antes de comprometer capital.
- **Público:**
  - Empreendedores com local em vista
  - Quem avalia um traspaso
  - Quem ainda procura zona
  - Profissionais (futuro)
- **Oportunidades:**
  - Primeiro insight útil antes de qualquer paywall
  - Relatório com evidências e lacunas como produto pago
  - Workspace que acompanha o projeto até a abertura
- **Ofertas:**
  - Clau Explore (grátis)
  - Location Report / License & Fit / Compare
  - Plus ou Project Pass
  - Clau Pro (futuro)
- **Evidências:**
  - [H] Protótipos V4.x navegáveis e pipeline 0.3 com 5 relatórios internos; nenhum uso por cliente. (proto)
- **Hipótese de receita:** Hipótese: freemium; receita em relatórios avulsos e, depois, acesso recorrente. Nenhuma venda até 13/12.
- **Responsável:** A definir
- **Responsabilidades:**
  - Produto, UX e AI: Elô (proposta)
  - Conteúdo F&B dos relatórios: Fran (proposta)
- **Próximos passos:**
  - Fechar o relatório N1/N2 com o pipeline 0.3
  - Rodar 10 análises acompanhadas (x-report-useful)
- **Notas:** O mapa é porta de entrada, não promessa central (visor municipal já cobre boa parte).
- **Suportado por:** Documento Vivo

#### Free discovery

`plat-discovery` · Área · **Protótipo / código** · Evidência documental · Agora · prioridade 3/3

Busca por endereço, link ou bairro e primeira análise grátis.

- **Propósito:** Responder em segundos «o que se sabe deste endereço?» sem pedir cadastro nem pagamento.
- **Público:**
  - Quem tem um endereço ou anúncio
  - Quem explora bairros
- **Oportunidades:**
  - Entrada por link de anúncio
  - Histórico comercial do endereço
  - Conversa «Pregúntale a la ciudad»
- **Ofertas:**
  - Clau Explore (€0)
- **Dependências:** Censo comercial BCN, Pipeline 0.3, Geografia (carrerer, bairros, mapa base)
- **Evidências:**
  - [H] Protótipos V4.1–V4.7 com busca universal, passaportes e Clau Live. (proto)
  - [C] DR §12: visor municipal já entrega censo e mapa; diferença tem de vir da leitura, não do mapa. (dr)
- **Hipótese de receita:** Gratuito. Converte para relatório pago (hipótese, sem taxa medida).
- **Responsável:** A definir
- **Próximos passos:**
  - Teste com e sem mapa (x-map)
  - Medir quantos pedem o relatório depois da análise grátis
- **Suportado por:** Property agent, Market agent, Clau Live (conversa), Censo comercial BCN, Geografia (carrerer, bairros, mapa base), Playbook dados e UX (Elô), Pipeline 0.3, Elô: dados e UX

##### Busca universal

`plat-disc-search` · Componente · **Protótipo / código** · Hipótese · Agora · prioridade 2/3

Endereço, link de anúncio ou bairro na mesma caixa; Gràcia ambíguo resolvido.

- **Evidências:**
  - [H] V4.1: busca universal e desambiguação Gràcia. (proto)
- **Responsável:** A definir

##### Location Passport N1 (só endereço)

`plat-disc-passport` · Componente · **Protótipo / código** · Hipótese · Agora · prioridade 3/3

O que se sabe do endereço: censo, histórico, terraços, Catastro, com lacunas visíveis.

- **Dependências:** Censo comercial BCN, Catastro, Pipeline 0.3
- **Evidências:**
  - [A] Pipeline 0.3 gera N1 para 5 endereços de Sant Martí. (piloto-03)
- **Responsável:** A definir

##### Neighborhood Passport

`plat-disc-neigh` · Componente · **Protótipo / código** · Hipótese · Próximo · prioridade 1/3

Bairro em números: locais ativos, vazios, mix e evolução.

- **Dependências:** Censo comercial BCN
- **Responsável:** A definir

##### Clau Live «Pregúntale a la ciudad»

`plat-disc-live` · Componente · **Protótipo / código** · Hipótese · Próximo · prioridade 1/3

Conversa com voz sobre a cidade, ordenando só pelo critério pedido.

- **Responsável:** A definir
- **Notas:** Regras: nunca «melhor bairro»; só bairros com ≥ 300 locais; sem aluguéis nem peões inventados.

##### Histórico comercial do endereço

`plat-disc-history` · Componente · **Protótipo / código** · Hipótese · Agora · prioridade 2/3

«Este local fue…»: atividades por ano no censo 2016–2024.

- **Dependências:** Censo comercial BCN
- **Evidências:**
  - [A] Erro corrigido no 0.3: o protótipo colava o último nome em todos os anos. (piloto-03)
- **Responsável:** A definir

##### Comparar 2 locais (leve)

`plat-disc-compare` · Componente · **Protótipo / código** · Hipótese · Próximo · prioridade 0/3

Lado a lado, só com o que se sabe.

- **Responsável:** A definir

#### Premium reports

`plat-reports` · Área · **Protótipo / código** · Evidência documental · Agora · prioridade 3/3

Relatório pago por níveis N1–N4, com estados por afirmação e pedidos de dados.

- **Propósito:** Transformar dúvida antes de assinar em decisão: Seguir investigando, Verificar antes de firmar, Negociar con condiciones ou Descartar para este concepto.
- **Público:**
  - Com local em negociação
  - Traspaso
  - Primeiro negócio
- **Oportunidades:**
  - Concierge: relatório assistido por humano antes de automatizar
  - Expert Review como complemento
- **Ofertas:**
  - Location Report
  - License & Fit
  - Compare
  - Market Discovery
- **Dependências:** Pipeline 0.3, Motor de regras, Validador V1–V17, Portões de revisão
- **Evidências:**
  - [H] Report First (10/12): spec, 3 exemplos, schema JSON, 22 casos de teste. (rf)
  - [A] 5 relatórios reais do pipeline 0.3 e fichas Mallorca 601 (borrador interno). (piloto-03)
- **Hipótese de receita:** Hipótese em conflito: €299 (DV XIII) vs testar €49/€99/€199 (DR §13). Preço só com ofertas reais.
- **Responsável:** A definir
- **Próximos passos:**
  - Oferta paga com escopo claro a 15 leads (x-payment)
  - Fichar 3 casos reais com Fran
- **Suportado por:** Orquestrador, Property agent, Regulatory & Technical agent, Evidence & QA agent, Catastro, Terraços (histórico Sant Martí), Ledger de evidências, Manifesto de fontes, Registro de regras Sant Martí, Dores de quem abre (20), Casos piloto, Report First (N1–N4, estados), Playbook dados e UX (Elô), Pipeline 0.3, Motor de regras, catastro_acquire, Validador V1–V17, Validadores V18–V22, Testes adversariais e holdout selado, Portões de revisão, Elô: dados e UX

##### Location Report N1–N4

`plat-rep-location` · Componente · **Protótipo / código** · Hipótese · Agora · prioridade 3/3

Endereço → +conceito → +anúncio → +documentos; cada nível pede o que falta.

- **Dependências:** Pipeline 0.3, Registro de regras Sant Martí
- **Hipótese de receita:** €49–€299 (hipótese em conflito)
- **Responsável:** A definir

##### License & Fit

`plat-rep-fit` · Componente · **Desenhado** · Hipótese · Agora · prioridade 2/3

O que a norma permite para este conceito neste local, só com regra revisada.

- **Dependências:** Registro de regras Sant Martí, Técnico de licenças
- **Hipótese de receita:** €99 (hipótese)
- **Responsável:** A definir
- **Notas:** Sem regra revisada o estado é «evaluación no concluida».

##### Compare

`plat-rep-compare` · Componente · **Desenhado** · Hipótese · Próximo · prioridade 1/3

Até 3 candidatos com os mesmos critérios.

- **Hipótese de receita:** €549 (hipótese)
- **Responsável:** A definir

##### Market Discovery

`plat-rep-market` · Componente · **Desenhado** · Hipótese · Próximo · prioridade 1/3

«¿Dónde abrir?»: zonas candidatas para um conceito, sem inferir demanda.

- **Hipótese de receita:** €249 piloto (hipótese)
- **Responsável:** A definir

##### Fichas de 1 página

`plat-rep-fichas` · Componente · **Protótipo / código** · Hipótese · Agora · prioridade 2/3

Preliminar e enriquecida, HTML + PDF, em espanhol.

- **Evidências:**
  - [A] Mallorca 601: ficha preliminar e enriquecida (BORRADOR INTERNO, sem candidato real). (piloto-03)
- **Responsável:** A definir

##### Pedidos de dados («Datos insuficientes»)

`plat-rep-requests` · Componente · **Desenhado** · Hipótese · Agora · prioridade 2/3

Cada lacuna vira cartão: o que falta, por quê, quem, como, que decisão destrava.

- **Responsável:** A definir

#### Location & neighborhood intelligence

`plat-location` · Área · **Protótipo / código** · Evidência documental · Próximo · prioridade 2/3

Camadas de cidade: censo, terraços, mobilidade, Catastro e, no futuro, fluxo de pessoas.

- **Propósito:** Dar contexto verificável de rua e bairro, sempre com data e unidade.
- **Público:**
  - Todos os usuários da plataforma
  - Editorial (Barrio a barrio)
  - Consultoria Find
- **Dependências:** Censo comercial BCN, Catastro, Terraços (histórico Sant Martí), Geografia (carrerer, bairros, mapa base)
- **Evidências:**
  - [A] Censo 2016 e 2022 completos via API; 2019/2024 truncados; reconstrução pendente no Mac. (piloto-03)
- **Hipótese de receita:** Não vende sozinho; sustenta relatórios e conteúdo.
- **Responsável:** A definir
- **Próximos passos:**
  - Rodar rebuild_census.py no Mac
  - Mapa de dados dos «Datos insuficientes» por ondas
- **Suportado por:** Property agent, Market agent, Censo comercial BCN, Terraços (histórico Sant Martí), Geografia (carrerer, bairros, mapa base), rebuild_census, Indicadores geográficos, Ingestão com guarda, Atualização programada de fontes

##### Censo comercial por endereço e bairro

`plat-loc-census` · Componente · **Protótipo / código** · Hipótese · Agora · prioridade 2/3

Locais ativos e vazios, atividade, evolução 2016–2024.

- **Dependências:** Censo comercial BCN
- **Responsável:** A definir

##### Mobilidade e mapa base

`plat-loc-mobility` · Componente · **Protótipo / código** · Hipótese · Próximo · prioridade 0/3

Protomaps, transporte, ícones próprios.

- **Responsável:** A definir

##### Footfall e isócronas

`plat-loc-footfall` · Componente · **Possibilidade futura** · Hipótese · Futuro · prioridade 0/3

Fluxo de pessoas por hora; hoje só dados pontuais de terceiros.

- **Responsável:** A definir
- **Notas:** Fora de prioridade: cobertura, licença e valor não validados (P2).

##### Terraços e licenças visíveis

`plat-loc-terraces` · Componente · **Protótipo / código** · Hipótese · Próximo · prioridade 1/3

Histórico de terraços por endereço (Sant Martí).

- **Dependências:** Terraços (histórico Sant Martí)
- **Responsável:** A definir

#### Market, regulatory & financial analysis

`plat-analysis` · Área · **Protótipo / código** · Evidência documental · Agora · prioridade 3/3

Concorrência, norma aplicável e cenários de custo, espera e equilíbrio.

- **Propósito:** Separar o que impede, o que condiciona e o que ainda não se sabe, com cálculo determinístico e sem inventar números.
- **Público:**
  - Com local em negociação
  - Traspaso
- **Dependências:** Motor de regras, Calculadora financeira, Registro de regras Sant Martí, Técnico de licenças, Especialista financeiro
- **Evidências:**
  - [A] Registro de regras Sant Martí v0.2: 7 propostas, 0 revisadas por profissional. (piloto-03)
  - [H] Defaults escondidos (clientes/dia 120/70/60, aluguel €1.800) devem sair do simulador. (rf)
- **Responsável:** A definir
- **Próximos passos:**
  - Técnico de licenças revisa o registro v0.2
  - Especialista financeiro revisa método e premissas
- **Suportado por:** Market agent, Financial agent, Regulatory & Technical agent, Censo comercial BCN, Registro de regras Sant Martí, Playbook financeiro, Playbook técnico e licenças, Motor de regras, Calculadora financeira, Indicadores geográficos, Atualização programada de fontes, Técnico de licenças, Especialista financeiro

##### Regulatório e técnico

`plat-an-reg` · Componente · **Protótipo / código** · Hipótese · Agora · prioridade 3/3

Plano de usos, distâncias, licença; só conclui com regra revisada.

- **Dependências:** Registro de regras Sant Martí, Motor de regras, Técnico de licenças
- **Responsável:** A definir

##### Mercado e concorrência

`plat-an-market` · Componente · **Protótipo / código** · Hipótese · Próximo · prioridade 1/3

Quem está em volta, complementares e lacunas de oferta (sem inferir demanda).

- **Dependências:** Censo comercial BCN
- **Responsável:** A definir

##### Financeiro: custo, espera e equilíbrio

`plat-an-fin` · Componente · **Protótipo / código** · Hipótese · Agora · prioridade 2/3

Cenários editáveis; só com aluguel e ticket informados.

- **Dependências:** Calculadora financeira, Especialista financeiro
- **Responsável:** A definir

##### Leitura de traspaso

`plat-an-traspaso` · Componente · **Desenhado** · Hipótese · Próximo · prioridade 2/3

O que um traspaso transfere de fato: licença, contrato, obras, dívidas.

- **Dependências:** Jurista (AICAT e contratos)
- **Responsável:** A definir

#### Workspace & project management

`plat-workspace` · Área · **Protótipo / código** · Hipótese · Próximo · prioridade 1/3

Mi proyecto: ideias, locais, documentos, tarefas e decisões num só lugar.

- **Propósito:** Acompanhar o projeto do primeiro endereço até a abertura e ligar o digital ao trabalho da consultoria.
- **Público:**
  - Clientes com projeto ativo
  - Consultores Clau
  - Especialistas convidados (futuro)
- **Ofertas:**
  - Plus €29/mês ou Project Pass €79/90 dias (hipóteses; escolher um)
- **Hipótese de receita:** Hipótese: acesso recorrente só se houver uso repetido.
- **Responsável:** A definir
- **Próximos passos:**
  - Escolher Plus ou Project Pass quando houver uso repetido
- **Suportado por:** Playbook dados e UX (Elô), Elô: dados e UX

##### Salvar e comparar locais

`plat-ws-save` · Componente · **Protótipo / código** · Hipótese · Próximo · prioridade 1/3

Lista de candidatos com notas.

- **Responsável:** A definir

##### Documentos e evidências do projeto

`plat-ws-docs` · Componente · **Desenhado** · Hipótese · Próximo · prioridade 1/3

Contrato, licenças e fotos com origem e data.

- **Responsável:** A definir

##### Tarefas, decisões e responsáveis

`plat-ws-tasks` · Componente · **Desenhado** · Hipótese · Futuro · prioridade 0/3

Quem faz o quê até a abertura.

- **Responsável:** A definir

##### Espaço partilhado com a consultoria

`plat-ws-shared` · Componente · **Possibilidade futura** · Hipótese · Futuro · prioridade 0/3

O consultor e o especialista trabalham no mesmo projeto do cliente.

- **Responsável:** A definir

#### Professional & expansion tools

`plat-pro` · Área · **Possibilidade futura** · Hipótese · Futuro · prioridade 0/3

Ferramentas futuras para técnicos, agências e redes em expansão.

- **Propósito:** Servir quem trabalha com locais todos os dias, se a base de dados e regras amadurecer.
- **Público:**
  - Engenheiros e arquitetos
  - Agências imobiliárias
  - Redes e franquias
- **Ofertas:**
  - Pro Technical €79/mês
  - Pro Agency €149/mês
  - Pro Expansion desde €299/mês
  - API / licenciamento
- **Hipótese de receita:** Hipótese B2B recorrente; preços só para entrevistas.
- **Responsável:** A definir

##### Pro Technical

`plat-pro-tech` · Componente · **Possibilidade futura** · Hipótese · Futuro · prioridade 0/3

Para engenheiros e arquitetos: regras e histórico por endereço.

- **Responsável:** A definir

##### Pro Agency

`plat-pro-agency` · Componente · **Possibilidade futura** · Hipótese · Futuro · prioridade 0/3

Para agências: fichas de local com evidências.

- **Responsável:** A definir

##### Pro Expansion

`plat-pro-expansion` · Componente · **Possibilidade futura** · Hipótese · Futuro · prioridade 0/3

Território e comparação de áreas para redes.

- **Responsável:** A definir

##### API / MCP

`plat-pro-api` · Componente · **Possibilidade futura** · Hipótese · Futuro · prioridade 0/3

Exportação AI-readable; depende de direitos sobre os dados.

- **Responsável:** A definir

### Clau Consulting

`consulting` · Pilar · **Desenhado** · Evidência documental · Agora · prioridade 3/3

Serviços profissionais centrados nas pessoas: da busca do local ao serviço excelente depois de abrir.

- **Propósito:** Acompanhar pessoalmente cada etapa em que o dado sozinho não basta: decidir, negociar, adaptar, abrir e operar bem.
- **Público:**
  - Empreendedores de F&B e comércio
  - Negócios existentes
  - Redes em expansão
- **Oportunidades:**
  - Validate e Acquire como primeiros pacotes pagos
  - Serviço presencial e acompanhamento pessoal como diferença frente ao digital
  - Excelência de serviço e equipe (Experience) como vertical a investigar
- **Ofertas:**
  - Packs Find, Validate, Acquire, Build, Brand, Operate
  - Experience Audit / Team & Service Sprint
  - Growth (mensal)
  - Clau 360
- **Evidências:**
  - [C] DR §18: Acquire e Build com dor alta; Operate sob demanda; Brand posterior; 360 futuro. (dr)
  - [H] Direção expressa pelos founders (DV XIV), não decisão de lançar. (dv-xiv)
- **Hipótese de receita:** Hipótese: pacotes de €490 a €4.900 e Growth €390–790/mês (DV XIV v0.2). Sem preço testado.
- **Responsável:** A definir
- **Responsabilidades:**
  - Hospitality, F&B e rede: Fran (proposta)
  - Método, dados e entregáveis: Elô (proposta)
- **Próximos passos:**
  - Parecer jurídico de escopo AICAT antes de Find/Acquire
  - Pilotar Validate assistido com 3 casos reais
- **Suportado por:** Documento Vivo

#### Find

`cons-find` · Área · **Desenhado** · Evidência documental · Próximo · prioridade 1/3

Critérios, zonas e shortlist de locais sem intermediar.

- **Público:**
  - Empreendedores de F&B e comércio
- **Dependências:** Rede de especialistas e parceiros
- **Hipótese de receita:** €490–990 (hipótese)
- **Responsável:** A definir
- **Notas:** Diferenciar da OAE e não virar intermediação (AICAT).
- **Suportado por:** Market agent, Consulting copilot, Censo comercial BCN, Dores de quem abre (20), Método modular de consultoria, Jurista (AICAT e contratos)

#### Validate

`cons-validate` · Área · **Protótipo / código** · Evidência documental · Agora · prioridade 3/3

Investigar antes de assinar, com o relatório e revisão humana.

- **Público:**
  - Empreendedores de F&B e comércio
- **Dependências:** Rede de especialistas e parceiros
- **Hipótese de receita:** Relatório assistido + Expert Review sob orçamento
- **Responsável:** A definir
- **Notas:** Tese central a validar. Pipeline 0.3 já apoia o concierge; nenhum cliente real ainda.
- **Suportado por:** Orquestrador, Property agent, Financial agent, Regulatory & Technical agent, Evidence & QA agent, Consulting copilot, Ledger de evidências, Registro de regras Sant Martí, Casos piloto, Report First (N1–N4, estados), Playbook F&B e mercado (Fran), Playbook técnico e licenças, Método modular de consultoria, Pipeline 0.3, Portões de revisão, Fran: hospitality e F&B, Técnico de licenças

##### Validate assistido (concierge)

`cons-val-concierge` · Componente · **Protótipo / código** · Hipótese · Agora · prioridade 3/3

Consultor + pipeline 0.3 + especialista; entrega ficha e próximos passos.

- **Dependências:** Pipeline 0.3, Técnico de licenças, Fran: hospitality e F&B
- **Evidências:**
  - [H] Piloto assistido 0.3 pronto; faltam 5 empreendedores e técnico de licenças (Fran). (piloto-03)
- **Responsável:** A definir

##### Visita técnica ao local

`cons-val-visit` · Componente · **Desenhado** · Hipótese · Agora · prioridade 2/3

Técnico parceiro verifica o que o dado não vê.

- **Dependências:** Técnicos de licenças, engenheiros e arquitetos
- **Hipótese de receita:** Referência de mercado: MIB €400 visita + estudo (C)
- **Responsável:** A definir

#### Acquire

`cons-acquire` · Área · **Desenhado** · Evidência documental · Agora · prioridade 3/3

Due diligence de traspaso e revisão de contrato.

- **Público:**
  - Empreendedores de F&B e comércio
- **Dependências:** Rede de especialistas e parceiros
- **Hipótese de receita:** €690–1.490 (hipótese)
- **Responsável:** A definir
- **Notas:** DR §18: dor alta. Depende de parecer AICAT.
- **Suportado por:** Property agent, Financial agent, Regulatory & Technical agent, Consulting copilot, Catastro, Casos piloto, Playbook financeiro, Método modular de consultoria, Calculadora financeira, Especialista financeiro, Jurista (AICAT e contratos)

##### Due diligence de traspaso

`cons-acq-dd` · Componente · **Desenhado** · Hipótese · Agora · prioridade 3/3

Licença, contrato, obras, dívidas, o que de fato se transfere.

- **Dependências:** Advogados e gestorías, Jurista (AICAT e contratos)
- **Responsável:** A definir

##### Revisão de contrato e renovação

`cons-acq-contract` · Componente · **Desenhado** · Hipótese · Próximo · prioridade 1/3

Cláusulas, prazos e riscos com advogado parceiro.

- **Dependências:** Advogados e gestorías
- **Responsável:** A definir

##### Preparação de negociação

`cons-acq-nego` · Componente · **Possibilidade futura** · Hipótese · Próximo · prioridade 1/3

Argumentos e condições com base nas evidências.

- **Responsável:** A definir

#### Build

`cons-build` · Área · **Desenhado** · Evidência documental · Próximo · prioridade 1/3

Adaptação, orçamento total e coordenação de obra com parceiros.

- **Público:**
  - Empreendedores de F&B e comércio
- **Dependências:** Rede de especialistas e parceiros
- **Hipótese de receita:** A partir de €1.500 (hipótese)
- **Responsável:** A definir
- **Suportado por:** Financial agent, Regulatory & Technical agent, Registro de regras Sant Martí, Mapa de especialistas, Playbook técnico e licenças, Método modular de consultoria, Técnico de licenças

##### Avaliação de adaptação e orçamento total

`cons-build-budget` · Componente · **Desenhado** · Hipótese · Próximo · prioridade 1/3

Quanto custa e quanto demora tornar o local apto.

- **Dependências:** Técnicos de licenças, engenheiros e arquitetos, Construtoras e fornecedores
- **Responsável:** A definir

##### Coordenação de obra e fornecedores

`cons-build-coord` · Componente · **Desenhado** · Hipótese · Futuro · prioridade 0/3

Via parceiros sob demanda.

- **Dependências:** Construtoras e fornecedores
- **Responsável:** A definir

#### Brand

`cons-brand` · Área · **Desenhado** · Hipótese · Agora · prioridade 3/3

Conceito, posicionamento e identidade para quem vai entrar pela porta.

- **Público:**
  - Empreendedores de F&B e comércio
- **Hipótese de receita:** €990–2.490 (hipótese)
- **Responsável:** A definir
- **Notas:** DR §18: posterior.
- **Suportado por:** Método modular de consultoria

##### Estratégia e direção de marca

`cons-brand-strategy` · Componente · **Desenhado** · Hipótese · Futuro · prioridade 0/3

Conceito, nome, identidade e voz.

- **Dependências:** Criativos
- **Responsável:** A definir

#### Operate

`cons-operate` · Área · **Desenhado** · Hipótese · Próximo · prioridade 1/3

Equipe, fornecedores, rotinas e playbook para o primeiro dia.

- **Público:**
  - Empreendedores de F&B e comércio
- **Dependências:** Rede de especialistas e parceiros
- **Hipótese de receita:** €1.490–2.990 (hipótese)
- **Responsável:** A definir
- **Suportado por:** Consulting copilot, Playbook F&B e mercado (Fran), Método modular de consultoria, Fran: hospitality e F&B

##### Playbook de abertura

`cons-op-playbook` · Componente · **Desenhado** · Hipótese · Próximo · prioridade 1/3

Rotinas, fornecedores, checklists do primeiro mês.

- **Responsável:** A definir

##### Team training

`cons-op-training` · Componente · **Possibilidade futura** · Hipótese · Futuro · prioridade 1/3

Formação da equipe antes e depois de abrir.

- **Dependências:** Operação, talento e treinamento
- **Responsável:** A definir

##### Operational improvement

`cons-op-improve` · Componente · **Possibilidade futura** · Hipótese · Futuro · prioridade 0/3

Diagnóstico de processos e custos em negócio aberto.

- **Responsável:** A definir

#### Experience

`cons-experience` · Área · **Desenhado** · Hipótese · Em investigação · prioridade 1/3

Excelência de serviço: ligar a promessa da marca ao que clientes e equipe vivem.

- **Público:**
  - Empreendedores de F&B e comércio
- **Dependências:** Rede de especialistas e parceiros
- **Hipótese de receita:** Audit / Sprint / Partner (sem preço)
- **Responsável:** A definir
- **Notas:** Incubada, não validada: pesquisa pendente.
- **Suportado por:** Arquivo editorial, Playbook F&B e mercado (Fran), Fran: hospitality e F&B

##### Experience Audit

`cons-exp-audit` · Componente · **Desenhado** · Hipótese · Em investigação · prioridade 1/3

Diagnóstico do serviço vivido por clientes e equipe.

- **Responsável:** A definir

##### Team & Service Sprint

`cons-exp-sprint` · Componente · **Desenhado** · Hipótese · Em investigação · prioridade 1/3

Sprint curto de padrões de serviço com a equipe.

- **Responsável:** A definir

##### Talent mapping e recrutamento

`cons-op-talent` · Componente · **Possibilidade futura** · Hipótese · Próximo · prioridade 1/3

Que perfis contratar, onde encontrá-los, como avaliar.

- **Dependências:** Operação, talento e treinamento, Rede de especialistas e parceiros
- **Evidências:**
  - [H] Teste de evidência
- **Responsável:** A definir
- **Próximos passos:**
  - Entrevistar 3 gestores

##### Service excellence standard

`cons-exp-excellence` · Componente · **Possibilidade futura** · Hipótese · Em investigação · prioridade 0/3

Padrão Clau de hospitality aplicável a qualquer negócio de porta aberta.

- **Dependências:** Fran: hospitality e F&B
- **Responsável:** A definir

#### Grow

`cons-grow` · Área · **Desenhado** · Hipótese · Próximo · prioridade 0/3

Acompanhamento pós-abertura e melhoria contínua.

- **Público:**
  - Empreendedores de F&B e comércio
- **Dependências:** Rede de especialistas e parceiros
- **Hipótese de receita:** €390–790/mês (hipótese)
- **Responsável:** A definir

##### Growth mensal

`cons-grow-follow` · Componente · **Desenhado** · Hipótese · Futuro · prioridade 0/3

Indicadores, rituais e ajustes depois de abrir.

- **Responsável:** A definir

#### Expand

`cons-expand` · Área · **Possibilidade futura** · Hipótese · Futuro · prioridade 0/3

Critérios para novas unidades, redes e franquias.

- **Público:**
  - Empreendedores de F&B e comércio
- **Dependências:** Rede de especialistas e parceiros
- **Hipótese de receita:** Projeto B2B sob orçamento
- **Responsável:** A definir
- **Suportado por:** Market agent

##### Critérios de expansão

`cons-expand-criteria` · Componente · **Possibilidade futura** · Hipótese · Futuro · prioridade 0/3

Requisitos de local e território para redes.

- **Responsável:** A definir

#### Clau 360

`cons-360` · Área · **Desenhado** · Hipótese · Futuro · prioridade 0/3

Coordena os módulos escolhidos do início à abertura.

- **Público:**
  - Empreendedores de F&B e comércio
- **Dependências:** Rede de especialistas e parceiros
- **Hipótese de receita:** A partir de €4.900 (hipótese)
- **Responsável:** A definir
- **Notas:** Até 60 h internas por projeto; capacidade não confirmada.
- **Suportado por:** Consulting copilot, Specialist matching, Mapa de especialistas, Método modular de consultoria

#### Modos de atendimento

`cons-modes` · Área · **Desenhado** · Hipótese · Agora · prioridade 2/3

Presencial, orientação pessoal e acompanhamento remoto.

- **Propósito:** A forma de entrega é parte do valor: estar no local, ouvir a pessoa, acompanhar decisões.
- **Público:**
  - Todos os clientes da consultoria
- **Responsável:** A definir

##### Consultoria presencial

`cons-mode-onsite` · Componente · **Desenhado** · Hipótese · Agora · prioridade 2/3

Visita ao local, ao bairro e ao negócio com o cliente.

- **Responsável:** A definir

##### Orientação pessoal 1:1

`cons-mode-guidance` · Componente · **Desenhado** · Hipótese · Agora · prioridade 2/3

Sessões para decidir com calma e com dados.

- **Responsável:** A definir

##### Acompanhamento remoto

`cons-mode-remote` · Componente · **Possibilidade futura** · Hipótese · Próximo · prioridade 0/3

Pelo workspace partilhado, com marcos e alertas.

- **Dependências:** Espaço partilhado com a consultoria
- **Responsável:** A definir

#### Rede de especialistas e parceiros

`net-specialists` · Área · **Possibilidade futura** · Hipótese · Agora · prioridade 3/3

Técnicos, juristas, financeiros, construtoras, criativos e operação, curados pela Clau.

- **Propósito:** Executar com quem tem habilitação o que a Clau não faz nem assina, com escopo, prazo e responsabilidade claros.
- **Público:**
  - Clientes da consultoria
  - Plataforma (Expert Review)
- **Evidências:**
  - [H] 0 parceiros confirmados até 13/12. Fran recrutando técnico de licenças. (piloto-03)
- **Hipótese de receita:** Hipótese: Expert Review sob orçamento; comissão de indicação depende de parecer AICAT.
- **Responsável:** A definir
- **Próximos passos:**
  - 3–5 parceiros revisam exemplos e orçamento (x-experts)
- **Notas:** Começar com rede curada pequena; marketplace aberto fica fora (cold start).
- **Suportado por:** Specialist matching, Mapa de especialistas

##### Técnicos de licenças, engenheiros e arquitetos

`net-tech` · Componente · **Possibilidade futura** · Hipótese · Agora · prioridade 3/3

Visita, viabilidade técnica e licença.

- **Responsável:** A definir

##### Advogados e gestorías

`net-legal` · Componente · **Possibilidade futura** · Hipótese · Próximo · prioridade 2/3

Contrato, traspaso, sociedade.

- **Responsável:** A definir

##### Especialistas financeiros

`net-fin` · Componente · **Possibilidade futura** · Hipótese · Próximo · prioridade 1/3

Método, premissas e viabilidade.

- **Responsável:** A definir

##### Construtoras e fornecedores

`net-build` · Componente · **Possibilidade futura** · Hipótese · Futuro · prioridade 0/3

Obra, mobiliário, equipamento.

- **Responsável:** A definir

##### Criativos

`net-creative` · Componente · **Possibilidade futura** · Hipótese · Futuro · prioridade 0/3

Marca, interiorismo, fotografia.

- **Responsável:** A definir

##### Operação, talento e treinamento

`net-ops` · Componente · **Possibilidade futura** · Hipótese · Futuro · prioridade 0/3

Recrutamento, formação, serviço.

- **Responsável:** A definir

##### Agências habilitadas

`net-agencies` · Componente · **Possibilidade futura** · Hipótese · Futuro · prioridade 0/3

Inventário de locais e traspasos, com quem pode intermediar.

- **Responsável:** A definir
- **Notas:** Clau não intermedeia: parceiro habilitado faz essa parte.

### Clau Editorial

`editorial` · Pilar · **Desenhado** · Hipótese · Agora · prioridade 2/3

Conteúdo, cultura, media e comunidade de quem abre negócios em Barcelona.

- **Propósito:** Contar a cidade comercial com voz própria: pessoas que abrem, bairros, lugares, ofício e serviço. Tem valor editorial por si, não é folheto de produto.
- **Público:**
  - Quem sonha abrir
  - Quem acabou de abrir
  - Vizinhos e amantes de bairro
  - Profissionais de hospitality, arquitetura e design
- **Oportunidades:**
  - Audiência própria que chega antes da necessidade
  - Histórias que geram confiança e pedidos de análise
  - Arquivo vivo da cidade que alimenta a Intelligence
- **Ofertas:**
  - Séries em Instagram/TikTok
  - Newsletter
  - Eventos (futuro)
  - Patrocínio rotulado (futuro, com regras)
- **Evidências:**
  - [H] Doc «Como a Clau funciona e frentes de engajamento» (10/12) com 6 séries e piloto de 8 semanas; não aprovado. (dv-322)
- **Hipótese de receita:** Hipótese: valor indireto (aquisição e marca). Receita direta só depois de audiência: patrocínio rotulado, eventos.
- **Responsável:** A definir
- **Responsabilidades:**
  - Direção editorial: a definir
  - Entrevistas F&B: Fran (proposta)
  - Fotografia e vídeo: a definir
- **Próximos passos:**
  - Decidir quem aparece, língua e nome do perfil
  - Piloto de 4 semanas com 1 série (x-content)
- **Notas:** Independência: o editorial escolhe histórias pelo interesse delas, nunca por serem clientes. Conteúdo pago leva rótulo.
- **Suportado por:** Documento Vivo

#### Entrevistas com empreendedores

`ed-interviews` · Área · **Desenhado** · Hipótese · Agora · prioridade 3/3

«Abrió hace poco»: quem abriu, por quê, quanto custou, o que faria diferente.

- **Propósito:** Dar rosto e números reais a quem abriu, com consentimento. É a série de partida do piloto.
- **Público:**
  - Comunidade Clau
- **Responsável:** A definir
- **Próximos passos:**
  - Lista de 8 pessoas que abriram em 2025–2026
  - Guião de entrevista e autorização de imagem
- **Suportado por:** Editorial research agent, Dores de quem abre (20), Arquivo editorial, Guia editorial, Fran: hospitality e F&B

##### Vídeo curto (Reels/TikTok)

`ed-int-video` · Componente · **Desenhado** · Hipótese · Agora · prioridade 2/3

60–90 s, a pessoa no seu lugar.

- **Responsável:** A definir

##### Entrevista longa (newsletter/site)

`ed-int-long` · Componente · **Desenhado** · Hipótese · Próximo · prioridade 1/3

Texto com números e aprendizados.

- **Responsável:** A definir

#### Novas aberturas

`ed-openings` · Área · **Desenhado** · Hipótese · Próximo · prioridade 1/3

O que abriu esta semana na cidade, com contexto do lugar.

- **Público:**
  - Comunidade Clau
- **Responsável:** A definir
- **Suportado por:** Editorial research agent, Censo comercial BCN, Pauta automática, Clau Live (conversa)

#### Histórias de bairro

`ed-neighborhood` · Área · **Desenhado** · Hipótese · Agora · prioridade 2/3

«Barrio a barrio» e «Este local fue…»: a memória comercial da rua.

- **Público:**
  - Comunidade Clau
- **Responsável:** A definir
- **Suportado por:** Market agent, Editorial research agent, Censo comercial BCN, Arquivo editorial, rebuild_census

##### «Este local fue…»

`ed-nb-history` · Componente · **Protótipo / código** · Hipótese · Agora · prioridade 2/3

A história de um endereço a partir do censo.

- **Dependências:** Censo comercial BCN
- **Evidências:**
  - [H] Campanha desenhada no bento board de marca (10/12). (branding)
- **Responsável:** A definir

##### «Barrio a barrio»

`ed-nb-barrio` · Componente · **Desenhado** · Hipótese · Próximo · prioridade 1/3

Retrato de bairro com dados e pessoas.

- **Responsável:** A definir

#### Arquitetura e interiores

`ed-architecture` · Área · **Possibilidade futura** · Hipótese · Futuro · prioridade 0/3

Como espaços comuns viraram lugares memoráveis.

- **Público:**
  - Comunidade Clau
- **Responsável:** A definir

#### Hospitality e excelência de serviço

`ed-hospitality` · Área · **Possibilidade futura** · Hipótese · Próximo · prioridade 1/3

Ofício de servir bem: equipes, rituais, detalhes.

- **Público:**
  - Comunidade Clau
- **Responsável:** A definir
- **Suportado por:** Playbook F&B e mercado (Fran), Fran: hospitality e F&B

#### Educação de negócios

`ed-education` · Área · **Desenhado** · Hipótese · Próximo · prioridade 2/3

«¿Cuánto cuesta abrir…?», licenças explicadas, erros comuns.

- **Público:**
  - Comunidade Clau
- **Responsável:** A definir
- **Suportado por:** Editorial research agent, Manifesto de fontes, Registro de regras Sant Martí, Dores de quem abre (20)

##### «¿Cuánto cuesta abrir…?»

`ed-edu-cost` · Componente · **Desenhado** · Hipótese · Próximo · prioridade 1/3

Custos reais por tipo de negócio, com fontes.

- **Responsável:** A definir

##### Licenças explicadas

`ed-edu-license` · Componente · **Possibilidade futura** · Hipótese · Próximo · prioridade 1/3

O que é cada trâmite e quanto demora (prazo legal ≠ observado).

- **Dependências:** Registro de regras Sant Martí
- **Responsável:** A definir

##### «La nota Clau»

`ed-edu-note` · Componente · **Desenhado** · Hipótese · Futuro · prioridade 0/3

Análise de um lugar com critérios públicos.

- **Responsável:** A definir

#### Locais e traspasos selecionados

`ed-opportunities` · Área · **Desenhado** · Hipótese · Em investigação · prioridade 1/3

«Lo que el anuncio no dice»: oportunidades com informação autorizada.

- **Público:**
  - Comunidade Clau
- **Responsável:** A definir
- **Notas:** Decisão da Elô (10/12): anúncios externos ficam de fora; só anúncios internos e autorizados. Anúncios reais só após parecer AICAT. Nunca copiar portais (termos Idealista; TJUE C-762/19).
- **Suportado por:** Evidence & QA agent, Ledger de evidências, Guia editorial, Portões de revisão, Jurista (AICAT e contratos)

#### Formatos e canais

`ed-channels` · Área · **Desenhado** · Hipótese · Agora · prioridade 2/3

Fotografia, vídeo, redes, newsletter e eventos.

- **Propósito:** Onde e como o editorial chega às pessoas.
- **Responsável:** A definir
- **Suportado por:** Guia editorial, Vídeos gerados dos dados

##### Fotografia

`ed-ch-photo` · Componente · **Desenhado** · Hipótese · Agora · prioridade 2/3

«La gente que abre»: ofício, luz real, pessoas antes de fachadas.

- **Responsável:** A definir
- **Notas:** Direitos das fotos da pasta photos a verificar antes de uso público.

##### Vídeo

`ed-ch-video` · Componente · **Protótipo / código** · Hipótese · Próximo · prioridade 1/3

Storyboards e 3 vídeos gerados dos dados (V4.5).

- **Responsável:** A definir

##### Instagram e TikTok

`ed-ch-social` · Componente · **Desenhado** · Hipótese · Agora · prioridade 2/3

Séries semanais; perfil, língua e quem aparece a decidir.

- **Responsável:** A definir

##### Newsletter

`ed-ch-news` · Componente · **Possibilidade futura** · Hipótese · Próximo · prioridade 1/3

Resumo semanal com consentimento.

- **Responsável:** A definir

##### Eventos e encontros

`ed-ch-events` · Componente · **Possibilidade futura** · Hipótese · Futuro · prioridade 0/3

Conversas no local de quem abriu.

- **Responsável:** A definir

#### Voz e independência editorial

`ed-ethics` · Área · **Possibilidade futura** · Hipótese · Agora · prioridade 2/3

Personalidade própria e regras que separam editorial de comercial.

- **Propósito:** Garantir que o conteúdo valha por si: escolha por interesse, rótulo em tudo o que é pago, consentimento de quem aparece.
- **Responsável:** A definir
- **Próximos passos:**
  - Escrever guia editorial de 1 página
  - Definir regra de patrocínio rotulado
- **Suportado por:** Guia editorial

### Clau Intelligence

`intelligence` · Fundação · **Protótipo / código** · Evidência documental · Agora · prioridade 3/3

A fundação que alimenta os três pilares: agentes, dados, conhecimento, ferramentas e revisão humana.

- **Propósito:** Produzir conclusões rastreáveis: cada afirmação tem fonte, data, unidade e estado; o que não se sabe aparece como lacuna.
- **Público:**
  - Times internos
  - Especialistas parceiros
  - Clientes (através dos produtos)
- **Oportunidades:**
  - Ledger de evidências como ativo acumulado
  - Base de regras revisadas por distrito
  - Conhecimento dos casos volta para todos os pilares
- **Ofertas:**
  - Nenhuma oferta direta hoje
  - API / licenciamento de dados (futuro, depende de direitos)
- **Evidências:**
  - [A] Pipeline 0.3 roda: 61 testes sem falha, motor de regras 32/32, auditoria 18/18 (13/12). (piloto-03)
  - [H] Expert Network 0.1 é desenho; agentes não implementados. (en-01)
- **Hipótese de receita:** Centro de custo hoje. Hipótese futura: licenciamento de dados próprios, se houver direitos.
- **Responsável:** A definir
- **Responsabilidades:**
  - Arquitetura de dados e AI: Elô (proposta)
  - Revisão profissional: técnico, financeiro e jurista a nomear
- **Próximos passos:**
  - Fundações determinísticas da rede 0.2 (ledger, schema, validação)
  - Reconstruir censo 2019/2024 no Mac
- **Notas:** Ausência de restrição nos dados nunca é prova de autorização. Dado histórico não é estabelecimento ativo.

#### Agentes especializados

`int-agents` · Área · **Desenhado** · Hipótese · Agora · prioridade 2/3

Rede multiagente desenhada (0.1) sobre o pipeline 0.3; nada implementado.

- **Responsável:** A definir

##### Orquestrador

`ag-orch` · Agente · **Desenhado** · Hipótese · Agora · prioridade 2/3

Decide quais agentes chamar conforme o objetivo; N1 só endereço não bloqueia.

- **Evidências:**
  - [H] Parecer 13/12 (P0-4): corrigir roteamento N1 sem conceito. (en-02)
- **Responsável:** A definir
- **Próximos passos:**
  - Grafo de dependências tipado (rede 0.2)

##### Property agent

`ag-property` · Agente · **Desenhado** · Hipótese · Agora · prioridade 2/3

Identidade do imóvel: Catastro, censo, histórico, unidade.

- **Responsável:** A definir

##### Market agent

`ag-market` · Agente · **Desenhado** · Hipótese · Agora · prioridade 1/3

Concorrência, complementares e contexto de bairro.

- **Responsável:** A definir

##### Financial agent

`ag-financial` · Agente · **Desenhado** · Hipótese · Agora · prioridade 1/3

Usa só calculadoras determinísticas; vazio quando faltam aluguel ou ticket.

- **Responsável:** A definir

##### Regulatory & Technical agent

`ag-regulatory` · Agente · **Desenhado** · Hipótese · Agora · prioridade 2/3

Aplica regras revisadas; sem regra revisada, inconclusivo.

- **Responsável:** A definir

##### Evidence & QA agent

`ag-qa` · Agente · **Desenhado** · Hipótese · Agora · prioridade 2/3

Confere suporte, data, unidade e direitos de cada afirmação.

- **Responsável:** A definir

##### Editorial research agent

`ag-editorial` · Agente · **Possibilidade futura** · Hipótese · Próximo · prioridade 0/3

Prepara pautas: histórico do endereço, dados do bairro, perguntas.

- **Responsável:** A definir

##### Consulting copilot

`ag-consult` · Agente · **Possibilidade futura** · Hipótese · Futuro · prioridade 0/3

Monta o caso com os playbooks antes da sessão humana.

- **Responsável:** A definir

##### Specialist matching

`ag-match` · Agente · **Possibilidade futura** · Hipótese · Futuro · prioridade 0/3

Sugere o especialista certo por escopo, zona e disponibilidade.

- **Responsável:** A definir

##### Clau Live (conversa)

`ag-live` · Agente · **Protótipo / código** · Hipótese · Próximo · prioridade 0/3

Conversa com a cidade; hoje motor sem IA + chamada de modelo no protótipo.

- **Responsável:** A definir

#### Dados e evidências

`int-data` · Área · **Protótipo / código** · Evidência documental · Agora · prioridade 2/3

Fontes públicas com bytes brutos, sha256, data e unidade.

- **Responsável:** A definir

##### Censo comercial BCN

`kb-census` · Base / dados · **Protótipo / código** · Hipótese · Agora · prioridade 3/3

2016 e 2022 completos; 2019/2024 truncados; 7 linhas 2024 a verificar.

- **Evidências:**
  - [A] Transformação 2022 do protótipo reproduzida exata (13/12). (piloto-03)
- **Responsável:** A definir
- **Próximos passos:**
  - Rodar tools/rebuild_census.py no Mac

##### Catastro

`data-catastro` · Base / dados · **Protótipo / código** · Hipótese · Agora · prioridade 2/3

12 parcelas adquiridas com bytes brutos e sha256.

- **Responsável:** A definir

##### Terraços (histórico Sant Martí)

`data-terraces` · Base / dados · **Protótipo / código** · Hipótese · Agora · prioridade 1/3

Licenças de terraço por ano.

- **Responsável:** A definir

##### Geografia (carrerer, bairros, mapa base)

`data-geo` · Base / dados · **Protótipo / código** · Hipótese · Agora · prioridade 1/3

Endereços normalizados e limites.

- **Responsável:** A definir

##### Ledger de evidências

`data-ledger` · Base / dados · **Desenhado** · Hipótese · Agora · prioridade 3/3

Append-only, IDs gerados pelo backend, autoria e data.

- **Responsável:** A definir
- **Próximos passos:**
  - Implementar na fase 1 da rede 0.2 (offline)

##### Manifesto de fontes

`data-sources` · Base / dados · **Protótipo / código** · Hipótese · Agora · prioridade 1/3

Origem, licença, data e limitações de cada fonte.

- **Responsável:** A definir

#### Bases de conhecimento

`int-kb` · Área · **Protótipo / código** · Evidência documental · Agora · prioridade 2/3

Regras, dores, casos e fontes que todos os pilares consultam.

- **Responsável:** A definir

##### Registro de regras Sant Martí

`kb-rules` · Base / dados · **Protótipo / código** · Hipótese · Agora · prioridade 3/3

v0.2: 7 propostas, 0 revisadas; cobertura v0.1 proposta por IA.

- **Evidências:**
  - [A] Motor 0.3: sem regra revisada → evaluación no concluida. (piloto-03)
- **Responsável:** A definir
- **Próximos passos:**
  - Revisão por técnico de licenças

##### Dores de quem abre (20)

`kb-pains` · Base / dados · **Protótipo / código** · Hipótese · Agora · prioridade 1/3

Mapa de dores com intensidade hipotética e evidência A/B/C/H.

- **Responsável:** A definir

##### Casos piloto

`kb-cases` · Base / dados · **Protótipo / código** · Hipótese · Agora · prioridade 2/3

Mallorca 601, Pamplona 33 e 5 endereços de Sant Martí; regressão, não prova.

- **Responsável:** A definir

##### Documento Vivo

`kb-dv` · Base / dados · **Em uso interno** · Hipótese · Agora · prioridade 1/3

Estratégia, pesquisa e decisões cumulativas.

- **Responsável:** A definir

##### Arquivo editorial

`kb-editorial` · Base / dados · **Possibilidade futura** · Hipótese · Próximo · prioridade 0/3

Entrevistas e histórias como conhecimento consultável (com consentimento).

- **Responsável:** A definir

##### Mapa de especialistas

`kb-network` · Base / dados · **Possibilidade futura** · Hipótese · Próximo · prioridade 1/3

Quem sabe o quê, onde, com que habilitação.

- **Responsável:** A definir

#### Metodologias e playbooks

`int-methods` · Área · **Desenhado** · Hipótese · Agora · prioridade 2/3

Como a Clau investiga e decide, por escrito.

- **Responsável:** A definir

##### Report First (N1–N4, estados)

`m-reportfirst` · Método / playbook · **Desenhado** · Hipótese · Agora · prioridade 3/3

Spec do relatório padrão-ouro, 4 níveis, 4 decisões, estados por afirmação.

- **Responsável:** A definir

##### Playbook F&B e mercado (Fran)

`m-pb-fran` · Método / playbook · **Desenhado** · Hipótese · Próximo · prioridade 1/3

Template de conhecimento com escopo, data e validade.

- **Responsável:** A definir

##### Playbook financeiro

`m-pb-fin` · Método / playbook · **Desenhado** · Hipótese · Próximo · prioridade 1/3

Método e premissas revisados por especialista nomeado.

- **Responsável:** A definir

##### Playbook técnico e licenças

`m-pb-tech` · Método / playbook · **Desenhado** · Hipótese · Próximo · prioridade 2/3

Checklist por atividade e zona.

- **Responsável:** A definir

##### Playbook dados e UX (Elô)

`m-pb-ux` · Método / playbook · **Desenhado** · Hipótese · Próximo · prioridade 1/3

Como mostrar incerteza, lacunas e pedidos.

- **Responsável:** A definir

##### Método modular de consultoria

`m-consult` · Método / playbook · **Desenhado** · Hipótese · Próximo · prioridade 1/3

Find → Expand: entradas, entregas e critérios de cada pacote.

- **Responsável:** A definir

##### Guia editorial

`m-editorial` · Método / playbook · **Possibilidade futura** · Hipótese · Agora · prioridade 1/3

Voz, pauta, consentimento, rótulos.

- **Responsável:** A definir

#### Ferramentas determinísticas

`int-tools` · Área · **Protótipo / código** · Evidência documental · Agora · prioridade 2/3

Código que calcula e verifica sem modelo de linguagem.

- **Responsável:** A definir

##### Pipeline 0.3

`tool-pipeline` · Ferramenta · **Protótipo / código** · Hipótese · Agora · prioridade 3/3

Do endereço ao relatório schema 1.1, com evidências e lacunas.

- **Evidências:**
  - [A] Mediana 1.121 ms frio / 454 ms quente. (piloto-03)
- **Responsável:** A definir

##### Motor de regras

`tool-rules` · Ferramenta · **Protótipo / código** · Hipótese · Agora · prioridade 3/3

Aplica o registro de regras; conclui só com regra revisada.

- **Responsável:** A definir

##### Calculadora financeira

`tool-finance` · Ferramenta · **Protótipo / código** · Hipótese · Agora · prioridade 2/3

Custo, espera e equilíbrio; sem inputs inventados.

- **Responsável:** A definir

##### catastro_acquire

`tool-catastro` · Ferramenta · **Protótipo / código** · Hipótese · Agora · prioridade 1/3

Aquisição com bytes brutos, sha256 e origem.

- **Responsável:** A definir

##### rebuild_census

`tool-census` · Ferramenta · **Protótipo / código** · Hipótese · Agora · prioridade 2/3

Reconstrói 2019/2024 a partir dos CSV (roda no Mac).

- **Responsável:** A definir

##### Indicadores geográficos

`tool-geo` · Ferramenta · **Protótipo / código** · Hipótese · Agora · prioridade 1/3

Distâncias e densidades para regras.

- **Responsável:** A definir

#### Automação

`int-auto` · Área · **Protótipo / código** · Evidência documental · Agora · prioridade 2/3

Coleta, atualização e produção repetível.

- **Responsável:** A definir

##### Ingestão com guarda

`auto-ingest` · Ferramenta · **Protótipo / código** · Hipótese · Agora · prioridade 1/3

Só fontes permitidas, com registro.

- **Responsável:** A definir

##### Atualização programada de fontes

`auto-refresh` · Ferramenta · **Possibilidade futura** · Hipótese · Próximo · prioridade 0/3

Censo, terraços, normas por data.

- **Responsável:** A definir

##### Vídeos gerados dos dados

`auto-films` · Ferramenta · **Protótipo / código** · Hipótese · Próximo · prioridade 0/3

Cenas e render a partir do censo.

- **Responsável:** A definir

##### Pauta automática

`auto-content` · Ferramenta · **Possibilidade futura** · Hipótese · Futuro · prioridade 0/3

Novas aberturas e mudanças de atividade viram sugestão de pauta.

- **Responsável:** A definir

#### Garantia de qualidade

`int-qa` · Área · **Protótipo / código** · Evidência documental · Agora · prioridade 2/3

Validadores, testes adversariais e portões.

- **Responsável:** A definir

##### Validador V1–V17

`qa-validators` · Ferramenta · **Protótipo / código** · Hipótese · Agora · prioridade 3/3

Esquema, fixtures fora de relatórios reais, afirmação normativa só com regra revisada.

- **Evidências:**
  - [A] run_tests 61/2/5 sem falhas; test_audit_0_3 18/18 (13/12). (piloto-03)
- **Responsável:** A definir

##### Validadores V18–V22

`qa-v18` · Ferramenta · **Desenhado** · Hipótese · Próximo · prioridade 2/3

Suporte semântico, tempo, unidade, direitos; fechar conflito exige nova evidência.

- **Responsável:** A definir

##### Testes adversariais e holdout selado

`qa-adversarial` · Ferramenta · **Desenhado** · Hipótese · Próximo · prioridade 2/3

Citações verdadeiras mas irrelevantes, casos inéditos fora dos prompts.

- **Responsável:** A definir

#### Revisão humana profissional

`int-review` · Área · **Desenhado** · Hipótese · Agora · prioridade 2/3

Quem assina o que a máquina não pode: nunca aprovação simulada.

- **Responsável:** A definir

##### Portões de revisão

`rev-humana` · Revisão humana · **Desenhado** · Hipótese · Agora · prioridade 3/3

Conclusões críticas só com aprovação humana registrada.

- **Responsável:** A definir

##### Fran: hospitality e F&B

`rev-fran` · Revisão humana · **Em uso interno** · Hipótese · Agora · prioridade 2/3

Experiência de setor; não assina método financeiro.

- **Responsável:** Fran

##### Técnico de licenças

`rev-tecnico` · Revisão humana · **Possibilidade futura** · Hipótese · Agora · prioridade 3/3

Revisa regras e visita locais. Em recrutamento.

- **Responsável:** A definir

##### Especialista financeiro

`rev-financeiro` · Revisão humana · **Possibilidade futura** · Hipótese · Próximo · prioridade 1/3

Revisa método e premissas. A nomear.

- **Responsável:** A definir

##### Jurista (AICAT e contratos)

`rev-juridico` · Revisão humana · **Possibilidade futura** · Hipótese · Agora · prioridade 3/3

Parecer de escopo pendente.

- **Responsável:** A definir

##### Elô: dados e UX

`rev-elo` · Revisão humana · **Em uso interno** · Hipótese · Agora · prioridade 2/3

Qualidade de dados, apresentação de incerteza.

- **Responsável:** Elô

## Ligações

| De | Tipo | Para | Como |
|---|---|---|---|
| Entrevistas com empreendedores | Alimenta | Free discovery | Quem vê a história pesquisa o próprio endereço |
| Histórias de bairro | Alimenta | Location & neighborhood intelligence | Histórias de bairro levam ao passaporte do bairro |
| Locais e traspasos selecionados | Alimenta | Free discovery | Local selecionado → análise grátis do endereço |
| Educação de negócios | Alimenta | Premium reports | Explica o que o relatório responde |
| Hospitality e excelência de serviço | Alimenta | Experience | Interesse por serviço vira diagnóstico |
| Novas aberturas | Alimenta | Rede de especialistas e parceiros | Quem fez a obra e a marca aparece com crédito |
| Free discovery | Converte | Premium reports | Grátis → relatório pago |
| Free discovery | Converte | Workspace & project management | Guardar o local cria o projeto |
| Premium reports | Encaminha | Validate | «Verificar antes de firmar» → acompanhamento humano |
| Premium reports | Encaminha | Rede de especialistas e parceiros | Expert Review com técnico parceiro |
| Market, regulatory & financial analysis | Encaminha | Acquire | Traspaso com dúvidas → due diligence |
| Workspace & project management | Encaminha | Clau 360 | Projeto grande → coordenação |
| Find | Depende de | Workspace & project management | Shortlist vive no workspace |
| Validate | Depende de | Premium reports | Consultor usa o relatório como base |
| Validate | Executa com | Rede de especialistas e parceiros | Visita e parecer técnico |
| Acquire | Executa com | Rede de especialistas e parceiros | Advogado e gestoría |
| Build | Executa com | Rede de especialistas e parceiros | Obra e fornecedores |
| Brand | Executa com | Rede de especialistas e parceiros | Criativos |
| Operate | Executa com | Rede de especialistas e parceiros | Talento e formação |
| Modos de atendimento | Depende de | Validate | Presencial e 1:1 são o diferencial do Validate |
| Grow | Gera conhecimento | Entrevistas com empreendedores | Cliente que abriu pode virar história (com consentimento) |
| Validate | Gera conhecimento | Bases de conhecimento | Casos e regras revisadas voltam à base |
| Rede de especialistas e parceiros | Gera conhecimento | Metodologias e playbooks | Especialistas escrevem playbooks com escopo e validade |
| Entrevistas com empreendedores | Gera conhecimento | Bases de conhecimento | Entrevistas alimentam o mapa de dores |
| Bases de conhecimento | Alimenta | Educação de negócios | O que a base sabe vira conteúdo educativo |
| Expand | Converte | Professional & expansion tools | Redes viram clientes Pro Expansion |
| Professional & expansion tools | Alimenta | Rede de especialistas e parceiros | Profissionais usuários viram parceiros |
| Formatos e canais | Depende de | Entrevistas com empreendedores |  |
| Talent mapping e recrutamento | Alimenta | Hospitality e excelência de serviço | teste |

## Jornada

### Entra pelo Editorial

Viu uma entrevista ou a história de um bairro

- **Descobrir:** Entrevistas com empreendedores, Histórias de bairro
- **Entender grátis:** Free discovery
- **Aprofundar:** Premium reports
- **Decidir com apoio:** Validate
- **Abrir:** Build, Operate
- **Operar e crescer:** Grow
- **Contar e devolver:** Entrevistas com empreendedores, Bases de conhecimento

### Entra pela Plataforma

Tem um endereço ou link de anúncio

- **Entender grátis:** Free discovery
- **Aprofundar:** Premium reports, Market, regulatory & financial analysis
- **Decidir com apoio:** Rede de especialistas e parceiros, Validate
- **Abrir:** Workspace & project management
- **Contar e devolver:** Novas aberturas

### Entra com um traspaso

Encontrou um negócio à venda

- **Entender grátis:** Free discovery
- **Aprofundar:** Market, regulatory & financial analysis
- **Decidir com apoio:** Acquire, Rede de especialistas e parceiros
- **Abrir:** Build
- **Operar e crescer:** Experience

### Entra pela Consultoria

Indicação ou contato direto, quer alguém ao lado

- **Descobrir:** Find, Modos de atendimento
- **Aprofundar:** Premium reports
- **Decidir com apoio:** Validate
- **Abrir:** Clau 360, Brand
- **Operar e crescer:** Operate, Experience
- **Contar e devolver:** Bases de conhecimento

### Negócio já aberto

Quer servir melhor, treinar equipe ou crescer

- **Descobrir:** Hospitality e excelência de serviço
- **Operar e crescer:** Experience, Operate, Grow
- **Contar e devolver:** Entrevistas com empreendedores

### Profissional ou rede

Técnico, agência ou franquia

- **Descobrir:** Professional & expansion tools
- **Aprofundar:** Market, regulatory & financial analysis
- **Decidir com apoio:** Expand
- **Contar e devolver:** Rede de especialistas e parceiros

## Modelo de negócio

| Pilar | Fluxo | Modelo | Quem paga | Preço (hipótese) | Estado |
|---|---|---|---|---|---|
| Clau Platform | Clau Explore | Gratuito | Ninguém | €0 | Protótipo / código |
| Clau Platform | Relatórios avulsos | Por relatório | Empreendedor | €49–€299 (conflito) | Desenhado |
| Clau Platform | Plus ou Project Pass | Assinatura / passe | Empreendedor com projeto | €29/mês ou €79/90 dias | Desenhado |
| Clau Platform | Clau Pro | Assinatura B2B | Técnicos, agências, redes | €79–€299/mês | Possibilidade futura |
| Clau Consulting | Packs modulares | Projeto | Empreendedor | €490–€2.990 por módulo | Desenhado |
| Clau Consulting | Clau 360 | Projeto coordenado | Empreendedor / investidor | desde €4.900 | Desenhado |
| Clau Consulting | Growth e Experience | Mensal / sprint | Negócio aberto | €390–€790/mês | Desenhado |
| Clau Consulting | Expert Review | Sob orçamento | Empreendedor | Ref. €400 (MIB) | Possibilidade futura |
| Clau Editorial | Audiência e confiança | Indireto | — | — | Desenhado |
| Clau Editorial | Patrocínio rotulado | Patrocínio | Marcas do setor | A definir | Possibilidade futura |
| Clau Editorial | Eventos | Ingresso / patrocínio | Comunidade, marcas | A definir | Possibilidade futura |
| Clau Intelligence | Licenciamento de dados | Licença / API | B2B | Sob orçamento | Possibilidade futura |

## Experimentos

### 24 entrevistas de pesquisa primária (Proposto)

- **Hipótese:** Risco pré-assinatura é prioritário.
- **Teste:** Amostra intencional: 6 com local em negociação, 4 traspaso, 3 sem local, 4 abriram recentemente, 3 desistiram/fecharam, 4 profissionais. Não apresentar a Clau na primeira metade.
- **Critério:** ≥6 de 10 candidatos relatam risco concreto recente e ação para resolvê-lo.
- **Áreas:** Premium reports, Validate, Dores de quem abre (20)

### 10 análises acompanhadas (Proposto)

- **Hipótese:** O relatório é útil.
- **Teste:** Análise de caso real com fontes e limitações, sem oferecer aprovação regulatória.
- **Critério:** ≥8 de 10 identificam corretamente próximos passos e lacunas.
- **Áreas:** Premium reports

### Oferta paga com escopo claro (Proposto)

- **Hipótese:** Há pagamento real.
- **Teste:** Oferecer relatório a 15 leads qualificados; comparar preços experimentais.
- **Critério:** ≥3 compras entre 15 ofertas qualificadas (amostra inicial).
- **Áreas:** Premium reports, Clau Consulting

### Canal de especialistas (Proposto)

- **Hipótese:** O canal de técnicos funciona.
- **Teste:** 3–5 parceiros revisam exemplos e orçamento.
- **Critério:** Escopo, responsabilidade, prazo e custo acordados.
- **Áreas:** Rede de especialistas e parceiros

### Mapa agrega valor? (Proposto)

- **Hipótese:** O mapa melhora a decisão.
- **Teste:** Tarefa de comparação com e sem mapa.
- **Critério:** Evidência observável de decisão melhor ou mais rápida.
- **Áreas:** Free discovery, Location & neighborhood intelligence

### Parecer jurídico de escopo (AICAT) (Pendente)

- **Hipótese:** Find, Acquire e due diligence podem ser oferecidos sem registro AICAT.
- **Teste:** Parecer específico para locais comerciais, traspasos, sourcing, due diligence e coordenação.
- **Critério:** Escopo permitido por escrito.
- **Áreas:** Acquire, Find, Locais e traspasos selecionados

### Diagnóstico + sprint de Experience (Pesquisa pendente)

- **Hipótese:** Há demanda por excelência de serviço.
- **Teste:** Entrevistas com proprietários, gestores e equipes; depois diagnóstico e sprint com 2–3 negócios.
- **Critério:** Compras reais, custo de entrega conhecido, satisfação de equipe e cliente.
- **Áreas:** Experience

### Piloto de conteúdo (Proposto)

- **Hipótese:** Conteúdo de cidade gera pedidos de análise.
- **Teste:** Uma série durante 4 semanas.
- **Critério:** Pedidos de análise qualificados (meta a definir após baseline).
- **Áreas:** Clau Editorial, Entrevistas com empreendedores

### Rede de agentes vs pipeline (A0/C/B) (Proposto)

- **Hipótese:** Agentes especializados acham mais fatos úteis sem erros críticos.
- **Teste:** A0 pipeline 0.3, C agente único, B rede; mesmos dados e orçamento; holdout selado; revisão cega.
- **Critério:** 0 erros críticos, sem regressão de cobertura, custo e tempo dentro do teto.
- **Áreas:** Agentes especializados, Pipeline 0.3, Testes adversariais e holdout selado

### Grátis → pago (Proposto)

- **Hipótese:** Parte de quem usa a análise grátis pede o relatório.
- **Teste:** Análise grátis com CTA de relatório concierge para leads reais.
- **Critério:** Taxa de pedido medida (meta após baseline).
- **Áreas:** Free discovery, Premium reports

### Editorial com valor próprio (Proposto)

- **Hipótese:** As pessoas seguem e partilham o conteúdo mesmo sem querer abrir já.
- **Teste:** 8 semanas, 1–2 séries; medir guardados, partilhas, respostas e pedidos de análise separados.
- **Critério:** Audiência que volta + ≥1 pedido qualificado por semana (a calibrar).
- **Áreas:** Clau Editorial, Entrevistas com empreendedores, Voz e independência editorial

### Valor do presencial (Proposto)

- **Hipótese:** Visita com o cliente muda a decisão mais do que o relatório sozinho.
- **Teste:** 3 casos Validate com e sem visita; entrevista depois.
- **Critério:** Cliente cita algo que só a visita revelou.
- **Áreas:** Modos de atendimento, Validate

### Teste novo (Proposto)

- **Hipótese:** h
- **Teste:** 
- **Critério:** 
- **Áreas:** 

## Fontes

- Clau — Documento Vivo (3.8 / 3.22) (10/12/2026)
- DV XIII — Planos, packs e monetização v0.1 (08/12/2026)
- DV XIV — Consultoria modular v0.2 (08/12/2026)
- DV v3.21 — Experience (proposta incubada) (10/12/2026)
- Como a Clau funciona e frentes de engajamento (doc) (10/12/2026)
- Clau Deep Research Barcelona (26 p., 35 fontes) (10/12/2026)
- Protótipos Clau V4.1–V4.7 (08–10/12/2026)
- Report First: o relatório padrão-ouro (10/12/2026)
- Piloto assistido 0.3 (RELATORIO-0.3.md) (13/12/2026)
- Expert Network: arquitetura multiagente 0.1 (13/12/2026)
- Parecer da Expert Network 0.1 e prompt 0.2 (13/12/2026)
- Bento board de marca (Claude Design) (10/12/2026)
- Pesquisa: anúncios de traspaso de outras plataformas (10/12/2026)
