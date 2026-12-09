# Changelog · Clau V3

## 08/12/2026 · V3.3 — Simplificação, não expansão

Mesmo motor, mesmos dados, mesmas funções. A V3.3 muda o caminho até elas, a partir da Auditoria UX V3.2 (Documento Vivo, parte XVIII). Jornada: endereço + conceito → resposta preliminar → um achado → riscos críticos → um próximo passo → mais sob demanda.

### Removido do caminho padrão

- **Questionário antes do resultado** (`#analizar`: unidade, conceito e orçamento antes do diagnóstico). `Intake.tsx` foi apagado; `#analizar` abre o Início com o cursor no endereço.
- **Navegação global longa**: pílulas Planes, Datos y API, Área profesional e Monitor, botão global «Preguntar a Clau» e menu. Ficam só o logo (Início), Servicios e Mis proyectos.
- **Barra de contexto** fixa no topo de passaporte, relatório, revisão e comparação.
- **Home promocional**: três entradas (ideia, local, negócio), primeiro vistazo ao digitar, módulos Find → Brand, catálogo e faixas repetidas. «Ya tengo un negocio» sai da Home porque os serviços que atendia (Operate, Growth) não estão no catálogo de lançamento.
- **Seis abas do passaporte** como navegação principal.
- **Catálogo de 18 ofertas** no caminho padrão. Plus, Project Pass, License & Fit, Compare, Market Discovery, Build, Operate, Brand, 360, Growth e Pro aparecem como «En preparación», sem botão de compra, e saem das recomendações, do assistente, da exportação e do checkout. A flag fica em `src/data/launch.ts` (`LAUNCH_MODE`).
- **Mi proyecto**: jornada Find → Brand e equipe de exemplo (podia parecer equipe contratada).
- **Extras no checkout.**

### Movido

| O quê | De | Para |
|---|---|---|
| Datos y API, Área profesional, Monitor, serviços em preparação | navegação global | rodapé |
| Assistente | botão global | dentro do passaporte: 3 perguntas sugeridas que abrem o painel já respondido, mais «Escribir otra pregunta» |
| Local concreto (porta do censo ou imóvel) | questionário inicial | cabeçalho do passaporte, opcional: «¿Sabes cuál es?» |
| Orçamento | questionário inicial | grupo «¿Cuánto necesito?» |
| Perguntas técnicas | aba Técnica | «Afina el análisis técnico (opcional)», no grupo «¿Puedo abrir aquí?» |
| Licencias + Técnica | 2 abas | grupo «¿Puedo abrir aquí?» |
| Historia + Mercado + hipóteses | 2 abas | grupo «¿Tiene sentido aquí?» |
| Finanzas | aba | grupo «¿Cuánto necesito?» |
| Lista de comprovações | cartões de regra dentro das abas | página `#comprobar`: como comprovar, quem pode resolver, por que importa, marcável |
| Primeiro insight | Home, ao digitar | passaporte, «Lo que encontramos», com os anos concretos do censo |
| Oferta paga | topo do passaporte e Planes | um bloco discreto depois do conteúdo grátis |
| Planes (`#planes`) | menu | Servicios (`#servicios`). As rotas `#planes-<id>` e `#pasaporte-<aba>` antigas continuam funcionando e abrem o lugar certo |

### Simplificado

