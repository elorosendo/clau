# Contagem de palavras · V4.1 → V4.2

Medido em 09/12/2026 com Chrome headless (playwright-core), nos dois HTML: `clau-prototipo-v41.html` do kit (idêntico byte a byte à V4.1 publicada) e `clau-prototipo-v42.html`. Script: `tests/wordcount.mjs` (Home) e `tests/wc-routes.mjs` (telas internas). As mesmas regras valem para as duas versões.

## Regras

- Conta o texto dentro de `<main>`: títulos, parágrafos, listas, definições e texto de cards.
- Uma palavra é um trecho com pelo menos uma letra ou um número.
- **Fica fora**: cabeçalho, navegação e rodapé; campos e rótulos de formulário; ações curtas (links e botões de até 6 palavras; o texto de um card inteiro que é link conta); regiões `role=status` e `role=alert`; conteúdo `aria-hidden`; legendas de imagem («Imagen ilustrativa», «Ilustración»); notas de fonte e de dados («Censo municipal 2024…», «Fuente…», «Datos inventados…»); rótulos de tipo («Franquicia ficticia», «Dirección real · caso de estudio»).
- Notas de fonte ficam fora porque o brief pede para não cortar detalhes de segurança. Elas continuam em todas as telas.

## Home

| | V4.1 | V4.2 | Diferença |
|---|---:|---:|---:|
| **Palavras editoriais** | **467** | **151** | **−316 (−68 %)** |
| Palavras na primeira tela, 1440 × 900 | 140 | 16 | −124 |
| Palavras na primeira tela, 390 × 844 | 46 | 33 | −13 |
| Palavras na primeira tela, 320 × 568 | 30 | 14 | −16 |
| Altura da página, 1440 × 900 | 3.201 px | 2.926 px | −275 px |
| Altura da página, 390 × 844 | 5.411 px | 4.408 px | −1.003 px |
| Altura da página, 320 × 568 | 6.512 px | 5.452 px | −1.060 px |
| Fim do botão «Buscar», 1440 × 900 | 402 px | 373 px | acima da dobra (900) |
| Fim do botão «Buscar», 390 × 844 | 363 px | 317 px | acima da dobra (844) |
| Fim do botão «Buscar», 320 × 568 | 448 px | 332 px | acima da dobra (568) |
| Rolagem horizontal (3 tamanhos) | não | não | |

Cálculo: (151 − 467) ÷ 467 = −0,677 → **−68 %**. Meta do brief: cerca de −50 % (≤ 234 palavras).

### Por seção

| Seção V4.1 | Palavras | Seção V4.2 | Palavras |
|---|---:|---|---:|
| Hero «Tu próximo negocio empieza aquí.» | 30 | Hero | 10 |
| — | — | ¿Qué tienes en mente? | 4 |
| Explora Barcelona | 129 | Explora Barcelona. | 35 |
| Descubre oportunidades | 112 | Descubre posibilidades. | 70 |
| Lo que no ves en un anuncio | 84 | (removida; conteúdo no card do caso) | 0 |
| De una pregunta a una decisión (Así funciona) | 61 | Así funciona Clau. | 23 |
| Intelligence meets experience | 51 | Intelligence meets experience. | 9 |
| **Total** | **467** | | **151** |

As quatro intenções de «¿Qué tienes en mente?» são ações curtas e por isso quase não contam (só o título).

## Telas internas (1440 × 900; o texto é o mesmo no celular)

| Tela | V4.1 | V4.2 | Diferença |
|---|---:|---:|---:|
| Explorar → Barrios (sem a lista de 73 barrios, 636 palavras de dados nas duas) | 149 | 68 | −54 % |
| Perfil Vila de Gràcia | 431 | 315 | −27 % |
| Perfil el Clot | 472 | 358 | −24 % |
| Explorar → Locales | 139 | 80 | −42 % |
| Explorar → Franquicias | 124 | 112 | −10 % |
| Ficha Ejemplo A | 176 | 156 | −11 % |
| Servicios | 268 | 287 | +7 % (recebeu Diagnóstico / Validación / Ejecución da Home) |
| Pasaporte de Consell de Cent 621 (sem conceito) | 191 | 191 | 0 |

O passaporte não foi cortado de propósito: o brief pede para manter a hierarquia (resposta preliminar, risco, próximo passo, três perguntas) e os riscos críticos visíveis. O perfil do barrio perdeu as frases que se repetiam (cobertura do censo, «não são locais disponíveis», «sem demanda»); cada aviso aparece uma vez.

Números brutos: `docs/wc-home.json` e `docs/wc-routes.json`.
