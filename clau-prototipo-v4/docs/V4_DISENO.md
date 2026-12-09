# Clau V4 — Revisão do brief, sitemap, fluxos e wireframes

08/12/2026 · Base: protótipo V3.3 (mesmo motor, dados e estado) · Guia visual V2 Swiss Modular · Kit de ilustrações v1.0

Este documento foi escrito antes de editar o código, como pede a secção 14 do brief. Ele registra a leitura crítica do brief, o recorte P0 implementado e o desenho de cada tela.

## 1. Revisão do brief

**O que muda de verdade.** A Clau deixa de ser só «analise este endereço» e passa a ter três portas para a mesma inteligência: um bairro, um endereço ou um anúncio, mais a intenção em linguagem natural («quiero abrir una cafetería»). O passaporte continua o centro; bairros e franquias são contexto antes e depois dele.

**Conflitos com decisões anteriores (resolvidos a favor do brief V4, que é o mais recente):**

| Antes (V3.3) | V4 | Decisão neste protótipo |
|---|---|---|
| Menu só Servicios e Mis proyectos | Explorar / Analizar / Servicios / Mis proyectos | Segue o V4. Dados, metodologia, área profissional e monitor continuam no rodapé |
| Home pergunta endereço + conceito | Home com busca universal e descoberta | Segue o V4. O formulário da V3.3 passa para `#analizar`, sem perder nada |
| Exemplo de resposta calculado na Home | Não está nas secções da home V4 | Sai da Home; o caso Consell de Cent 621 vira card em «Locales para investigar» |
| «¿Puedes abrir tu negocio en este local?» | «Encuentra el lugar para tu próximo negocio.» | Segue o V4 na Home; a pergunta da V3.3 continua como título de `#analizar` |

**Riscos que o brief já reconhece e que o protótipo respeita:**
- *Anúncios.* Não há acesso à API do Idealista (só existe pedido de acesso). Uma página de Artifact também não pode chamar APIs externas. Por isso o fluxo de link **nunca lê o anúncio**: valida o link, diz que não conseguiu ler e pede os dados à pessoa. Nada de scraping, fotos ou descrições copiadas.
- *Intermediação.* Clau não publica anúncios nem negocia. «Locales para investigar» mostra casos de estudo, não oferta imobiliária. Find e Acquire continuam «bajo petición» e o brief pede revisão jurídica (AICAT) antes de comercializar.
- *Franquias.* Só três perfis fictícios, rotulados, com parâmetros ilustrativos do brief. Sem marcas, fees, territórios ou disponibilidade. Estado de compatibilidade com razões e lacunas, sem percentagem.
- *Bairros.* Só números observados no censo, com ano e cobertura. Nada de «melhor bairro», demanda ou ranking.

**Achado técnico novo (importante para P1).** Os agregados de bairro foram calculados sobre a cópia do censo que a página leva. Essa cópia tem 64.243 registros em 2024, contra 68.024 linhas do CSV: o build da V3.1 descarta linhas sem coordenadas e conta uma vez as linhas com a mesma rua, número e porta no mesmo ano. Os números de bairro e de mercado herdam essa limitação. Corrigir exige reprocessar os quatro CSV (estão no computador da Elô).

**Fora do P0 (fica para depois, como o brief prioriza):** mapa de bairros com limites reais, comparação de bairros, anúncios autorizados, catálogo de franquias verificado, «Locales similares», feeds/API, B2B, worker para o censo.

## 2. Sitemap

```
clau.  [Explorar] [Analizar] [Servicios] [Mis proyectos]          ← header (mobile: logo · Mis proyectos · Menú)
│
├── #inicio ............ Home: busca universal, Explora Barcelona, Locales para investigar, Así funciona, Intelligence meets experience
├── #explorar-barrios .. Explorar › Barrios (lista; filtro de concepto opcional)
├── #explorar-locales .. Explorar › Locales (casos de estudo, colar link, analisar endereço)
├── #explorar-franquicias Explorar › Franquicias (3 perfis fictícios)
├── #barrio-<slug> ..... Perfil de bairro (73 bairros com números observados; 4 em destaque)
├── #franquicia-<id> ... Ficha de franquia fictícia + compatibilidade com o local atual
├── #analizar .......... Endereço + atividade opcional (formulário da V3.3) · link · «Todavía no tengo local»
├── #importar .......... Colar link de anúncio → fallback manual
├── #idea .............. Definir qué local necesito (sem endereço; zona opcional)
├── #pasaporte[-grupo] . Location Passport (resposta, achado, riscos, próximo passo, 3 grupos, Qué podría ser, Franquicias)
├── #comprobar ......... Checklist com responsáveis e fontes
├── #servicios[-id] .... Serviços por necessidade; launch flag; relatório de exemplo
├── #proyecto .......... Mis proyectos: continuar, locais, bairros e franquias guardados, pendências
├── #comparar · #escenarios · #informe · #revision
└── rodapé: #datos (metodologia, fontes, API) · #pro · #pro-monitor · #servicios-proximamente
```

Rotas continuam em hash (sem novo router). Aliases: `#mis-proyectos` → `#proyecto`, `#metodologia` → `#datos`, `#explorar` → `#explorar-barrios`, `#local` → `#pasaporte`.

## 3. Fluxos das quatro entradas

