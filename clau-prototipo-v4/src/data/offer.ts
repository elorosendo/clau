/* Clau commercial architecture (Documento Vivo, Partes XIII–XV; Clau_Consultoria_Visual_Inter.pdf, 08/12/2026).
   Every price is an experimental hypothesis, before VAT, for planning. Nothing here is an active offer.
   Colours follow the PDF modules and carry NO meaning about risk or technical approval. */

export type Layer = 'digital' | 'pack' | 'consulting' | 'pro'
export type Tone = 'yellow' | 'orange' | 'mint' | 'olive' | 'lilac' | 'off' | 'black'
export interface Offer {
  id: string
  layer: Layer
  name: string
  hook: string // the question or promise, in the customer's words
  price: string
  model: string
  priceNote: string
  tone: Tone
  who: string
  includes: string[]
  deliverable: { title: string; text: string }
  excludes: string[]
  timing: string
  responsible: string
  priority: 'P0' | 'P1' | 'P2'
  cta: string
}

export const LAYERS: Record<Layer, { title: string; kicker: string; lead: string }> = {
  digital: { kicker: 'Producto digital', title: 'Clau Intelligence', lead: 'Explora, compara y decide por tu cuenta. Datos, AI, mercado y licencias, sin investigación humana personalizada.' },
  pack: { kicker: 'Análisis puntuales', title: 'Investiga antes de invertir', lead: 'Una pregunta concreta, un precio cerrado y trabajo humano nuevo. No es exportar lo que ya ves gratis.' },
  consulting: { kicker: 'Consultoría modular', title: 'De la idea a la apertura', lead: 'Cinco módulos que puedes contratar por separado o combinar. Clau investiga y coordina; los especialistas validan y firman.' },
  pro: { kicker: 'Para profesionales', title: 'Inteligencia comercial para profesionales', lead: 'Herramientas y datos recurrentes para ingenieros, agencias y cadenas. Hipótesis para pilotos, no una oferta activa.' },
}