- **Home**: uma pergunta («¿Puedes abrir tu negocio en este local?»), um formulário (endereço + conceito, com «Aún no lo sé»), um botão laranja («Ver análisis gratis») e o secundário «Todavía no tengo local». Abaixo, um exemplo real calculado ao vivo (Consell de Cent 621) e três linhas de confiança.
- **Passaporte**: resposta preliminar numa frase, com alcance e cobertura no mesmo bloco («No es una licencia ni un parecer técnico»); um achado do censo; até 3 riscos críticos (bloqueios nunca são cortados) com o total («3 de 10»); um próximo passo. O resto fica em 3 grupos fechados, cada um com os estados no resumo. Sem probabilidade, sem nota.
- **Conceito desconhecido**: resposta no nível do endereço e um passo («Comparar los tres conceptos»).
- **«Todavía no tengo local»** (`#idea`): sem endereço; diz o que procurar por conceito, a partir das mesmas regras do motor, e não recomenda zonas (não temos dados de demanda). Find é oferecido sob pedido.
- **CTA**: um primário laranja por tela, secundário com contorno, terciário como link. Rótulos pelo contexto («Ver qué necesito comprobar», «Solicitar presupuesto técnico», «Ver un informe de ejemplo»).
- **Serviços**: Explore (grátis), Location Report e Expert Review; Find e Acquire sob pedido. Preço final com IVA (Location Report 361,79 € = 299 € + 62,79 € de IVA, preço piloto). Relatório de exemplo (`#servicios-ejemplo`) com marca «EJEMPLO»: dados grátis reais e, nas seções «Lo añade el informe», só a descrição do trabalho, sem resultados inventados.
- **Mis proyectos**: o mais importante agora, locais guardados com a resposta preliminar, comprovações pendentes e tarefas próprias. «En curso» só aparece se houver revisão ou pedido; histórico, versões e exportação ficam num bloco recolhido.
- **Visual**: Inter (Hanken Grotesk só no logo), mais fundo neutro, cor forte só para ênfase (lilás na resposta, preto no próximo passo, laranja no botão principal), sem pílulas decorativas.

### Preservado

As seis funções deterministas e `dossier()`, o modelo de evidências, o censo 2016–2024 da cidade inteira, Catastro e informe urbanístico de Consell de Cent 621, B1806 em «Datos insuficientes», o simulador financeiro, os cenários, a comparação, o relatório e o JSON, o fluxo de revisão técnica, a área profissional, o monitor regulatório e o assistente com confirmação antes de mudar o projeto.

### Corrigido durante a V3.3

- Mudar o conceito logo depois de salvar um diagnóstico não marcava esse diagnóstico para revisão: as edições rápidas do mesmo campo se fundiam numa só versão. Agora não se fundem depois de um diagnóstico salvo ou de um pedido de revisão.
- No celular, rótulos de unidade do simulador financeiro empurravam a página para os lados (407 px numa tela de 390). Textos longos de «Cómo lo sabemos» agora quebram linha.

### Exportação JSON

Novos campos: `assessment.preliminary_answer`, `assessment.top_risks`, `assessment.recommended_services` (com `price_before_vat`, `price_final`, `launch_catalogue`), `project.entry`, `project.unit_known`, `project.checks_done`. `Project.zone` guarda a zona anotada em «Todavía no tengo local».

### Limites conhecidos

- No celular (390 × 844) o botão do próximo passo fica a cerca de 1,8 telas do topo, porque a ordem pedida põe resposta, achado e riscos antes dele. No desktop (1440 × 900) aparece sem rolar.
- Não testado: leitores de tela reais, Safari e Firefox, modo «Con Claude» do assistente.

## 08/12/2026 · V3.2, V3.1 e V3

