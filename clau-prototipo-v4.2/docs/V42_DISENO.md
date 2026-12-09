# Clau V4.2 — Auditoria da V4.1, hierarquia e decisões

09/12/2026. Base: `05-prototipo-base/clau-prototipo-v41.html` do kit (MD5 idêntico à V4.1 publicada; o código-fonte da V4.1 estava no projeto). Brief: `Clau_Brief_V4_2.md`. Referências: `04-referencias/`. Placeholders: `02-placeholders/` (12 WebP + manifesto).

## 1. Auditoria da Home V4.1

| Área | V4.1 | Problema | V4.2 |
|---|---|---|---|
| Texto | 467 palavras editoriais | Lê-se antes de ver | 151 (−68 %) |
| Hero | título + frase de 13 palavras + busca + linha de exemplos | No 320 px o «Buscar» acabava em 448 px | frase de 6 palavras; exemplos no autocompletar; «Buscar» a 332 px |
| Entradas | só a busca | Quem não sabe o que digitar não tem por onde começar | «¿Qué tienes en mente?» com 4 intenções |
| Barrios | geometria + frase longa | Bonito, mas abstrato | imagem ilustrativa, nome, um dado, fonte, «Explorar barrio» |
| Locais | cc621 em «Descubre oportunidades» e de novo em «Lo que no ves» | Repetição | cc621 uma vez, com dado, «Licencia actual: desconocida» e «Ver análisis» |
| Consultoria | bloco laranja + 3 cards D/V/E | Pedido de serviço antes da hora | um bloco, uma frase, «Ver servicios»; D/V/E em Servicios |
| Avisos | «no es un ranking», «Por investigar» em cada card | Ruído | um aviso por regra, onde ela importa |

## 2. Hierarquia da Home

```
Hero          Tu próximo negocio empieza aquí. / Explora barrios, locales y franquicias.
              [¿Qué estás buscando?] [Buscar]   (Barrio) (Dirección) (Pegar enlace)
Intenções     ¿Qué tienes en mente?  Abrir un negocio · Encontrar un local · Explorar franquicias · Mejorar mi negocio
Barrios       Explora Barcelona.  4 × [imagem · nome · 1 dado · fonte · Explorar barrio]   Ver los 73 barrios
Possibilidades Descubre posibilidades.  Franquicias de ejemplo (3, fictícias) · Ejemplos de análisis (cc621 real, Mostra 14 fictício)
Método        Así funciona Clau.  Tell us. · We investigate. · Move forward.
Consultoria   [laranja] Intelligence meets experience. Tecnología para entender. Especialistas para avanzar. [Ver servicios]
Rodapé        compacto
```

## 3. Decisões

- **«Lo que no ves en un anuncio» saiu.** O brief pede cc621 uma vez só. O que a seção dizia (observado e desconhecido) foi para o card do caso.
- **Imagens.** 9 dos 12 placeholders estão em uso. Sempre «Imagen ilustrativa» visível e alt do manifesto. A imagem de cc621 diz «no es este local». A do comércio independente ficou de fora: não há franquia para ela e o brief proíbe criar uma. Barrios sem imagem própria mantêm a geometria rotulada «Ilustración».
- **Ilustrações do kit** só em método, consultoria e estados vazios, como pede o brief; nunca repetidas em cards.
- **Notas de fonte não foram cortadas** (brief: nada de cortar detalhe de segurança). Ficaram curtas e em estilo de nota.
- **Passaporte sem cortes.** A hierarquia da V3.3 (resposta preliminar, risco, próximo passo, três perguntas) já é a que o brief pede.
- **Perfil do barrio**: cada aviso aparece uma vez (cobertura do censo na legenda do gráfico, «sem demanda» nos conceitos, «não são locais disponíveis» na seção de locais).
- **Nada mudou no motor, nos dados, nas regras ou no esquema.** Os números da Home vêm do mesmo censo; os textos novos não afirmam nada que o motor não sustente.

## 4. Rotas

Iguais à V4.1. As intenções apontam para rotas existentes (`#idea`, `#explorar-locales`, `#explorar-franquicias`, `#servicios-negocio`).
