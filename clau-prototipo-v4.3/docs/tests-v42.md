# Clau V4.2 · relatório de testes

09/12/2026. Chrome headless (playwright-core) sobre o arquivo único, `file://`, num container Linux. Script: `tests/e2e.mjs`. Saída completa: `docs/tests-v42-resultado.txt`.

## Resultado

| Momento | Build | Suíte | Resultado |
|---|---|---|---|
| Antes de mexer | `clau-prototipo-v41.html` do kit (MD5 idêntico à V4.1 publicada) | V4.1 | **269 de 269** (rodada da V4.1 em 08/12, reaproveitada porque o arquivo é o mesmo byte a byte) |
| Depois | `clau-prototipo-v42.html` | parte A V4 (92) + parte C V4.1 (58) + parte D V4.2 nova (40) + parte B V3.3 (120) | **310 de 310** |

Nenhum erro de console. A parte B (V3.3: passaporte, finanças, cenários, comparação, exportações, revisão, celular 390 e 320, teclado) não precisou de nenhuma mudança.

Durante o trabalho a suíte pegou duas regressões minhas ao encurtar o perfil do barrio: a legenda do gráfico tinha perdido «base» e «cobertura» (regra da V4.1) e a frase «64.243 de las 68.024» (regra da V4). As duas voltaram, agora uma vez só, na legenda do gráfico, e a suíte passou inteira de novo.

## Asserções antigas que mudaram (marcadas `// V4.2:` no script)

Cada verificação continua testando a mesma regra, com o texto ou seletor novo.

| Verificação | V4.1 esperava | V4.2 espera | Por quê |
|---|---|---|---|
| Subtítulo | «Explora barrios, descubre oportunidades…» em `.hero41` | «Explora barrios, locales y franquicias.» em `.hero42` | texto do brief |
| Exemplos de busca | linha `.us-ex` sob o campo | sem `.us-ex`; Sant Antoni, Consell de Cent 621 e «cafetería en el Clot» no autocompletar, rótulo «Prueba con» | brief: exemplos vão para o autocompletar |
| Seções da Home, em ordem | Explora → Descubre oportunidades → Lo que no ves → Así funciona → Intelligence | ¿Qué tienes en mente? → Explora Barcelona → Descubre posibilidades → Así funciona Clau → Intelligence meets experience | hierarquia do brief |
| Diagnóstico / Validación / Ejecución | na Home | ausentes da Home; presentes em Servicios (parte D) | brief: ficam em Servicios |
| Ranking | «no un ranking» presente | nenhuma palavra de ranking ou demanda na Home | aviso repetido removido; a regra continua testada aqui e no barrio |
| Cifra do card de barrio | «En 2024, el censo anotó N locales…» | «N locales de restauración y bares» + «Censo municipal 2024» | um dado + ano e fonte |
| Ilustrações do kit | ≥ 3 com alt vazio + geometria SVG | ≥ 3 com alt vazio; imagens novas testadas à parte (parte D) | cards de barrio destacado usam imagem ilustrativa |
| Três tipos de local | na Home | Home: real e fictício, sem card de anúncios; Explorar › Locales: os três (+1 verificação) | cc621 uma vez só na Home |
| Caminho para quem já tem negócio | link em `.ix41` | intenção «Mejorar mi negocio» em `.intents` | nova seção do brief |
| Contraste | seletores da Home V4.1 | seletores da Home V4.2 (`.hero42 p`, `.intents a`, `.img-cap`, `.src-note`, `.lx-unk`, `.bx-fact`, `.sub-h`…) | elementos novos |

## Verificações novas da V4.2 (40)

| Pedido do brief | Verificações |
|---|---|
| Busca acima da dobra | campo e «Buscar» visíveis sem rolar em 1440 × 900 (fim em 373 px), 390 × 844 (317 px) e 320 × 568 (332 px) |
| ≈ −50 % de palavras | 151 palavras editoriais contra 467 nos três tamanhos (o teste falha acima de 234) |
| Sem rolagem horizontal | 1440, 390, 320 e 820 px |
| Imagens | 9 na Home; carregadas a 1200 × 800; embutidas (data:image/webp, sem URL remota); `width`/`height`; alt do manifesto; legenda «Imagen ilustrativa»; `loading="lazy"`; cc621 diz «no es este local»; a imagem do comércio independente não cria franquia |
| cc621 uma vez | uma ocorrência na Home |
| ¿Qué tienes en mente? | 4 entradas; cada uma abre a rota certa sem pedir endereço; Tab chega nelas com foco visível |
| Bloco laranja | título e frase do brief; «Ver servicios» leva a Diagnóstico / Validación / Ejecución; o que não existe continua «en preparación» |
| Jornada | El Clot (imagem na cabeça) → Explorar locales → cc621 → passaporte com resposta preliminar → trocar o conceito atualiza a resposta, riscos críticos visíveis → voltar → franquia fictícia com imagem → guardar → recarregar → Mis proyectos |
| Barrio sem imagem própria | geometria rotulada «Ilustración», não uma foto genérica |
| Negócio existente | «Mejorar mi negocio» → Servicios com a seção primeiro |
| Consulta não suportada | «gimnasio…» mantém o nome e não troca de conceito |
| Link de anúncio | «Pegar enlace» abre a importação manual, sem ler o portal |

## O que a suíte cobre por pedido do brief

| Pedido | Onde |
|---|---|
| Busca, autocompletar, ambiguidade (Gràcia, Les Corts) | partes A e C |
| Consulta não suportada | partes A, C e D |
| Link manual de anúncio | partes A, C e D |
| barrio → local → passaporte → conceito/franquia → projeto guardado | parte D (nova jornada) e parte C |
| Negócio existente → serviços | partes C e D |
| Voltar, persistência, troca de conceito | partes C, D e B |
| Evidência, finanças, exportações | parte B (V3.3), sem mudança |
| Imagens, alt, teclado, contraste, movimento reduzido | partes A, C e D |
| Responsivo (1440, 820, 390, 320) | partes B, C e D |

## Limites

- Só Chrome (headless). Safari e Firefox não foram testados.
- Sem leitor de tela real: a acessibilidade foi checada por atributos (roles, `aria-*`, alt, foco) e contraste calculado.
- As medições de palavras dependem das regras descritas em `docs/palabras-v42.md`; outra regra daria outro número absoluto, mas a comparação usa a mesma para as duas versões.
- As imagens são os placeholders do kit. Fotos reais ou licenciadas ainda não existem.