- V3.2 (08/12/2026): propuesta de valor «De la idea a la apertura» y arquitectura comercial del PDF de consultoría: Clau Intelligence (Explore, Plus, Project Pass), packs (License & Fit, Location Report, Compare, Expert Review, Market Discovery), consultoría modular (Find, Acquire, Build, Operate, Brand, 360, Growth) y Pro.
- V3.2: primer vistazo gratis en el inicio mientras escribes la dirección (historia, entorno y lo que falta), sin registro ni clic.
- V3.2: tres entradas: tengo una idea, tengo un local, ya tengo un negocio.
- V3.2: recomendación del siguiente servicio según lo que falta en el proyecto, en el pasaporte, en Planes y en el asistente; los avisos críticos siguen gratis.
- V3.2: checkout simulado con alcance, exclusiones, plazo, responsable, IVA, extras sin preseleccionar y consentimiento; la consultoría pide propuesta, no cobra directo.
- V3.2: «Mi proyecto» con la jornada Find → Brand, estado de cada etapa y equipo de ejemplo.
- V3.1 (08/12/2026): cualquier dirección de Barcelona. El censo de locales en planta baja 2016–2024 de toda la ciudad (unos 161.000 registros) va dentro de la página y sirve como geocodificador, historia y mercado.
- V3.1: direcciones ambiguas piden elegir la calle; números sin locales sugieren números cercanos; las puertas del censo son las unidades del local.
- V3.1: corrección. El censo 2024 no es parcial (la API devolvía como máximo 44.000 filas; el CSV completo tiene 68.024). En 2024 la puerta LOC 20 de Consell de Cent 621 aparece como local vacío en alquiler.
- V3.1: el mercado usa por defecto el censo 2024 y la rotación 2022→2024.
- V3.1: interfaz con el guía visual V2 Swiss Modular del Documento Vivo (Hanken Grotesk, naranja, amarillo, oliva, menta y lila).
- V3 (08/12/2026): une la estructura editorial de la V1, la organización modular de la V2 y el motor de datos de la demo de inteligencia.
- Seis funciones parametrizadas por location_id, unit_id, concept_id, año, radio y fecha, con validación de entradas.
- Un único contexto de proyecto: pantallas, asistente, informe y JSON salen del mismo estado.
- Cuatro estados independientes (regulatorio, técnico, comercial, financiero) en lugar de una nota.
- Retirada la regla DENS-DEMO de las evaluaciones; queda como ejemplo aislado en Datos y API.
- B1806 permanece en «datos insuficientes» hasta estructurar y revisar sus artículos.
- Taxonomía de 2016 tratada como agregada; año y radio del mapa coinciden con métricas y textos; sin porcentajes con denominador cero.
- Simulador financiero con IVA, alquiler separado, inversión, capital circulante, tres escenarios y validación (sin NaN ni Infinity).
- Escenarios de cafetería sin cocina, café y brunch y restaurante en el mismo local, con preguntas progresivas.
- Segundo local ficticio rotulado para comparar; direcciones fuera de cobertura muestran aviso sin reutilizar datos.
- Revisión técnica con validación del parecer y trazabilidad; monitor regulatorio con publicación simulada tras revisión humana.
- Asistente con modo determinista honesto y modo Claude cuando la vista lo permite; los cambios de proyecto requieren confirmación.

## Implementado

- Contexto único persistido en este navegador, con reinicio
- Motor de reglas y seis herramientas
- Pasaporte con seis secciones
- Cualquier dirección de Barcelona con locales en planta baja (censo municipal)
- Mapa de contexto por año y radio
- Simulador financiero
- Escenarios y comparación de locales
- Exportación JSON e informe
- Solicitud y panel de revisión con validación
- Versiones y diagnósticos que se marcan para revisión
- Planes, packs y consultoría con detalle y recomendación según el proyecto
- Jornada del negocio en Mi proyecto

## Simulado

- Pagos, pedidos y solicitudes de propuesta
- Precios, límites y nombres de planes y packs (hipótesis antes de IVA)
- Equipo del proyecto (ejemplo)
- Envío al técnico y su respuesta
- Publicación en el monitor regulatorio
- Segundo local (Carrer de la Mostra 14) y su entorno
- API, MCP y JSON-LD (solo contratos)

## No incluido o no probado

- Catastro e informe urbanístico fuera de Consell de Cent 621
- Integraciones en vivo (el censo es una copia del 08/12/2026)
- Registro de licencias
- Mapa municipal real
- Alertas reales
- Modelos predictivos
- Importación de anuncios o PDF
- Pruebas con lectores de pantalla reales