const NO_LICENSE = 'Garantía de licencia, autorización municipal o éxito comercial'
export const OFFERS: Offer[] = [
  // digital
  { id: 'explore', layer: 'digital', name: 'Clau Explore', hook: 'Descubre el potencial de un local.', price: 'Gratis', model: 'Self-service', priceNote: 'Sin registro en este prototipo.', tone: 'off',
    who: 'Para quien empieza a mirar locales o tiene una idea.', includes: ['Cualquier dirección de Barcelona con locales en planta baja', 'Información urbanística básica, cuando está incorporada', 'Historia comercial del censo 2016–2024', 'Riesgos preliminares en cuatro dimensiones', 'Simulador financiero básico', 'AI con uso limitado', 'Un proyecto'],
    deliverable: { title: 'Location Passport', text: 'Cuatro estados independientes, fuentes, lo que no sabemos y el siguiente paso.' }, excludes: ['Investigación humana', 'Verificación de licencias', NO_LICENSE], timing: 'Al momento', responsible: 'Automático, con fuentes citadas', priority: 'P0', cta: 'Ver análisis gratis' },
  { id: 'plus', layer: 'digital', name: 'Clau Plus', hook: 'Explora. Compara. Decide.', price: '29 €/mes', model: 'Suscripción', priceNote: 'Precio experimental. Hasta 10 análisis digitales al mes.', tone: 'lilac',
    who: 'Para quien está comparando varios locales o conceptos.', includes: ['Todo lo de Explore', 'Hasta 10 análisis digitales al mes', 'Comparación de locales', 'Inteligencia comercial y escenarios', 'Simulador avanzado', 'AI con límites ampliados', 'Workspace y exportación', 'Alertas, cuando estén disponibles'],
    deliverable: { title: 'Workspace', text: 'Varios locales y conceptos, versiones y exportación.' }, excludes: ['Investigación humana', 'Visita o parecer técnico', 'Un análisis fuera de cobertura no consume cupo'], timing: 'Al momento', responsible: 'Automático', priority: 'P2', cta: 'Probar Plus (simulado)' },
  { id: 'pass', layer: 'digital', name: 'Project Pass', hook: 'Todo Plus durante tu búsqueda, sin renovación.', price: '79 € / 90 días', model: 'Acceso temporal', priceNote: 'Alternativa a Plus: se probará una de las dos, no necesariamente ambas.', tone: 'yellow',
    who: 'Para quien busca local durante unos meses y no quiere suscribirse.', includes: ['Acceso Plus durante 90 días', 'Hasta 30 análisis en el periodo', 'Sin renovación automática'],
    deliverable: { title: 'Acceso temporal', text: 'Se apaga solo a los 90 días.' }, excludes: ['Investigación humana', NO_LICENSE], timing: 'Al momento', responsible: 'Automático', priority: 'P2', cta: 'Elegir Project Pass (simulado)' },
  // packs
  { id: 'fit', layer: 'pack', name: 'License & Fit', hook: '¿Puedo abrir aquí?', price: '99 €', model: 'Análisis preliminar', priceNote: 'Si en 30 días pasas a Location Report del mismo local y concepto, se descuentan los 99 € (hipótesis).', tone: 'mint',
    who: 'Para quien tiene un local concreto y no sabe qué licencia hay ni qué normas aplican.', includes: ['Un local y un concepto', 'Investigación documental humana de las normas que aplican', 'Licencia nueva o cambio de titularidad: qué camino parece aplicar', 'Lagunas de licencia y documentos que pedir', 'Checklist técnico y próximos pasos'],
    deliverable: { title: 'Ficha «¿Puedo abrir aquí?»', text: 'Normas, camino de licencia y lo que falta, con fuentes.' }, excludes: ['Parecer técnico', 'Confirmación municipal', NO_LICENSE], timing: '2–3 días laborables con la documentación completa (a validar)', responsible: 'Analista de Clau', priority: 'P1', cta: 'Ver qué incluye' },
  { id: 'report', layer: 'pack', name: 'Location Report', hook: '¿Vale la pena?', price: '299 €', model: 'Investigación', priceNote: 'Precio piloto en prueba: 249 €, 299 € o 399 € antes de IVA. El IVA aplicable se confirmará antes de comercializar.', tone: 'orange',
    who: 'Para quien tiene un local concreto y capital en juego.', includes: ['Normas que aplican, camino de licencia y documentos que pedir', 'Historia comercial disponible del local', 'Competencia, entorno e hipótesis de demanda', 'Escenarios de inversión y punto de equilibrio', 'Riesgos y alternativas de adaptación', 'Informe con evidencias y sesión de 20 minutos'],
    deliverable: { title: 'Location Report', text: 'Informe de evidencias y una sesión para discutirlo.' }, excludes: ['Visita', 'Proyecto técnico o certificación', NO_LICENSE], timing: '2–3 días laborables con la documentación completa (a validar)', responsible: 'Analista de Clau', priority: 'P0', cta: 'Ver qué incluye' },
  { id: 'compare', layer: 'pack', name: 'Compare', hook: '¿Cuál de los dos?', price: '549 €', model: 'Dos locales', priceNote: 'Dos Location Reports con el mismo concepto y supuestos. Ahorras 49 €.', tone: 'yellow',
    who: 'Para quien duda entre dos locales.', includes: ['Dos Location Reports con el mismo concepto y supuestos', 'Comparación lado a lado', 'Prioridades y una sesión conjunta'],
    deliverable: { title: 'Comparación', text: 'Qué local, por qué y con qué riesgos.' }, excludes: ['Visitas', 'Negociación', NO_LICENSE], timing: '4–5 días laborables (a validar)', responsible: 'Analista de Clau', priority: 'P1', cta: 'Ver qué incluye' },
  { id: 'expert', layer: 'pack', name: 'Expert Review', hook: 'Valídalo con un técnico.', price: 'Bajo presupuesto', model: 'Evaluación técnica', priceNote: 'Alcance, responsable, precio y plazo aprobados antes de empezar.', tone: 'lilac',
    who: 'Para quien tiene dudas técnicas: humos, aseos, accesibilidad, instalaciones.', includes: ['Técnico colegiado con alcance cerrado', 'Revisión de documentación e instalaciones', 'Visita si hace falta', 'Parecer firmado dentro de su competencia'],
    deliverable: { title: 'Parecer técnico', text: 'Condiciones, adaptaciones y su coste orientativo.' }, excludes: [NO_LICENSE, 'Tramitación, salvo encargo aparte'], timing: 'Según el técnico', responsible: 'Ingeniero o arquitecto colegiado', priority: 'P0', cta: 'Solicitar presupuesto técnico' },
  { id: 'discovery', layer: 'pack', name: 'Market Discovery', hook: '¿Dónde abrir?', price: '249 € · piloto', model: 'Tres microzonas', priceNote: 'Fase 2, cuando los datos de entorno estén validados.', tone: 'off',
    who: 'Para quien tiene una idea y aún no tiene local.', includes: ['Un concepto y hasta tres microzonas acordadas', 'Oferta competidora y complementaria', 'Demanda observable', 'Riesgos y criterios de búsqueda'],
    deliverable: { title: 'Mapa de microzonas', text: 'Dónde buscar y qué evitar.' }, excludes: ['Búsqueda de inmuebles', 'Anuncios o negociación', 'Probabilidad de éxito'], timing: '1 semana (a validar)', responsible: 'Analista de Clau', priority: 'P2', cta: 'Apuntarme al piloto' },
  // consulting
  { id: 'find', layer: 'consulting', name: 'Clau Find', hook: 'Encuentra el lugar adecuado.', price: '490–990 €', model: 'Proyecto', priceNote: 'Honorarios de Clau por proyecto, antes de IVA.', tone: 'yellow',
    who: 'Para quien tiene una idea de negocio pero aún no ha encontrado el local.', includes: ['Concepto de negocio y perfil ideal de ubicación', 'Análisis de hasta tres microzonas de Barcelona', 'Competencia, demanda observable y comercio complementario', 'Presupuesto, alquiler máximo y requisitos del inmueble', 'Criterios técnicos y regulatorios para orientar la búsqueda', 'Cribado preliminar de hasta cinco locales que traigas tú o tu agencia'],
    deliverable: { title: 'Location brief', text: 'Criterios de búsqueda, perfil del inmueble y shortlist para trabajar con distintas inmobiliarias.' }, excludes: ['Búsqueda activa, visitas y negociación: las hace una agencia habilitada'], timing: '6–12 h de trabajo de Clau', responsible: 'Consultor de Clau', priority: 'P0', cta: 'Solicitar propuesta' },
  { id: 'acquire', layer: 'consulting', name: 'Clau Acquire', hook: 'Antes de firmar.', price: '690–1.490 €', model: 'Proyecto', priceNote: 'Por operación. Honorarios técnicos y jurídicos externos aparte.', tone: 'orange',
    who: 'Para quien encontró un local o un traspaso y necesita investigar la operación y planificar la regularización.', includes: ['Comercial: precio pedido, inversión necesaria y lógica económica', 'Regulatoria: licencias declaradas, planes de usos y caminos de regularización', 'Operativa: equipos, instalaciones y proveedores', 'Financiera: facturación documentada, gastos y escenarios', 'Jurídica: contratos, cesión y responsabilidades, con abogado', 'Técnica: adaptaciones y viabilidad, con ingeniero'],
    deliverable: { title: 'Dossier de la operación', text: 'Riesgos, documentos pendientes, inversión y plan de regularización.' }, excludes: [NO_LICENSE, 'Garantía de cierre de la operación', 'Honorarios de abogado, gestor o ingeniero'], timing: '8–18 h de trabajo de Clau', responsible: 'Consultor de Clau con abogado e ingeniero', priority: 'P0', cta: 'Solicitar propuesta' },
  { id: 'build', layer: 'consulting', name: 'Clau Build', hook: 'De local a negocio.', price: 'Desde 1.500 €', model: 'Proyecto', priceNote: 'Planificación y coordinación inicial. Proyectos, obras y materiales aparte.', tone: 'mint',
    who: 'Para transformar un espacio comercial en un negocio listo para abrir.', includes: ['Brief funcional y planificación de la inversión', 'Cronograma, alcance y comparación de presupuestos de reforma', 'Proyecto arquitectónico por arquitecto colaborador', 'Proyecto de instalaciones por ingeniero colaborador', 'Presupuestos y ejecución por empresas especializadas', 'Coordinación de plazos y presupuesto por Clau'],
    deliverable: { title: 'Plan de transformación', text: 'Comparar propuestas de reforma, ver qué falta y reducir sorpresas en el presupuesto.' }, excludes: ['Dirección y certificación técnica (las firman profesionales habilitados)', 'Obras antes de confirmar viabilidad y autorizaciones'], timing: 'Hasta 20 h en el primer alcance', responsible: 'Consultor de Clau con arquitecto e ingeniero', priority: 'P1', cta: 'Solicitar propuesta' },
  { id: 'operate', layer: 'consulting', name: 'Clau Operate', hook: 'Un negocio que funciona.', price: '1.490–2.990 €', model: 'Proyecto', priceNote: 'Preparación operativa con alcance cerrado.', tone: 'olive',
    who: 'Para preparar la operación antes de abrir y mejorar después.', includes: ['Modelo operativo, recorrido del cliente, equipo, turnos y productividad', 'Selección de equipos y proveedores', 'Ingeniería de menú, precios, food cost y márgenes', 'TPV, reservas, stock y contabilidad', 'Procedimientos y checklists de apertura', 'Indicadores y seguimiento inicial'],
    deliverable: { title: 'Clau Growth · 390–790 €/mes', text: 'Opcional después de abrir: indicadores, reuniones periódicas y mejora continua.' }, excludes: ['Gestión diaria del negocio'], timing: '18–35 h de trabajo de Clau', responsible: 'Consultor de hostelería de Clau', priority: 'P1', cta: 'Solicitar propuesta' },
  { id: 'brand', layer: 'consulting', name: 'Clau Brand', hook: 'Una marca con personalidad.', price: '990–2.490 €', model: 'Proyecto', priceNote: 'Estrategia de marca e identidad inicial, según alcance y colaboradores.', tone: 'lilac',
    who: 'Para crear una marca alineada con el concepto, el público y la ubicación.', includes: ['Estrategia: concepto, público, competencia y posicionamiento', 'Naming, propuesta de valor y tono', 'Identidad: logotipo, paleta, tipografía y dirección visual', 'Aplicaciones: cartas, señalética y brief de fachada', 'Lanzamiento: landing, redes y perfil en Google', 'Campaña de apertura y plan de comunicación'],
    deliverable: { title: 'Estrategia y dirección creativa', text: 'Clau une inteligencia de mercado e identidad; diseñadores, fotógrafos y desarrolladores ejecutan.' }, excludes: ['Producción, medios e implementación de terceros (se presupuestan aparte)'], timing: '12–25 h de trabajo de Clau', responsible: 'Director creativo con colaboradores', priority: 'P1', cta: 'Solicitar propuesta' },
  { id: 'c360', layer: 'consulting', name: 'Clau 360', hook: 'Tu negocio. De principio a fin.', price: 'Desde 4.900 €', model: 'Proyecto integrado', priceNote: 'Combinación de módulos con alcance definido. No equivale a todos los módulos completos ni a una apertura llave en mano.', tone: 'black',
    who: 'Un único punto de contacto, un equipo de especialistas y un proyecto conectado.', includes: ['Find, Acquire, Build, Operate y Brand según lo que elijas', 'Gestión de proyecto con hitos', 'Coordinación de decisiones, profesionales, inversión y documentación', 'Puedes entrar o salir de la jornada en cualquier momento'],
    deliverable: { title: 'Proyecto por fases', text: 'Si la viabilidad falla, entregamos evidencias y alternativas y no pasamos a obra.' }, excludes: ['Costes de terceros', 'Servicios ilimitados'], timing: 'Hasta 60 h internas en el alcance inicial', responsible: 'Consultor de Clau', priority: 'P2', cta: 'Solicitar propuesta' },
  // pro
  { id: 'pro_tech', layer: 'pro', name: 'Pro Technical', hook: 'Para ingenieros y arquitectos.', price: '79 €/mes', model: 'SaaS', priceNote: '1 usuario, 20 consultas digitales.', tone: 'mint', who: 'Ingenieros y arquitectos que tramitan actividades.', includes: ['Normas versionadas y evidencias', 'Dossier por local', 'Alertas cuando estén disponibles'], deliverable: { title: 'Dossier técnico', text: 'Evidencias listas para el proyecto.' }, excludes: ['Revisión prestada por Clau'], timing: 'Al momento', responsible: 'Automático', priority: 'P2', cta: 'Hablar con nosotros' },
  { id: 'pro_agency', layer: 'pro', name: 'Pro Agency', hook: 'Para inmobiliarias.', price: '149 €/mes', model: 'SaaS', priceNote: '3 usuarios, 30 consultas digitales.', tone: 'yellow', who: 'Agencias con cartera de locales comerciales.', includes: ['Pasaportes compartibles', 'Diagnóstico del potencial de la cartera'], deliverable: { title: 'Pasaportes para clientes', text: 'La agencia mantiene anuncio, lead y negociación.' }, excludes: ['Intermediación por parte de Clau'], timing: 'Al momento', responsible: 'Automático', priority: 'P2', cta: 'Hablar con nosotros' },
  { id: 'pro_exp', layer: 'pro', name: 'Pro Expansion', hook: 'Para franquicias y grupos.', price: 'Desde 299 €/mes', model: 'SaaS', priceNote: '3 usuarios, 50 consultas digitales.', tone: 'lilac', who: 'Cadenas y franquicias que abren en Barcelona.', includes: ['Criterios de expansión', 'Comparación y contexto de microzonas'], deliverable: { title: 'Panel de expansión', text: 'Microzonas y locales comparados con tus criterios.' }, excludes: ['Búsqueda o intermediación de locales'], timing: 'Al momento', responsible: 'Automático', priority: 'P2', cta: 'Hablar con nosotros' },
  { id: 'api', layer: 'pro', name: 'API / Enterprise', hook: 'Datos e integraciones.', price: 'Bajo presupuesto', model: 'Datos', priceNote: 'API y MCP no operativos en el prototipo.', tone: 'off', who: 'Plataformas y equipos de datos.', includes: ['Integraciones, volumen, licencias, permisos y SLA'], deliverable: { title: 'Acceso a datos', text: 'Contratos en «Datos y API».' }, excludes: ['Datos personales'], timing: 'Según acuerdo', responsible: 'Equipo de Clau', priority: 'P2', cta: 'Hablar con nosotros' },
]
export const offerById = (id: string) => OFFERS.find(o => o.id === id)
export const JOURNEY = ['find', 'acquire', 'build', 'operate', 'brand'] as const
