# Clau V4.3 · inventário de fontes, termos e o que é real, simulado ou não suportado

10/12/2026. Nenhuma integração em tempo real foi ativada. Tudo o que o mapa mostra vai embutido na página.

## Dados em uso

| Camada | Fonte | Licença / termos | Versão e cobertura | O que NÃO é |
|---|---|---|---|---|
| Limites de 73 bairros e 10 distritos | Ajuntament de Barcelona, CartoBCN «Unitats Administratives» (BCN_UNITATS_ADM), empacotado por `barcelona-atlas` 1.0.0 (npm, 2020, MIT) | Dados do Ajuntament (CC BY 4.0, atribuição «Ajuntament de Barcelona»); pacote MIT | Geometria das seções censitárias fundidas por BARRI/DISTRICTE, quantizada (≈1 m). Georreferenciada pela Clau: transformação afim recuperada com 1.019 pares de controle (centroide da seção censitária ↔ média UTM dos pontos do censo 2024), EPSG:25831 → WGS84 com proj4. Validação: 99,9 % dos 161.272 registros do censo caem dentro do polígono do próprio bairro. | Não é a versão mais recente publicada no Open Data BCN (o portal estava bloqueado na rede desta sessão). Os bairros de Barcelona não mudam desde 2009, mas a versão deve ser revalidada antes de produção. |
| Pontos comerciais | Cens de locals en planta baixa 2016, 2019, 2022, 2024 · Open Data BCN | CC BY 4.0 | Cidade inteira, cópia de 08/12/2026, 161.272 registros consolidados; o de 2024 foi revisado na rua entre 2023 e 2024 | Não são negócios abertos hoje, nem licenças, nem anúncios, nem imóveis físicos únicos verificados |
| Mapa | MapLibre GL JS 5.24.1 | BSD-3-Clause | Sem mapa base de terceiros: o fundo é desenhado com os próprios dados (pontos do censo + limites) | Não mostra nomes de ruas nem edifícios. A versão hospedada aceita um estilo vetorial licenciado via `VITE_MAP_STYLE` (créditos vêm do estilo) |
| Fotos documentais (4) | Wikimedia Commons: Joe Mabel (CC BY-SA 4.0), Julian Lupyan (CC0), Enric (CC BY 4.0), Pere López Brosa (CC BY-SA 4.0) | Licença conferida na página de cada arquivo em 10/12/2026 | Recortes 3:2 + WebP 480/960/1440; adaptações CC BY-SA compartilhadas pela mesma licença | Documentam o lugar na data da foto, não a situação comercial atual |
| Imagens ilustrativas (6) | Unsplash: Haberdoedas, Kouji Tsuru, Panos Katsigiannis, tommao wang, Antonio Araujo, Caroline Badran | Licença Unsplash (páginas marcadas «Free», não Unsplash+) | Mesmos recortes e tamanhos | Nunca um local, negócio ou franquia da Clau. Rótulo «Imagen ilustrativa». Antes de uso comercial: conferir direitos de imagem, marcas e imóveis visíveis (ex.: logotipos no balcão do café) |

## Fontes estudadas e NÃO incorporadas (estado «sin datos» na interface)

| Fonte | Mediria | Limite | Estado |
|---|---|---|---|
| TMB GTFS | Paradas, linhas, acessibilidade | Oferta de transporte, não volume de pedestres | Sem incorporar (P1) |
| Aforos de mobilidade BCN | Veículos e bicicletas em pontos de medição | Não conta pedestres; só pontos com equipamento | Sem incorporar (P1) |
| IMD ATM | Intensidade média diária por ponto | Não cobre todas as ruas | Sem incorporar |
| Estado do trânsito por trechos | Congestionamento | Congestionamento não é contagem de carros | Sem incorporar |
| INE renda por seção censal | Renda dos residentes | Não é consumo nem faturamento | Sem incorporar (P1) |
| TC Street, MyTraffic | Fluxo pedonal estimado | Método, erro, cobertura e licença por validar | Contato pendente (P2) |
| Google Places / Places Aggregate | Detalhes e contagens de negócios | Termos EEE desde 08/07/2025, retenção e mistura de dados restritas | Não usado. Nenhuma chave no HTML |

## Real, simulado, não suportado (V4.3)

- **Real:** limites oficiais, pontos e contagens do censo por camada/ano/bairro/raio, fotos documentais com crédito, a regra «conversão = clientes de equilíbrio ÷ passagens» (com o número que a pessoa conta).
- **Simulado / exemplo:** os mesmos da V4.2 (local fictício Carrer de la Mostra 14 e seu entorno, que nunca vai para o mapa real; franquias fictícias; hipóteses financeiras de exemplo).
- **Não suportado:** mapa base de ruas com nomes (sem fornecedor licenciado nesta versão), isócronas a pé, transporte, tráfego, pedestres, renda, aluguéis, licenças vigentes, comparação de bairros no mapa, vídeos.
