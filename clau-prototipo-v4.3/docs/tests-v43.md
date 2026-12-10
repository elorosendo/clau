# Clau V4.3 · testes

10/12/2026 · `node tests/e2e.mjs` sobre `clau-prototipo-v43.html` (Chrome headless; a parte V4.3 liga o WebGL por software com SwiftShader).

**Resultado: 353 de 353 verificações passam** (saída completa em `tests-v43-resultado.txt`): V4 92 · V4.1 58 · V4.2 41 · V3.3 119 · V4.3 43 (inclui «sin errores de consola» das partes).
Depois dessa rodada mudaram só dois detalhes visuais do mapa (opacidade do bairro selecionado com zoom alto e o painel volta ao topo ao tocar um ponto); a parte V4.3 foi rodada de novo: 43 de 43.

## Verificações da V4.2 adaptadas (marcadas `// V4.3:`)

1. Aviso de 2016 no perfil: o clique vai para o seletor de ano da «Composición comercial» (o mapa comercial tem o seu).
2–7. Imagens da Home: agora 10 (foto do hero + 4 bairros + 3 conceitos + 2 casos), WebP 3:2 960×640 embutidas; as ilustrativas dizem «Imagen genérica» no alt e «Imagen ilustrativa» no rótulo; as documentais mostram lugar, ano, autor e licença; só a foto do hero carrega de imediato; a de Consell de Cent 621 diz «no es este local».
8. Teclado: depois de «Pegar enlace» vem «Explorar en el mapa», depois as intenções.
9. Passaporte: «sin afirmar demanda» agora verifica o bloco «Movimiento y demanda» (Sin datos).
10. Entorno de Blai 47: mapa real (pontos = motor) ou, sem WebGL, o esquema.
11. Cabeçalho do barrio destacado: foto documental com crédito.

## Novas (parte E, 43)

Entrada pela Home; WebGL real e não SVG; atribuição CartoBCN / Open Data BCN CC BY 4.0; legenda com ano; o mapa diz o que não mostra.
Contagens = dados: pontos de 2024 (64.243) e 2019 (76.464) = soma dos 73 bairros; camada restauração e vazios = agregados; painel da Vila de Gràcia (6 números) = `barrios.json`.
Geometria: Consell de Cent 621 em el Clot, Plaça de la Virreina na Vila de Gràcia, Sagrada Família no seu bairro, a Rambla entre Raval e Gòtic, 73 polígonos.
Lista ↔ mapa, filtro de distrito, ficha do ponto («no es un negocio activo verificado») → «Analizar dirección» → passaporte → voltar com bairro e camada conservados; ir a um endereço; endereço fictício fora do mapa real.
Perfil do barrio: «Mapa comercial» com total = agregados, movimento «Sin datos», foto com crédito, ordem foto → mapa → detalhes.
Passaporte: pontos no mapa = recuento do motor a 200 m e a 100 m, raio rotulado «no a pie», conclusão e riscos antes do mapa, conversão só com conteo (e fórmula certa); local fictício só no esquema.
Créditos (10 imagens com licença), 11 ferramentas, nenhuma requisição externa além das fontes, 390 e 320 px sem scroll horizontal, teclado (mapa focável, lista com Enter), sem WebGL (aviso + lista dos 73; perfil mantém o resumo).

## Contagem de palavras da Home (mesma regra da V4.2)

151 palavras nos três tamanhos (igual à V4.2: legendas de foto não contam). Altura em 390×844: 4.445 px (V4.2: 4.408; +37 px do link «Explorar en el mapa»). «Buscar» termina em 317 px no celular e 373 px no desktop: acima da dobra.

## Não testado

Leitores de tela reais; GPUs reais e Safari/iOS (só Chrome com WebGL por software); desempenho em celulares lentos (o arquivo tem 7,9 MB).
