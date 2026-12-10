# Clau — Curadoria fotográfica V4.3

10/12/2026 · Urban Intelligence · Referências para a implementação

## Fotografias documentais de Barcelona

Abrir a página de cada fotografia e selecionar Original file ou uma resolução adequada. Créditos e licença devem acompanhar cada asset; alterações devem ser indicadas e adaptações CC BY-SA devem cumprir a cláusula de compartilhamento pela mesma licença. Estas fotos documentam locais reais na data da captura, não a situação comercial atual.

| Asset sugerido | Fonte / download | Autor | Licença |
|---|---|---|---|
| `barrio-gracia.webp` | [Plaça de la Virreina](https://commons.wikimedia.org/wiki/File:Esgl%C3%A9sia_de_Sant_Joan_de_Gr%C3%A0cia,_Barcelona,_Pla%C3%A7a_de_la_Virreina,_Barcelona.jpg) | Joe Mabel | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| `barrio-sant-antoni.webp` | [Mercat de Sant Antoni](https://commons.wikimedia.org/wiki/File:Mercat_de_Sant_Antoni,_Barcelona.jpg) | Julian Lupyan | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `barrio-el-clot.webp` | [Mercat del Clot](https://commons.wikimedia.org/wiki/File:159_Mercat_del_Clot_(Barcelona),_angle_nord-est.jpg) | Enric | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `barrio-poblenou.webp` | [Rambla del Poblenou](https://commons.wikimedia.org/wiki/File:Rambla_del_Poblenou_-_20240531_114056.jpg) | Pere López Brosa | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |

## Fotografia de referência: espaços e conceitos

As fotografias abaixo são referências genéricas, não representam os endereços, negócios ou franquias da Clau. As páginas foram identificadas como gratuitas no Unsplash; verificar [licença](https://unsplash.com/license), direitos de imagem, marcas, imóveis e demais direitos de terceiros antes de uso comercial. Não insinuar endosso ou parceria. Obter as imagens diretamente nas páginas, não reutilizar miniaturas de terceiros.

| Asset sugerido | Fonte | Uso |
|---|---|---|
| `concept-coffee.webp` | [Barista no balcão](https://unsplash.com/photos/barista-working-behind-a-coffee-shop-counter-jC_SGbAVGU8) | Cafeteria / pessoas |
| `space-storefront.webp` | [Fachada de cafeteria — Kouji Tsuru](https://unsplash.com/photos/a-store-front-with-a-window-that-has-a-coffee-shop-inside-of-it-jmuoZrIH70g) | Fachada ilustrativa; não é anúncio |
| `space-renovation.webp` | [Interior industrial vazio](https://unsplash.com/photos/empty-industrial-space-with-sunlight-streaming-through-windows-fdosDKSj0Uo) | Transformação / reforma |
| `concept-bakery.webp` | [Pães artesanais — tommao wang](https://unsplash.com/photos/assortment-of-artisanal-sourdough-breads-in-a-bakery-display-8tIB5BBc6fc) | Padaria |
| `concept-restaurant.webp` | [Restaurante — Antonio Araujo](https://unsplash.com/photos/cozy-restaurant-interior-with-tables-and-seating-yQYtdkKOLnQ) | Restauração |
| `concept-retail.webp` | [Boutique — Caroline Badran](https://unsplash.com/photos/a-boutique-clothing-store-interior-with-dresses-and-accessories-wNudbCFp78k) | Varejo |

## Implementação

- Hero: foto documental urbana em composição horizontal, sem prejudicar a busca.
- Cards de bairro: 3:2, imagem específica do lugar, foco em ruas e atividade urbana; Poblenou tem original vertical, adaptar crop com cuidado e registrar alteração.
- Conceitos: 4:3 ou 3:2, rótulo `Imagen ilustrativa`, não utilizar como fotografia de imóvel ou franquia específica.
- Exportar WebP em 480, 960 e 1440 px, preservar proporção, alt descritivo em espanhol, crédito e fonte acessíveis; lazy load abaixo da dobra. Não incluir imagem indisponível como se estivesse carregada; manter ilustração original como fallback.
- Manter V2 e usar os vetores para identidade, método e estados de análise.

**Limitação:** a curadoria é uma seleção nova de fontes, não a recuperação exata das imagens exibidas anteriormente no chat. O download binário das fotos falhou no ambiente. Este arquivo contém links, créditos e instruções, não arquivos de imagem locais. Nenhum asset foi incorporado ao site.
