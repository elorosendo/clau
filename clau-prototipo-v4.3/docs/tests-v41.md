# Clau V4.1 · relatório de testes

08/12/2026. Chrome headless (playwright-core) sobre o arquivo único, `file://`, num container Linux. Script: `tests/e2e.mjs`.

## Resultado

| Momento | Build | Suíte | Resultado |
|---|---|---|---|
| Antes de mexer | `clau-prototipo-v4.html` recebido no pack | V4 (89 V4 + 120 regressão V3.3) | **209 de 209** |
| Depois | `clau-prototipo-v41.html` | V4.1: parte A (92), parte C nova (57), parte B V3.3 (120) | **269 de 269** |

Nenhum erro de console nas duas rodadas. A parte B (V3.3, a partir de `#analizar`) não precisou de nenhuma mudança.

## Asserções da V4 que mudaram (marcadas `// V4.1:` no script)

A cobertura semântica foi mantida: cada verificação continua testando a mesma regra, só com o texto ou seletor novo.

| Verificação | V4 esperava | V4.1 espera | Por quê |
|---|---|---|---|
| Titular da Home | «Encuentra el lugar para tu próximo negocio.» | «Tu próximo negocio empieza aquí.» | texto do prompt V4.1 |
| Subtítulo | «Explora barrios, analiza locales y descubre qué necesitas para abrir» em `.hero4` | «Explora barrios, descubre oportunidades y analiza un local antes de decidir.» em `.hero41` | texto e classe novos |
| Placeholder | «Un barrio, una dirección o un enlace de Idealista…» | «¿Qué estás buscando?» | texto do prompt |
| Exemplos | Gràcia · Consell de Cent 621 · Pegar enlace | Sant Antoni · Consell de Cent 621 · frase com conceito; «Pegar enlace» testado nos atalhos (+1 verificação) | Gràcia agora é ambíguo; Pegar enlace virou atalho |
| Seções da Home | Locales para investigar, Así funciona, Intelligence meets experience | Explora Barcelona → Descubre oportunidades → Lo que no ves en un anuncio → Así funciona → Intelligence meets experience, **na ordem** | seções do prompt; agora a ordem também é verificada |
| Cifra do barrio | «Censo municipal 2024» | «En 2024, el censo anotó N locales…» | uma frase com ano e fonte por card |
| Ilustrações | ≥ 4 imagens do kit com alt vazio | ≥ 3 imagens do kit com alt vazio + geometria SVG com `aria-hidden` (+1 verificação) | cards de barrio usam a geometria |
| Mostra 14 fictício | /Ficticio/ | /Ficticio · demostración/ sem distinguir maiúsculas | o rótulo é exibido em versalete por CSS |
| Buscar «Gràcia» | abre a Vila de Gràcia | pergunta distrito ou barrio; escolher «la Vila de Gràcia» abre o perfil (+1 verificação) | regra do prompt: nunca escolher sozinho |
| Alias | «Conocido como Gràcia.» | «Conocido como Gràcia. No es todo el distrito…» | deixa claro que o barrio não é o distrito |

## Verificações novas da V4.1 (57)

| Pedido do prompt | Verificações |
|---|---|
| Autocompletar com teclado | combobox com `aria-expanded`; ↓ marca opção (`aria-activedescendant`); Enter abre; Escape fecha e depois limpa; botão limpar devolve o foco; foco visível; sem acentos («gracia»); barrio e distrito diferenciados |
| Busca no celular | lista cabe em 390 px; tocar abre o barrio; opções de Gràcia sem desbordar em 320 px |
| Lugares ambíguos | Les Corts pergunta; distrito escolhido filtra Explorar (5 barrios, estado, «Quitar filtros» → 73); concepto + zona ambígua pergunta «¿Dónde…?» e aplica o conceito ao barrio escolhido |
| Conceitos não suportados | «peluquería en el Clot» mantém o nome, não navega, não aplica outro conceito |
| Filtro de conceito antigo | aparece ao voltar à Home e sai com «Quitar» |
| Fallback manual de link | atalho «Pegar enlace»; «Añadir datos del anuncio»; o link sobrevive a recarregar; fica só no `sessionStorage`, nunca no projeto; é apagado depois da análise |
| Contexto entre barrio, franquia e projeto | a ficha diz com que local cruza; Analizar lembra a franquia; o passaporte a mostra primeiro e «Quitar» tira; a lista diz qual local usou; o barrio não cruza franquias com o local de outro projeto |
| Navegação, voltar, recarregar | texto da busca volta; filtro e posição de Explorar voltam (650 → 650 px); aba ativa com `aria-current` muda com a rota |
| Itens guardados | barrio guardado continua após recarregar; «Continuar análisis» é a única ação principal em Mis proyectos |
| Desconhecidos no cruzamento | «Información insuficiente» com «Falta saber», sem porcentagem |
| Evidência visível | três tipos de local rotulados; local real com fonte e data; gráfico do barrio com ano, base, cobertura e fonte |
| Estados | carga real com `role=status` e as 3 etapas do censo; movimento reduzido sem animação; franquia inexistente com saída; `#servicios-negocio` com a seção no topo |
| Larguras | sem rolagem horizontal: 320 px (11 telas), 390 px (3 telas novas; as outras 11 já na parte A), 820 px (11 telas), 1440 px (3 telas) |
| Contraste | 45 textos pequenos da Home ≥ 4,5:1 (WCAG AA) |

## Tempos (mediana de 3 visitas novas, mesmo container)

| | V4 | V4.1 |
|---|---|---|
| Home com titular visível | 804 ms | 631 ms |
| Tela que precisa do censo (`#proyecto`) pronta | 831 ms | 884 ms |

A V4.1 abre a Home um pouco antes. A tela com censo leva uns 50 ms a mais porque cada etapa agora é pintada antes do trabalho pesado (antes, a etapa «Leyendo» às vezes nem aparecia). São medições locais, não de rede: no Artifact, o download de ~4,1 MB vem antes.

## Limites

- Só Chrome. Safari e Firefox não foram testados.
- Acessibilidade verificada por atributos, foco e contraste calculado; sem leitor de tela real.
- O contraste foi medido nos textos pequenos da Home; as outras telas herdam as mesmas cores da V4.
