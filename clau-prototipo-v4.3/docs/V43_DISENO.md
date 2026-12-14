# Clau V4.3 · Urban Intelligence · decisões de implementação

10/12/2026 · a partir de `Clau_Brief_V4_3_Urban_Intelligence.md` e `Clau_Fotografia_V4_3.md` (Documento Vivo, partes XXXII e XXXIII). Base: código da V4.2 (não alterado na pasta dela). Escopo executado: **P0 do brief** + o estado explícito «sin datos» de P1 e a conversão necessária só com conteúdo da pessoa.

## O que mudou

1. **Explorar > Barrios > Lista / Mapa** (`#explorar-mapa`). Mesmos filtros (nome, distrito) guardados na sessão, mais capa e ano. Desktop: mapa + painel lateral com a lista dos 73 bairros e os números da capa. Celular: mapa em tela própria (≥ 300 px), painel e lista abaixo. Tocar um bairro → resumo com seis números do censo e «Ver barrio». Tocar um ponto → ficha compacta («no es un negocio activo verificado») e «Analizar dirección». «Ir a una dirección» coloca um marcador (endereço fictício não vai para o mapa real).
2. **Camadas iniciais** (`src/data/layers.ts`): Restauración y bares · Degustación y panaderías · Comercio y servicios · Locales vacíos · Solo límites. Uma de cada vez. O censo não tem «cafetería»: a camada diz isso em vez de inventar uma categoria.
3. **Perfil do bairro**: foto documental + nome + uma síntese; depois «Mapa comercial» (capa, ano, resumo de oferta, movimento e acessibilidade como «Sin datos»), depois evolução, composição, normas, locais e franquias. «Explorar mapa» leva à mesma seleção.
4. **Passaporte do local**: conclusão, riscos e próximo passo continuam antes de tudo. Dentro de «¿Tiene sentido aquí?» o esquema SVG virou mapa real com o raio geométrico tracejado, competidores, complementares, vazios e outros, coloridos pelo próprio motor (`analyze_catchment_area`). Mudar ano ou raio muda mapa e números juntos. Abaixo, «Movimiento y demanda»: sem dados para pedestres, transporte, tráfego e renda; a conversão necessária só aparece quando a pessoa digita a sua contagem.
5. **Home**: busca continua protagonista; novo link secundário «Explorar en el mapa»; a ilustração do hero virou a foto da Rambla del Poblenou com os blocos Clau como assinatura. Barrios com fotos documentais (lugar, ano, autor, licença na própria imagem); franquias e casos com imagens ilustrativas rotuladas. No celular a foto do hero continua oculta para a busca ficar acima da dobra.
6. **Metodología** (`#datos`): fontes novas, tabela de mobilidade «sin datos», créditos das 10 imagens e 11 ferramentas (5 novas em `src/engine/geotools.ts`).

## Decisões e porquês

- **Sem tiles de terceiros por padrão.** O visor de Artifacts bloqueia requisições externas, o HTML precisa funcionar offline e o brief pede não depender dos servidores OSM públicos. O fundo é feito de dados reais: os ~64 mil locais de cada ano desenham as ruas. A versão hospedada aceita `VITE_MAP_STYLE` com um fornecedor licenciado.
- **Contagens nunca vêm do mapa.** `data-points`/`data-fabric` e o painel usam os registros; os testes comparam com `barrios.json` (agregados publicados) e com o motor.
- **Raio continua 25–200 m.** O índice espacial (`near`, células ±2) só é exato até ~220 m; não foi ampliado.
- **Contagens por bairro usam o rótulo do bairro no censo** (como o motor), não o polígono. 0,1 % dos pontos ficam a poucos metros fora do polígono do próprio bairro (eixo da rua).
- **Sem rótulos de texto no mapa**: glifos precisariam de servidor externo. Nome do bairro aparece no tooltip e no painel; a lista é a alternativa acessível.
- **Foto do Poblenou aparece duas vezes na Home** (hero e card). A curadoria trouxe só quatro fotos de bairro; preferimos repetir uma foto real a usar uma genérica como prova de lugar.

## Pendências (P1/P2, não iniciadas)

Mapa base licenciado e build hospedado em HTTPS; transporte TMB e aforos oficiais com fonte/versão; piloto de contagem manual de pedestres; renda INE como contexto; isócronas a pé com serviço de rotas; comparação de áreas no mapa; vídeos opcionais.
