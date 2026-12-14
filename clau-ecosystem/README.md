# Clau — The Ecosystem v1.0 (13/12/2026)

Mapa vivo interno da empresa: três pilares (01 Clau Platform, 02 Clau Consulting, 03 Clau Editorial) sobre a fundação Clau Intelligence. Evolução do Opportunity Map v1.0, que ficou intacto (cópia da base em `data/opportunity-map-v1.json`) (as 36 oportunidades antigas estão ligadas às fichas pelo campo `legacy`).

- **Artifact:** https://claude.ai/artifact/9iqzo1NLVhBa5wa5FCjveU (capabilities `artifact` + `downloads`)
- **No GitHub Pages:** https://elorosendo.github.io/clau/clau-ecosystem/ (depois do merge em `main`)
- **HTML avulso:** `clau-ecosystem.html` (igual a `index.html`; abre offline, só a fonte Inter vem de fora)

## Vistas
Ecossistema (pilares → áreas → componentes, ou árvore completa) · Conexões (ciclo de valor + grafo + lista) · Jornada (6 portas de entrada × 7 etapas) · Modelo de negócio (papel de cada pilar, 12 fluxos de receita, conflitos, hipóteses por área) · Foco (Agora/Próximo/Futuro/Em investigação, arrastar, estrelas) · Conhecimento & Agentes (matriz Intelligence × áreas, clicável) · Evidências & Experimentos (12 experimentos, evidências A/B/C/H, fontes).

## Existe hoje ou é futuro?
Cada nó tem `reality` (Em uso interno · Protótipo/código · Desenhado · Possibilidade futura) separado de `maturity` (validação). Protótipo não é evidência de mercado. Legenda no topo filtra todas as vistas.

## Edição
Ficha com todos os campos (propósito, público, oportunidades, ofertas, dependências, estado, evidências, receita, responsáveis, próximos passos, notas), adicionar dentro, mover de pai, subir/descer, excluir, ligar, desfazer (Ctrl+Z). Edições ficam no navegador (`localStorage` `clau-eco/1`) até alguém clicar **Publicar para o time** (só aparece dentro do Artifact; no GitHub Pages use Exportar/Importar JSON), que grava uma nova versão com o estado embutido (rev+1). Exportar JSON / Markdown, importar JSON (valida schema), restaurar versão publicada.

## Modelo de dados (`data/ecosystem.json`, schema `clau.ecosystem/1`)
`meta`, `vocab`, `nodes[]` {id, parent, type, name, line, purpose, audience, opportunities, offers, dependencies, reality, maturity, horizon, priority 0–3, evidence[{cls,text,src}], revenue, owner, responsibilities, next, notes, legacy, icon, color, order}, `links[]` {id, from, to, kind: alimenta|converte|encaminha|executa|gera|depende|suporta, label, state}, `journey` {stages, paths}, `streams`, `roles`, `experiments`, `sources`, `legacy`, `log`.

## Construir e testar
`python3 -I tools/build.py` → `dist/clau-ecosystem.html` (copiar para `index.html` e `clau-ecosystem.html`). Base editável em `tools/build_data.py` (checa IDs e referências).
`node tests/e2e.cjs dist/clau-ecosystem.html capturas` → 57/57 (13/12), resultado em `tests-resultado.json`, capturas desktop e 390 px.

## Limites
- O brief detalhado citado no pedido não veio anexado: a especificação usada foi o texto do pedido.
- Preços, receitas, horizontes e jornadas são hipóteses dos documentos; nada validado com clientes. Responsáveis «A definir».
- Agentes aparecem como desenho (Expert Network 0.1) ou possibilidade; nenhum foi implementado. Site público não foi tocado.
- Arrastar não funciona no toque (usar «Mover para»). Testado só em Chromium.
