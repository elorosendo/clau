# Clau V4.1 — Auditoria da V4, sitemap e wireframes

08/12/2026 · Antes de editar. Base: `clau-prototipo-v4.zip` (idêntico ao publicado no Artifact «Clau V4»; MD5 conferido). Prompt: `Clau_Prompt_V4_1.md` (Documento Vivo, parte XXV). Referências: IMG_7640–7643.

## 1. Auditoria da V4 (o que está, o que atrapalha)

Testes da V4 rodados de novo sobre o HTML recebido, antes de mexer: resultado em `docs/tests-v41.md` (seção «Antes»).

| Área | Hoje (V4) | Problema para a descoberta | V4.1 |
|---|---|---|---|
| Hero | Título longo, busca, ilustração amarela grande | No celular a busca cai abaixo de 1/2 tela e o placeholder corta («Un barrio, una dirección o un…») | Título curto, busca em largura total, placeholder «¿Qué estás buscando?», atalhos Barrio / Dirección / Pegar enlace; arte = grade neutra com um bloco laranja, depois da busca no celular |
| Busca | Classifica bem; sugestões só com mouse | Sem teclado (setas, Enter, Esc), sem botão limpar, «Gràcia» abre direto la Vila de Gràcia (confunde distrito e bairro), filtro de conceito antigo continua valendo sem aviso, consulta se perde ao voltar, link importado se perde ao recarregar | Combobox acessível, limpar, ambiguidade distrito/bairro com opções, aviso visível do conceito ativo com «Quitar», consulta guardada na sessão, link guardado na sessão (nunca na URL) |
| Bairros na Home | Cartão = tabela de 3 números | Parece planilha; nada convida a entrar | Cartão visual reutilizável: arte geométrica original rotulada «Ilustración», nome, distrito, um dado observável, «Explorar barrio». Números vão para o perfil |
| Locais | 2 casos + cartão de link, sem tipo visual | Caso real e exemplo fictício parecem iguais; não diz fonte/data | Cartões com tipo explícito (Dirección real · caso de estudio / Ficticio · demostración / Anuncio autorizado: aún no hay), características, fonte e data, um insight, «Analizar local» |
| Narrativa | Serviços aparecem antes de qualquer demonstração de inteligência | Falta o «uau» antes do pedido | Nova faixa «Lo que no ves en un anuncio» com o caso Consell de Cent 621: o que se observou, o que não se sabe, próximo passo |
| Así funciona / consultoria | Cartões coloridos sem numeração; bloco laranja inteiro | Diferente das referências | «De una pregunta a una decisión.» + 01/02/03 How it works; cabeçalho laranja separado + três cartões off-white numerados |
| Explorar | Abas sem estado ativo forte; filtros se perdem; rolagem volta ao topo | Voltar de um bairro perde o lugar na lista de 73 | Abas com estado ativo, filtros guardados na sessão, rolagem restaurada ao voltar |
| Franquias | Lista mostra cruzamento com o local do projeto, sem dizer qual | Risco de avaliar uma franquia com um local de outro contexto | Cartões visuais só com requisitos; o cruzamento aparece na ficha e no passaporte, sempre nomeando o local; «Probar con otro local» leva a franquia como contexto |
| Passaporte | Ordem certa | Vindo de uma franquia, não diz qual estava sendo testada | Franquia em foco aparece primeiro e marcada «La que estás mirando» |
| Mis proyectos | CTA principal muda conforme o passo | Prompt pede «Continuar análisis» como ação principal | «Continuar análisis» principal; o passo mais importante fica como texto; comparar e guardar secundários |
| Carregamento | Texto «Cargando el censo…» | Sem sensação de investigação | Grade lilás com etapas reais do carregamento (descomprimir, ler, indexar); sem temporizador falso; sem animação com reduced motion |
| Serviços | Catálogo de lançamento correto | Quem já tem negócio não encontra caminho | Linha discreta «¿Ya tienes un negocio?» na Home e um bloco curto em Servicios, honesto sobre o que está em preparação |

Mantido sem mudança: motor, regras, censo, simulador, cenários, exportação, revisão técnica, catálogo de lançamento, rotas e apelidos.

## 2. Sitemap (inalterado nas rotas; muda o conteúdo)

```
#inicio  Home: hero+busca · Explora Barcelona · Descubre oportunidades · Lo que no ves en un anuncio · Así funciona · Intelligence meets experience · pie
#explorar-barrios | -locales | -franquicias   (abas, filtros de distrito e conceito)
  #barrio-<slug>      perfil (73)
  #franquicia-<id>    ficha (3 fictícias) → «Probar con otro local» → #analizar com a franquia em foco
#analizar            formulário endereço + conceito (V3.3)
#importar            Pegar enlace → «Añadir datos del anuncio»
#pasaporte(-grupo)   análise · alternativas · franquias (a em foco primeiro)
#comprobar, #escenarios, #comparar, #informe, #idea, #revision
#servicios(-id), #planes-id
#proyecto            Mis proyectos: Continuar análisis · locais, bairros, franquias guardados
#datos, #pro, #pro-monitor (pie)
```