```
Busca universal ─┬─ «Gràcia» ───────────────► bairro (la Vila de Gràcia) ─► Explorar locales / Definir qué local necesito / Guardar barrio
                 ├─ «Consell de Cent 621» ──► resolve_address ─► (porta opcional) ─► Passport
                 │                              └─ ambígua / sem locais / sem número ─► lista curta de opções
                 ├─ «https://www.idealista…» ► #importar ─► «No hemos podido leer el anuncio» ─► dados manuais
                 │                              └─ endereço ok ─► Passport com «Anuncio de origen»; só zona ─► perfil do bairro
                 ├─ «quiero abrir una cafetería en el Clot» ─► Explorar/bairro com filtro de conceito
                 └─ «quiero abrir una peluquería» ─► mantém «peluquería», explica o limite e oferece caminhos sem conceito
```

Se o censo ainda está carregando, uma busca de endereço mostra «Cargando el censo de Barcelona…» e continua quando ele termina (evento real, sem temporizador).

## 4. Wireframes (desktop 1440 / mobile 390)

**Home**
```
┌───────────────────────────────────────────────────────────────┐
│ clau.                 Explorar  Analizar  Servicios  Mis proy. │
├───────────────────────────────────────────────────────────────┤
│ Barcelona · locales en planta baja                [open-block] │
│ Encuentra el lugar para tu próximo negocio.                    │
│ Explora barrios, analiza locales y descubre qué necesitas...   │
│ [ Un barrio, una dirección o un enlace de Idealista… ][Buscar] │
│ Prueba: Gràcia · Consell de Cent 621 · Pegar enlace            │
├───────────────────────────────────────────────────────────────┤
│ Explora Barcelona                          Ver todos los barrios│
│ [Gràcia] [Sant Antoni] [el Clot] [el Poblenou]  (dados 2024)   │
├───────────────────────────────────────────────────────────────┤
│ Locales para investigar                                        │
│ [Consell de Cent 621 · caso real] [Mostra 14 · ficticio] [Pegar enlace] │
├───────────────────────────────────────────────────────────────┤
│ Así funciona Clau   [Tell us. amarelo][We investigate. lilás][Move forward. menta] │
├───────────────────────────────────────────────────────────────┤
│ ■ laranja  Intelligence meets experience.  Diagnóstico · Validación · Ejecución │
├───────────────────────────────────────────────────────────────┤
│ rodapé: fontes, cobertura, metodologia, privacidade, profissionais │
└───────────────────────────────────────────────────────────────┘
mobile: hero sem ilustração grande; busca dentro da primeira tela; cards empilhados
```

**Perfil de bairro**
```
Explorar › Barrios › la Vila de Gràcia
la Vila de Gràcia · distrito de Gràcia                  [urban-grid]
Síntese (gerada dos números, com ano e fonte)
[Guardar barrio]  [Explorar locales de este barrio | Definir qué local necesito]
Composición comercial 2024 (barras com número e %; texto, não só cor)
Evolución 2016–2024 (cada ano é uma foto; 2016 com taxonomia agregada)
Qué consultar antes de buscar (planos de usos por endereço; nada inventado)
Conceptos a investigar (oferta observada por conceito; sem demanda)
Locales y anuncios (diferença entre vazio no censo e anúncio disponível)
Franquicias de ejemplo (ficticias) · máx. 3
```

**Importar anúncio**
```
Pega el enlace de un anuncio  [ https://… ]  [Continuar]
→ «No hemos podido leer el anuncio. Confirma la dirección y añade los datos que conozcas.»
Dirección* · Alquiler €/mes · Superficie m² · Precio de traspaso € · Actividad que indica el anuncio · ¿Qué quieres abrir?
[Analizar con estos datos]   (link indisponível não bloqueia; nada do anúncio vira licença)
```

**Location Passport (V3.3 reorganizado)**
```
Explorar › el Clot › Consell de Cent 621
Consell de Cent 621 · concepto [select] · local [¿Sabes cuál es?] · Anuncio de origen (se houver)
[Respuesta preliminar] [Antes de firmar, comprueba 3 de 10]
[Lo que encontramos]   [Tu próximo paso: Ver qué necesito comprobar]
3 grupos: ¿Puedo abrir aquí? / ¿Tiene sentido aquí? / ¿Cuánto necesito?
Qué podría ser este local (até 3 conceitos, com motivo e restrição)
Franquicias que podrías explorar (ficticias, máx. 3, estado + razões + lacunas, «Ver requisitos»)
Preguntas · oferta discreta · Cómo lo sabemos
```

**Franquicia (ficha)**
```
Explorar › Franquicias › Ejemplo B · Panadería y café       FICTICIA
Inversión 100–160 mil € (incluye / no incluye) · Superficie 80–140 m² · Instalaciones · Territorio: sin confirmar
Compatibilidad con tu local: estado + criterio a criterio (superficie, actividad, instalaciones, presupuesto, territorio)
[Guardar franquicia]  Fuente futura: la franquiciadora. Nada aquí indica disponibilidad.
```

**Mis proyectos**
```
Lo más importante ahora [Continuar análisis]
Locales guardados · Barrios guardados · Franquicias guardadas · Comprobaciones pendientes
```

## 5. Regras de CTA
Uma ação laranja por estado: Home «Buscar»; Analizar «Ver análisis gratis»; Importar «Continuar» e depois «Analizar con estos datos»; Bairro «Explorar locales de este barrio» ou «Definir qué local necesito»; Passport «Ver qué necesito comprobar»; Franquicia nenhuma ação laranja (só «Ver requisitos» e «Guardar»); Mis proyectos «Continuar análisis».
