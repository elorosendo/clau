# Clau

**Ver online:** https://elorosendo.github.io/clau/ (abre a V4.2) · [todas as versões](https://elorosendo.github.io/clau/versiones.html)

Protótipos navegáveis da Clau («De la idea a la apertura»), Barcelona.

Cada versão fica numa pasta própria; as anteriores não são alteradas.

| Pasta | Versão | Observações |
|---|---|---|
| `clau-prototipo-v4.2/` | V4.2 (mais recente) | «Show more. Say less.» · 310 testes e2e |
| `clau-prototipo-v4.1/` | V4.1 | 269 testes |
| `clau-prototipo-v4/` | V4 | busca universal, bairros, franquias |
| `clau-prototipo-v3/` | V3 a V3.3 | censo de Barcelona embutido |
| `clau-prototipo/` | V1 e V2 | |
| `clau-demo-inteligencia/` | Demo de inteligência com dados reais | |
| `clau-ecosystem/` | The Ecosystem v1.0 (ferramenta interna) | Mapa vivo da empresa: 3 pilares + Clau Intelligence, 7 vistas · 57 testes e2e · [abrir](https://elorosendo.github.io/clau/clau-ecosystem/) |

Cada pasta de protótipo é um projeto React + TypeScript + Vite que gera um HTML único:

```
cd clau-prototipo-v4.2
npm install
npx tsc -b && npm run build
```

O HTML já compilado de cada versão está na própria pasta (por exemplo `clau-prototipo-v4.2/clau-prototipo-v42.html`) e abre direto no navegador.