## 3. Wireframes

### Home · celular 390

```
[clau.]            [Mis proyectos] [Menú]
INTELIGENCIA PARA TU PRÓXIMO NEGOCIO
Tu próximo negocio
empieza aquí.
Explora barrios, descubre oportunidades…
[ ¿Qué estás buscando?          (x) ]
[            Buscar              ]      ← laranja, largura total
(Barrio) (Dirección) (Pegar enlace)     ← atalhos
Prueba: Gràcia · Consell de Cent 621 · Quiero abrir una cafetería
▦▦▣▦▦  (faixa da grade, um bloco laranja)   ← depois da busca
— Explora Barcelona —        Ver todos
[arte][Vila de Gràcia · Gràcia ] [arte][Sant Antoni · Eixample]
[arte][el Clot · Sant Martí    ] [arte][el Poblenou · Sant Martí]
— Descubre oportunidades —
[DIRECCIÓN REAL · CASO DE ESTUDIO] Consell de Cent 621 …  Analizar local
[FICTICIO · DEMOSTRACIÓN] Carrer de la Mostra 14 …       Analizar local
[ANUNCIOS AUTORIZADOS: aún no hay] Añadir datos de un anuncio
— Lo que no ves en un anuncio — (observado / no sabemos / siguiente paso)
— De una pregunta a una decisión — 01 Tell us · 02 We investigate · 03 Move forward
— [Intelligence meets experience.]  01 Diagnóstico · 02 Validación · 03 Ejecución
¿Ya tienes un negocio? Ver qué podemos hacer hoy
```

### Home · desktop 1440

```
[clau.]                         Explorar  Analizar  Servicios  Mis proyectos
INTELIGENCIA…                                   ┌──────────────────────┐
Tu próximo negocio empieza aquí.                │ ▦ ▦ ▦ ▦ ▦            │
Explora barrios, descubre…                      │ ▦ ▦ ▣ ▦ ▦  (neutra,  │
[ ¿Qué estás buscando?                (x) ][Buscar]   │  1 bloco laranja)    │
(Barrio) (Dirección) (Pegar enlace) · Prueba: …  └──────────────────────┘
Explora Barcelona: 4 cartões visuais em linha
Descubre oportunidades: 3 cartões | Lo que no ves en un anuncio: faixa de 3 colunas
Así funciona (3 cores) | Intelligence meets experience (cabeçalho laranja + 3 off-white)
```

### Busca aberta (teclado)

```
[ grà|                                (x) ][Buscar]
┌ Barrios ─────────────────────────────┐
│▶ la Vila de Gràcia      Barrio · Gràcia │  ← ↑/↓ move, Enter abre, Esc fecha
│  el Camp d'en Grassot i Gràcia Nova  …  │
├ Distritos ───────────────────────────┤
│  Gràcia                  Distrito · 5 barrios │
└──────────────────────────────────────┘
Buscando para: Cafetería sin cocina caliente  [Quitar]   ← só se houver filtro ativo
```

«Gràcia» + Enter → «Gràcia es un distrito y también el nombre de un barrio. ¿Qué quieres explorar?» [la Vila de Gràcia (barrio)] [el Camp d'en Grassot…] [el Coll] [la Salut] [Vallcarca…].

### Explorar · bairros

```
Explorar   [Barrios] Locales  Franquicias        Qué quieres abrir: [▼]
Para empezar: 4 cartões visuais
Todos los barrios (73)  [Filtrar por nombre] [Distrito ▼]   ← guardados na sessão
lista compacta…                                         ← rolagem restaurada ao voltar
```

### Perfil de bairro (topo)

```
Explorar › Barrios › la Vila de Gràcia
Barrio · distrito de Gràcia (5 barrios) · Barcelona
la Vila de Gràcia
Síntese do censo 2024 (ano, base, fonte)
[Definir qué local necesito]  [Guardar barrio]
Composição (ano · base N registros · cobertura · fonte) …
```

### Franquia → local

```
Ejemplo C · Fast casual con cocina   [Franquicia ficticia]
¿Encaja con tu local?  Local seleccionado: Carrer de la Mostra 14 (ficticio)
  5 critérios · estado · lacunas
[Probar con otro local]  [Guardar franquicia]
```

### Mis proyectos

```
Mis proyectos / nome
Consell de Cent 621 · cafetería
Lo más importante ahora: Pide tres documentos al propietario
[Continuar análisis]  Comparar con otro local · Guardar análisis
Locales · Barrios · Franquicias guardados · Comprobaciones pendientes
```

## 4. Regras

- Um CTA laranja por contexto: Home = Buscar; bairro = Explorar locales / Definir qué local; passaporte = próximo passo; Mis proyectos = Continuar análisis.
- Arte geométrica sempre original, decorativa (`aria-hidden`) e rotulada «Ilustración» quando ocupa o lugar de uma foto.
- Nenhum número novo: tudo vem do censo e do motor que já existem.
