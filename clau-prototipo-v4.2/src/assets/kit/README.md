# Clau — Illustration Kit v1.0

18 ilustrações vetoriais originais, baseadas na Parte XVII do documento vivo (linguagem gráfica) e na guia V2 Swiss Modular. Formas geométricas, sem texto desenhado, fundos transparentes, `viewBox="0 0 256 256"`. PNGs transparentes de 512 × 512 px. Os padrões também têm transparência e podem repetir.

## Uso no site

Use SVG como formato principal (nítido, leve e responsivo). Use PNG quando o ambiente não aceitar SVG. O manifest contém caminhos, texto alternativo em espanhol e fundo recomendado. Os fundos da prévia são sugestões, não fazem parte dos SVGs.

Priorizar o produto calmo da auditoria V3.3: uma ilustração por seção, preferencialmente na home ou em estados vazios; cards de serviços em 64–120 px; ilustrações explicativas de 80–160 px; hero de 160–320 px. Evitar ilustrações em todos os cards de dados e padrões atrás de texto. Para decoração redundante, `alt=""`; para ilustração informativa, use descrição apropriada. As formas de marca não indicam risco, sucesso ou autorização. Diagramas conceituais não são dados reais.

```html
<img src="01-packs/svg/find.svg" width="96" height="96" alt="" decoding="async">
```

```css
.clau-pattern {
  background-color: #FF5B2E;
  background-image: url("05-padroes/svg/barcelona-tile.svg");
  background-size: 128px 128px;
  background-repeat: repeat;
}
```

## Inventário

| Grupo | Asset | Uso | Fundo sugerido |
|---|---|---|---|
| 01-packs | `find` | Card Find, localização e descoberta. | `#F2E443` |
| 01-packs | `acquire` | Card Acquire, compra e regularização. | `#FF5B2E` |
| 01-packs | `build` | Card Build, adaptação e reforma. | `#DCE5D8` |
| 01-packs | `operate` | Card Operate, gestão e operação; gráfico decorativo, não dados. | `#8E8A1E` |
| 01-packs | `brand` | Card Brand, identidade e posicionamento. | `#BDB6F2` |
| 01-packs | `clau-360` | Card 360, coordenação integrada. | `#FAF8F4` |
| 02-marca | `open-block` | Hero, campanha, assinatura gráfica exploratória; não é logotipo definitivo. | `#F2E443` |
| 02-marca | `intelligence-layers` | Hero Intelligence, metodologia; usar uma ilustração por seção. | `#BDB6F2` |
| 02-marca | `urban-grid` | Hero e comunicação institucional. | `#EEEAE2` |
| 03-produto | `license-documents` | Licenças, documentos necessários; sem símbolo de aprovação. | `#DCE5D8` |
| 03-produto | `technical-feasibility` | Viabilidade técnica; esquema ilustrativo, não solução de engenharia. | `#DCE5D8` |
| 03-produto | `location-history` | Histórico comercial; sem inferir atividade contínua. | `#EEEAE2` |
| 03-produto | `market-context` | Mercado e concorrência; não é mapa real nem demonstra demanda. | `#F2E443` |
| 03-produto | `financial-simulator` | Simulador de investimento e ponto de equilíbrio. | `#BDB6F2` |
| 04-estados | `empty-project` | Estado vazio: nenhum projeto salvo; acompanhado de CTA textual. | `#EEEAE2` |
| 04-estados | `missing-evidence` | Dados pendentes ou cobertura insuficiente; não implica erro nem licença rejeitada. | `#EEEAE2` |
| 05-padroes | `barcelona-tile` | Textura de marca, capas e áreas decorativas; evitar em texto. | `#FF5B2E` |
| 05-padroes | `open-doors-tile` | Textura de marca, separadores e fundos decorativos. | `#BDB6F2` |

## Limites

Não é uma nova identidade nem um logotipo final. Sem fontes externas, sem dependências e sem fotografias. As ilustrações são propostas de marca e não foram testadas em todas as telas do protótipo. A prévia usa cores da V2 para mostrar opções de aplicação, não para sugerir usar todas simultaneamente.
