# Gera data/ecosystem.json (schema clau.ecosystem/1): a base única das sete vistas.
# Uso: python3 -I tools/build_data.py <saida.json> [<opportunity-map.json>]
# Tudo o que diz preço, receita, horizonte ou maturidade é hipótese, salvo indicação.
import json, sys, os

OUT = sys.argv[1]
LEGACY = sys.argv[2] if len(sys.argv) > 2 else None

nodes, links = [], []
TBD = 'A definir'

def N(id, parent, type, name, line, **kw):
    n = dict(id=id, parent=parent, type=type, name=name, line=line,
             purpose=kw.pop('purpose', ''), audience=kw.pop('audience', []),
             opportunities=kw.pop('opps', []), offers=kw.pop('offers', []),
             dependencies=kw.pop('deps', []), reality=kw.pop('reality', 'possibilidade'),
             maturity=kw.pop('maturity', 'hipotese'), horizon=kw.pop('horizon', 'futuro'),
             priority=kw.pop('prio', 0), evidence=kw.pop('ev', []), revenue=kw.pop('revenue', ''),
             owner=kw.pop('owner', TBD), responsibilities=kw.pop('resp', []), next=kw.pop('next', []),
             notes=kw.pop('notes', ''), legacy=kw.pop('legacy', []), icon=kw.pop('icon', ''),
             color=kw.pop('color', ''), order=len([x for x in nodes if x['parent'] == parent]))
    assert not kw, (id, kw)
    nodes.append(n)
    return id

def E(cls, text, src=''):
    return dict(cls=cls, text=text, src=src)

def L(a, b, kind, label='', reality='hipotese'):
    links.append(dict(id=f'l-{len(links)+1:03d}', from_=a, to=b, kind=kind, label=label, state=reality))

# ---------------------------------------------------------------- pilares
N('platform', None, 'pillar', 'Clau Platform', 'O produto digital inteligente: da primeira pergunta grátis ao relatório que se paga.',
  purpose='Dar a quem quer abrir um negócio em Barcelona uma leitura independente, com fontes, do lugar e do conceito antes de comprometer capital.',
  audience=['Empreendedores com local em vista', 'Quem avalia um traspaso', 'Quem ainda procura zona', 'Profissionais (futuro)'],
  opps=['Primeiro insight útil antes de qualquer paywall', 'Relatório com evidências e lacunas como produto pago', 'Workspace que acompanha o projeto até a abertura'],
  offers=['Clau Explore (grátis)', 'Location Report / License & Fit / Compare', 'Plus ou Project Pass', 'Clau Pro (futuro)'],
  reality='prototipo', maturity='documental', horizon='agora', prio=3, icon='platform', color='#FF5B2E',
  revenue='Hipótese: freemium; receita em relatórios avulsos e, depois, acesso recorrente. Nenhuma venda até 13/12.',
  resp=['Produto, UX e AI: Elô (proposta)', 'Conteúdo F&B dos relatórios: Fran (proposta)'],
  ev=[E('H', 'Protótipos V4.x navegáveis e pipeline 0.3 com 5 relatórios internos; nenhum uso por cliente.', 'proto')],
  next=['Fechar o relatório N1/N2 com o pipeline 0.3', 'Rodar 10 análises acompanhadas (x-report-useful)'],
  notes='O mapa é porta de entrada, não promessa central (visor municipal já cobre boa parte).')
N('consulting', None, 'pillar', 'Clau Consulting', 'Serviços profissionais centrados nas pessoas: da busca do local ao serviço excelente depois de abrir.',
  purpose='Acompanhar pessoalmente cada etapa em que o dado sozinho não basta: decidir, negociar, adaptar, abrir e operar bem.',
  audience=['Empreendedores de F&B e comércio', 'Negócios existentes', 'Redes em expansão'],
  opps=['Validate e Acquire como primeiros pacotes pagos', 'Serviço presencial e acompanhamento pessoal como diferença frente ao digital', 'Excelência de serviço e equipe (Experience) como vertical a investigar'],
  offers=['Packs Find, Validate, Acquire, Build, Brand, Operate', 'Experience Audit / Team & Service Sprint', 'Growth (mensal)', 'Clau 360'],
  reality='desenhado', maturity='documental', horizon='agora', prio=3, icon='consulting', color='#BDB6F2',
  revenue='Hipótese: pacotes de €490 a €4.900 e Growth €390–790/mês (DV XIV v0.2). Sem preço testado.',
  resp=['Hospitality, F&B e rede: Fran (proposta)', 'Método, dados e entregáveis: Elô (proposta)'],
  ev=[E('C', 'DR §18: Acquire e Build com dor alta; Operate sob demanda; Brand posterior; 360 futuro.', 'dr'),
      E('H', 'Direção expressa pelos founders (DV XIV), não decisão de lançar.', 'dv-xiv')],
  next=['Parecer jurídico de escopo AICAT antes de Find/Acquire', 'Pilotar Validate assistido com 3 casos reais'])
N('editorial', None, 'pillar', 'Clau Editorial', 'Conteúdo, cultura, media e comunidade de quem abre negócios em Barcelona.',
  purpose='Contar a cidade comercial com voz própria: pessoas que abrem, bairros, lugares, ofício e serviço. Tem valor editorial por si, não é folheto de produto.',
  audience=['Quem sonha abrir', 'Quem acabou de abrir', 'Vizinhos e amantes de bairro', 'Profissionais de hospitality, arquitetura e design'],
  opps=['Audiência própria que chega antes da necessidade', 'Histórias que geram confiança e pedidos de análise', 'Arquivo vivo da cidade que alimenta a Intelligence'],
  offers=['Séries em Instagram/TikTok', 'Newsletter', 'Eventos (futuro)', 'Patrocínio rotulado (futuro, com regras)'],
  reality='desenhado', maturity='hipotese', horizon='agora', prio=2, icon='editorial', color='#F2E443',
  revenue='Hipótese: valor indireto (aquisição e marca). Receita direta só depois de audiência: patrocínio rotulado, eventos.',
  resp=['Direção editorial: a definir', 'Entrevistas F&B: Fran (proposta)', 'Fotografia e vídeo: a definir'],
  ev=[E('H', 'Doc «Como a Clau funciona e frentes de engajamento» (10/12) com 6 séries e piloto de 8 semanas; não aprovado.', 'dv-322')],
  next=['Decidir quem aparece, língua e nome do perfil', 'Piloto de 4 semanas com 1 série (x-content)'],
  notes='Independência: o editorial escolhe histórias pelo interesse delas, nunca por serem clientes. Conteúdo pago leva rótulo.')
N('intelligence', None, 'foundation', 'Clau Intelligence', 'A fundação que alimenta os três pilares: agentes, dados, conhecimento, ferramentas e revisão humana.',
  purpose='Produzir conclusões rastreáveis: cada afirmação tem fonte, data, unidade e estado; o que não se sabe aparece como lacuna.',
  audience=['Times internos', 'Especialistas parceiros', 'Clientes (através dos produtos)'],
  opps=['Ledger de evidências como ativo acumulado', 'Base de regras revisadas por distrito', 'Conhecimento dos casos volta para todos os pilares'],
  offers=['Nenhuma oferta direta hoje', 'API / licenciamento de dados (futuro, depende de direitos)'],
  reality='prototipo', maturity='documental', horizon='agora', prio=3, icon='intelligence', color='#0E0E0E',
  revenue='Centro de custo hoje. Hipótese futura: licenciamento de dados próprios, se houver direitos.',
  resp=['Arquitetura de dados e AI: Elô (proposta)', 'Revisão profissional: técnico, financeiro e jurista a nomear'],
  ev=[E('A', 'Pipeline 0.3 roda: 61 testes sem falha, motor de regras 32/32, auditoria 18/18 (13/12).', 'piloto-03'),
      E('H', 'Expert Network 0.1 é desenho; agentes não implementados.', 'en-01')],
  next=['Fundações determinísticas da rede 0.2 (ledger, schema, validação)', 'Reconstruir censo 2019/2024 no Mac'],
  notes='Ausência de restrição nos dados nunca é prova de autorização. Dado histórico não é estabelecimento ativo.')

# ---------------------------------------------------------------- 01 Platform
N('plat-discovery', 'platform', 'area', 'Free discovery', 'Busca por endereço, link ou bairro e primeira análise grátis.',
  purpose='Responder em segundos «o que se sabe deste endereço?» sem pedir cadastro nem pagamento.',
  audience=['Quem tem um endereço ou anúncio', 'Quem explora bairros'],
  opps=['Entrada por link de anúncio', 'Histórico comercial do endereço', 'Conversa «Pregúntale a la ciudad»'],
  offers=['Clau Explore (€0)'], deps=['kb-census', 'tool-pipeline', 'data-geo'],
  reality='prototipo', maturity='documental', horizon='agora', prio=3, icon='search',
  revenue='Gratuito. Converte para relatório pago (hipótese, sem taxa medida).',
  ev=[E('H', 'Protótipos V4.1–V4.7 com busca universal, passaportes e Clau Live.', 'proto'),
      E('C', 'DR §12: visor municipal já entrega censo e mapa; diferença tem de vir da leitura, não do mapa.', 'dr')],
  next=['Teste com e sem mapa (x-map)', 'Medir quantos pedem o relatório depois da análise grátis'],
  legacy=['opp-find-import', 'opp-disc-neighborhood', 'opp-val-history'])
def C(id, parent, name, line, reality='possibilidade', horizon='futuro', prio=0, **kw):
    return N(id, parent, 'component', name, line, reality=reality, horizon=horizon, prio=prio, **kw)
C('plat-disc-search', 'plat-discovery', 'Busca universal', 'Endereço, link de anúncio ou bairro na mesma caixa; Gràcia ambíguo resolvido.', 'prototipo', 'agora', 2,
  ev=[E('H', 'V4.1: busca universal e desambiguação Gràcia.', 'proto')])
C('plat-disc-passport', 'plat-discovery', 'Location Passport N1 (só endereço)', 'O que se sabe do endereço: censo, histórico, terraços, Catastro, com lacunas visíveis.', 'prototipo', 'agora', 3,
  deps=['kb-census', 'data-catastro', 'tool-pipeline'], ev=[E('A', 'Pipeline 0.3 gera N1 para 5 endereços de Sant Martí.', 'piloto-03')])
C('plat-disc-neigh', 'plat-discovery', 'Neighborhood Passport', 'Bairro em números: locais ativos, vazios, mix e evolução.', 'prototipo', 'proximo', 1, deps=['kb-census'])
C('plat-disc-live', 'plat-discovery', 'Clau Live «Pregúntale a la ciudad»', 'Conversa com voz sobre a cidade, ordenando só pelo critério pedido.', 'prototipo', 'proximo', 1,
  notes='Regras: nunca «melhor bairro»; só bairros com ≥ 300 locais; sem aluguéis nem peões inventados.')
C('plat-disc-history', 'plat-discovery', 'Histórico comercial do endereço', '«Este local fue…»: atividades por ano no censo 2016–2024.', 'prototipo', 'agora', 2,
  deps=['kb-census'], ev=[E('A', 'Erro corrigido no 0.3: o protótipo colava o último nome em todos os anos.', 'piloto-03')])
C('plat-disc-compare', 'plat-discovery', 'Comparar 2 locais (leve)', 'Lado a lado, só com o que se sabe.', 'prototipo', 'proximo', 0)

N('plat-reports', 'platform', 'area', 'Premium reports', 'Relatório pago por níveis N1–N4, com estados por afirmação e pedidos de dados.',
  purpose='Transformar dúvida antes de assinar em decisão: Seguir investigando, Verificar antes de firmar, Negociar con condiciones ou Descartar para este concepto.',
  audience=['Com local em negociação', 'Traspaso', 'Primeiro negócio'],
  opps=['Concierge: relatório assistido por humano antes de automatizar', 'Expert Review como complemento'],
  offers=['Location Report', 'License & Fit', 'Compare', 'Market Discovery'], deps=['tool-pipeline', 'tool-rules', 'qa-validators', 'rev-humana'],
  reality='prototipo', maturity='documental', horizon='agora', prio=3, icon='report',
  revenue='Hipótese em conflito: €299 (DV XIII) vs testar €49/€99/€199 (DR §13). Preço só com ofertas reais.',
  ev=[E('H', 'Report First (10/12): spec, 3 exemplos, schema JSON, 22 casos de teste.', 'rf'),
      E('A', '5 relatórios reais do pipeline 0.3 e fichas Mallorca 601 (borrador interno).', 'piloto-03')],
  next=['Oferta paga com escopo claro a 15 leads (x-payment)', 'Fichar 3 casos reais com Fran'],
  legacy=['opp-val-triage', 'opp-val-report', 'opp-val-evidence', 'opp-val-scenarios'])
C('plat-rep-location', 'plat-reports', 'Location Report N1–N4', 'Endereço → +conceito → +anúncio → +documentos; cada nível pede o que falta.', 'prototipo', 'agora', 3,
  deps=['tool-pipeline', 'kb-rules'], revenue='€49–€299 (hipótese em conflito)')
C('plat-rep-fit', 'plat-reports', 'License & Fit', 'O que a norma permite para este conceito neste local, só com regra revisada.', 'desenhado', 'agora', 2,
  deps=['kb-rules', 'rev-tecnico'], revenue='€99 (hipótese)', notes='Sem regra revisada o estado é «evaluación no concluida».')
C('plat-rep-compare', 'plat-reports', 'Compare', 'Até 3 candidatos com os mesmos critérios.', 'desenhado', 'proximo', 1, revenue='€549 (hipótese)')
C('plat-rep-market', 'plat-reports', 'Market Discovery', '«¿Dónde abrir?»: zonas candidatas para um conceito, sem inferir demanda.', 'desenhado', 'proximo', 1, revenue='€249 piloto (hipótese)')
C('plat-rep-fichas', 'plat-reports', 'Fichas de 1 página', 'Preliminar e enriquecida, HTML + PDF, em espanhol.', 'prototipo', 'agora', 2,
  ev=[E('A', 'Mallorca 601: ficha preliminar e enriquecida (BORRADOR INTERNO, sem candidato real).', 'piloto-03')])
C('plat-rep-requests', 'plat-reports', 'Pedidos de dados («Datos insuficientes»)', 'Cada lacuna vira cartão: o que falta, por quê, quem, como, que decisão destrava.', 'desenhado', 'agora', 2)

N('plat-location', 'platform', 'area', 'Location & neighborhood intelligence', 'Camadas de cidade: censo, terraços, mobilidade, Catastro e, no futuro, fluxo de pessoas.',
  purpose='Dar contexto verificável de rua e bairro, sempre com data e unidade.',
  audience=['Todos os usuários da plataforma', 'Editorial (Barrio a barrio)', 'Consultoria Find'],
  deps=['kb-census', 'data-catastro', 'data-terraces', 'data-geo'], reality='prototipo', maturity='documental', horizon='proximo', prio=2, icon='map',
  revenue='Não vende sozinho; sustenta relatórios e conteúdo.',
  ev=[E('A', 'Censo 2016 e 2022 completos via API; 2019/2024 truncados; reconstrução pendente no Mac.', 'piloto-03')],
  next=['Rodar rebuild_census.py no Mac', 'Mapa de dados dos «Datos insuficientes» por ondas'],
  legacy=['opp-disc-demand', 'opp-find-finder'])
C('plat-loc-census', 'plat-location', 'Censo comercial por endereço e bairro', 'Locais ativos e vazios, atividade, evolução 2016–2024.', 'prototipo', 'agora', 2, deps=['kb-census'])
C('plat-loc-mobility', 'plat-location', 'Mobilidade e mapa base', 'Protomaps, transporte, ícones próprios.', 'prototipo', 'proximo', 0)
C('plat-loc-footfall', 'plat-location', 'Footfall e isócronas', 'Fluxo de pessoas por hora; hoje só dados pontuais de terceiros.', 'possibilidade', 'futuro', 0,
  notes='Fora de prioridade: cobertura, licença e valor não validados (P2).')
C('plat-loc-terraces', 'plat-location', 'Terraços e licenças visíveis', 'Histórico de terraços por endereço (Sant Martí).', 'prototipo', 'proximo', 1, deps=['data-terraces'])

N('plat-analysis', 'platform', 'area', 'Market, regulatory & financial analysis', 'Concorrência, norma aplicável e cenários de custo, espera e equilíbrio.',
  purpose='Separar o que impede, o que condiciona e o que ainda não se sabe, com cálculo determinístico e sem inventar números.',
  audience=['Com local em negociação', 'Traspaso'], deps=['tool-rules', 'tool-finance', 'kb-rules', 'rev-tecnico', 'rev-financeiro'],
  reality='prototipo', maturity='documental', horizon='agora', prio=3, icon='chart',
  ev=[E('A', 'Registro de regras Sant Martí v0.2: 7 propostas, 0 revisadas por profissional.', 'piloto-03'),
      E('H', 'Defaults escondidos (clientes/dia 120/70/60, aluguel €1.800) devem sair do simulador.', 'rf')],
  next=['Técnico de licenças revisa o registro v0.2', 'Especialista financeiro revisa método e premissas'],
  legacy=['opp-val-checklist', 'opp-int-norms', 'opp-val-scenarios'])
C('plat-an-reg', 'plat-analysis', 'Regulatório e técnico', 'Plano de usos, distâncias, licença; só conclui com regra revisada.', 'prototipo', 'agora', 3, deps=['kb-rules', 'tool-rules', 'rev-tecnico'])
C('plat-an-market', 'plat-analysis', 'Mercado e concorrência', 'Quem está em volta, complementares e lacunas de oferta (sem inferir demanda).', 'prototipo', 'proximo', 1, deps=['kb-census'])
C('plat-an-fin', 'plat-analysis', 'Financeiro: custo, espera e equilíbrio', 'Cenários editáveis; só com aluguel e ticket informados.', 'prototipo', 'agora', 2, deps=['tool-finance', 'rev-financeiro'])
C('plat-an-traspaso', 'plat-analysis', 'Leitura de traspaso', 'O que um traspaso transfere de fato: licença, contrato, obras, dívidas.', 'desenhado', 'proximo', 2, deps=['rev-juridico'])

N('plat-workspace', 'platform', 'area', 'Workspace & project management', 'Mi proyecto: ideias, locais, documentos, tarefas e decisões num só lugar.',
  purpose='Acompanhar o projeto do primeiro endereço até a abertura e ligar o digital ao trabalho da consultoria.',
  audience=['Clientes com projeto ativo', 'Consultores Clau', 'Especialistas convidados (futuro)'],
  offers=['Plus €29/mês ou Project Pass €79/90 dias (hipóteses; escolher um)'], reality='prototipo', maturity='hipotese', horizon='proximo', prio=1, icon='folder',
  revenue='Hipótese: acesso recorrente só se houver uso repetido.',
  next=['Escolher Plus ou Project Pass quando houver uso repetido'], legacy=['opp-ws-project', 'opp-find-compare'])
C('plat-ws-save', 'plat-workspace', 'Salvar e comparar locais', 'Lista de candidatos com notas.', 'prototipo', 'proximo', 1)
C('plat-ws-docs', 'plat-workspace', 'Documentos e evidências do projeto', 'Contrato, licenças e fotos com origem e data.', 'desenhado', 'proximo', 1)
C('plat-ws-tasks', 'plat-workspace', 'Tarefas, decisões e responsáveis', 'Quem faz o quê até a abertura.', 'desenhado', 'futuro', 0)
C('plat-ws-shared', 'plat-workspace', 'Espaço partilhado com a consultoria', 'O consultor e o especialista trabalham no mesmo projeto do cliente.', 'possibilidade', 'futuro', 0)

N('plat-pro', 'platform', 'area', 'Professional & expansion tools', 'Ferramentas futuras para técnicos, agências e redes em expansão.',
  purpose='Servir quem trabalha com locais todos os dias, se a base de dados e regras amadurecer.',
  audience=['Engenheiros e arquitetos', 'Agências imobiliárias', 'Redes e franquias'],
  offers=['Pro Technical €79/mês', 'Pro Agency €149/mês', 'Pro Expansion desde €299/mês', 'API / licenciamento'],
  reality='possibilidade', maturity='hipotese', horizon='futuro', prio=0, icon='expand',
  revenue='Hipótese B2B recorrente; preços só para entrevistas.',
  legacy=['opp-b2b-technical', 'opp-b2b-agency', 'opp-expd-territory', 'opp-int-export'])
C('plat-pro-tech', 'plat-pro', 'Pro Technical', 'Para engenheiros e arquitetos: regras e histórico por endereço.', 'possibilidade', 'futuro', 0)
C('plat-pro-agency', 'plat-pro', 'Pro Agency', 'Para agências: fichas de local com evidências.', 'possibilidade', 'futuro', 0)
C('plat-pro-expansion', 'plat-pro', 'Pro Expansion', 'Território e comparação de áreas para redes.', 'possibilidade', 'futuro', 0)
C('plat-pro-api', 'plat-pro', 'API / MCP', 'Exportação AI-readable; depende de direitos sobre os dados.', 'possibilidade', 'futuro', 0)

# ---------------------------------------------------------------- 02 Consulting
cons = [
 ('cons-find', 'Find', 'Critérios, zonas e shortlist de locais sem intermediar.', 'desenhado', 'proximo', 1, '€490–990 (hipótese)', ['opp-find-consulting'],
  'Diferenciar da OAE e não virar intermediação (AICAT).'),
 ('cons-validate', 'Validate', 'Investigar antes de assinar, com o relatório e revisão humana.', 'prototipo', 'agora', 3, 'Relatório assistido + Expert Review sob orçamento', ['opp-val-triage', 'opp-val-expert'],
  'Tese central a validar. Pipeline 0.3 já apoia o concierge; nenhum cliente real ainda.'),
 ('cons-acquire', 'Acquire', 'Due diligence de traspaso e revisão de contrato.', 'desenhado', 'agora', 3, '€690–1.490 (hipótese)', ['opp-acq-diligence', 'opp-acq-contract'],
  'DR §18: dor alta. Depende de parecer AICAT.'),
 ('cons-build', 'Build', 'Adaptação, orçamento total e coordenação de obra com parceiros.', 'desenhado', 'proximo', 1, 'A partir de €1.500 (hipótese)', ['opp-build-adapt', 'opp-build-coord'], ''),
 ('cons-brand', 'Brand', 'Conceito, posicionamento e identidade para quem vai entrar pela porta.', 'desenhado', 'futuro', 0, '€990–2.490 (hipótese)', ['opp-brand-strategy'], 'DR §18: posterior.'),
 ('cons-operate', 'Operate', 'Equipe, fornecedores, rotinas e playbook para o primeiro dia.', 'desenhado', 'proximo', 1, '€1.490–2.990 (hipótese)', ['opp-op-playbook'], ''),
 ('cons-experience', 'Experience', 'Excelência de serviço: ligar a promessa da marca ao que clientes e equipe vivem.', 'desenhado', 'investigacao', 1, 'Audit / Sprint / Partner (sem preço)', ['opp-exp-audit', 'opp-exp-sprint'],
  'Incubada, não validada: pesquisa pendente.'),
 ('cons-grow', 'Grow', 'Acompanhamento pós-abertura e melhoria contínua.', 'desenhado', 'futuro', 0, '€390–790/mês (hipótese)', ['opp-grow-growth', 'opp-grow-feedback'], ''),
 ('cons-expand', 'Expand', 'Critérios para novas unidades, redes e franquias.', 'possibilidade', 'futuro', 0, 'Projeto B2B sob orçamento', ['opp-expd-franchise'], ''),
 ('cons-360', 'Clau 360', 'Coordena os módulos escolhidos do início à abertura.', 'desenhado', 'futuro', 0, 'A partir de €4.900 (hipótese)', ['opp-360'],
  'Até 60 h internas por projeto; capacidade não confirmada.'),
]
for cid, name, line, real, hor, prio, rev, leg, note in cons:
    N(cid, 'consulting', 'area', name, line, reality=real, horizon=hor, prio=prio, revenue=rev, legacy=leg, notes=note,
      maturity='documental' if cid in ('cons-validate', 'cons-acquire', 'cons-find', 'cons-build') else 'hipotese', icon=cid.split('-')[1],
      audience=['Empreendedores de F&B e comércio'], deps=['net-specialists'] if cid not in ('cons-brand',) else [])
# detalhes dos módulos
C('cons-val-concierge', 'cons-validate', 'Validate assistido (concierge)', 'Consultor + pipeline 0.3 + especialista; entrega ficha e próximos passos.', 'prototipo', 'agora', 3,
  deps=['tool-pipeline', 'rev-tecnico', 'rev-fran'], ev=[E('H', 'Piloto assistido 0.3 pronto; faltam 5 empreendedores e técnico de licenças (Fran).', 'piloto-03')])
C('cons-val-visit', 'cons-validate', 'Visita técnica ao local', 'Técnico parceiro verifica o que o dado não vê.', 'desenhado', 'agora', 2, deps=['net-tech'],
  revenue='Referência de mercado: MIB €400 visita + estudo (C)')
C('cons-acq-dd', 'cons-acquire', 'Due diligence de traspaso', 'Licença, contrato, obras, dívidas, o que de fato se transfere.', 'desenhado', 'agora', 3, deps=['net-legal', 'rev-juridico'])
C('cons-acq-contract', 'cons-acquire', 'Revisão de contrato e renovação', 'Cláusulas, prazos e riscos com advogado parceiro.', 'desenhado', 'proximo', 1, deps=['net-legal'])
C('cons-acq-nego', 'cons-acquire', 'Preparação de negociação', 'Argumentos e condições com base nas evidências.', 'possibilidade', 'proximo', 1)
C('cons-build-budget', 'cons-build', 'Avaliação de adaptação e orçamento total', 'Quanto custa e quanto demora tornar o local apto.', 'desenhado', 'proximo', 1, deps=['net-tech', 'net-build'])
C('cons-build-coord', 'cons-build', 'Coordenação de obra e fornecedores', 'Via parceiros sob demanda.', 'desenhado', 'futuro', 0, deps=['net-build'])
C('cons-op-playbook', 'cons-operate', 'Playbook de abertura', 'Rotinas, fornecedores, checklists do primeiro mês.', 'desenhado', 'proximo', 1)
C('cons-op-talent', 'cons-operate', 'Talent mapping', 'Que perfis contratar, onde encontrá-los, como avaliar.', 'possibilidade', 'futuro', 1, deps=['net-ops'])
C('cons-op-training', 'cons-operate', 'Team training', 'Formação da equipe antes e depois de abrir.', 'possibilidade', 'futuro', 1, deps=['net-ops'])
C('cons-op-improve', 'cons-operate', 'Operational improvement', 'Diagnóstico de processos e custos em negócio aberto.', 'possibilidade', 'futuro', 0)
C('cons-exp-audit', 'cons-experience', 'Experience Audit', 'Diagnóstico do serviço vivido por clientes e equipe.', 'desenhado', 'investigacao', 1)
C('cons-exp-sprint', 'cons-experience', 'Team & Service Sprint', 'Sprint curto de padrões de serviço com a equipe.', 'desenhado', 'investigacao', 1)
C('cons-exp-excellence', 'cons-experience', 'Service excellence standard', 'Padrão Clau de hospitality aplicável a qualquer negócio de porta aberta.', 'possibilidade', 'investigacao', 0, deps=['rev-fran'])
C('cons-grow-follow', 'cons-grow', 'Growth mensal', 'Indicadores, rituais e ajustes depois de abrir.', 'desenhado', 'futuro', 0)
C('cons-brand-strategy', 'cons-brand', 'Estratégia e direção de marca', 'Conceito, nome, identidade e voz.', 'desenhado', 'futuro', 0, deps=['net-creative'])
C('cons-expand-criteria', 'cons-expand', 'Critérios de expansão', 'Requisitos de local e território para redes.', 'possibilidade', 'futuro', 0)
N('cons-modes', 'consulting', 'area', 'Modos de atendimento', 'Presencial, orientação pessoal e acompanhamento remoto.',
  purpose='A forma de entrega é parte do valor: estar no local, ouvir a pessoa, acompanhar decisões.',
  reality='desenhado', maturity='hipotese', horizon='agora', prio=2, icon='person', audience=['Todos os clientes da consultoria'])
C('cons-mode-onsite', 'cons-modes', 'Consultoria presencial', 'Visita ao local, ao bairro e ao negócio com o cliente.', 'desenhado', 'agora', 2)
C('cons-mode-guidance', 'cons-modes', 'Orientação pessoal 1:1', 'Sessões para decidir com calma e com dados.', 'desenhado', 'agora', 2)
C('cons-mode-remote', 'cons-modes', 'Acompanhamento remoto', 'Pelo workspace partilhado, com marcos e alertas.', 'possibilidade', 'proximo', 0, deps=['plat-ws-shared'])
N('net-specialists', 'consulting', 'area', 'Rede de especialistas e parceiros', 'Técnicos, juristas, financeiros, construtoras, criativos e operação, curados pela Clau.',
  purpose='Executar com quem tem habilitação o que a Clau não faz nem assina, com escopo, prazo e responsabilidade claros.',
  audience=['Clientes da consultoria', 'Plataforma (Expert Review)'], reality='possibilidade', maturity='hipotese', horizon='agora', prio=3, icon='partners',
  revenue='Hipótese: Expert Review sob orçamento; comissão de indicação depende de parecer AICAT.',
  ev=[E('H', '0 parceiros confirmados até 13/12. Fran recrutando técnico de licenças.', 'piloto-03')],
  next=['3–5 parceiros revisam exemplos e orçamento (x-experts)'], legacy=['opp-part-network', 'opp-val-expert'],
  notes='Começar com rede curada pequena; marketplace aberto fica fora (cold start).')
C('net-tech', 'net-specialists', 'Técnicos de licenças, engenheiros e arquitetos', 'Visita, viabilidade técnica e licença.', 'possibilidade', 'agora', 3)
C('net-legal', 'net-specialists', 'Advogados e gestorías', 'Contrato, traspaso, sociedade.', 'possibilidade', 'proximo', 2)
C('net-fin', 'net-specialists', 'Especialistas financeiros', 'Método, premissas e viabilidade.', 'possibilidade', 'proximo', 1)
C('net-build', 'net-specialists', 'Construtoras e fornecedores', 'Obra, mobiliário, equipamento.', 'possibilidade', 'futuro', 0)
C('net-creative', 'net-specialists', 'Criativos', 'Marca, interiorismo, fotografia.', 'possibilidade', 'futuro', 0)
C('net-ops', 'net-specialists', 'Operação, talento e treinamento', 'Recrutamento, formação, serviço.', 'possibilidade', 'futuro', 0)
C('net-agencies', 'net-specialists', 'Agências habilitadas', 'Inventário de locais e traspasos, com quem pode intermediar.', 'possibilidade', 'futuro', 0,
  notes='Clau não intermedeia: parceiro habilitado faz essa parte.')

# ---------------------------------------------------------------- 03 Editorial
ed = [
 ('ed-interviews', 'Entrevistas com empreendedores', '«Abrió hace poco»: quem abriu, por quê, quanto custou, o que faria diferente.', 'desenhado', 'agora', 3, 'people'),
 ('ed-openings', 'Novas aberturas', 'O que abriu esta semana na cidade, com contexto do lugar.', 'desenhado', 'proximo', 1, 'spark'),
 ('ed-neighborhood', 'Histórias de bairro', '«Barrio a barrio» e «Este local fue…»: a memória comercial da rua.', 'desenhado', 'agora', 2, 'map'),
 ('ed-architecture', 'Arquitetura e interiores', 'Como espaços comuns viraram lugares memoráveis.', 'possibilidade', 'futuro', 0, 'build'),
 ('ed-hospitality', 'Hospitality e excelência de serviço', 'Ofício de servir bem: equipes, rituais, detalhes.', 'possibilidade', 'proximo', 1, 'experience'),
 ('ed-education', 'Educação de negócios', '«¿Cuánto cuesta abrir…?», licenças explicadas, erros comuns.', 'desenhado', 'proximo', 2, 'book'),
 ('ed-opportunities', 'Locais e traspasos selecionados', '«Lo que el anuncio no dice»: oportunidades com informação autorizada.', 'desenhado', 'investigacao', 1, 'key'),
]
for eid, name, line, real, hor, prio, ic in ed:
    N(eid, 'editorial', 'area', name, line, reality=real, horizon=hor, prio=prio, icon=ic, maturity='hipotese',
      audience=['Comunidade Clau'], legacy=['opp-media-content'] if eid in ('ed-interviews', 'ed-neighborhood') else [])
n = {x['id']: x for x in nodes}
n['ed-opportunities'].update(notes='Decisão da Elô (10/12): anúncios externos ficam de fora; só anúncios internos e autorizados. Anúncios reais só após parecer AICAT. Nunca copiar portais (termos Idealista; TJUE C-762/19).',
                              deps=['ed-ethics'], ev=[E('B', 'Termos do Idealista proíbem cópia, scraping e deep link sem autorização.', 'anuncios')])
n['ed-interviews'].update(purpose='Dar rosto e números reais a quem abriu, com consentimento. É a série de partida do piloto.',
                           ev=[E('H', 'Proposta: começar por entrevistas + história do endereço, ~8 h/semana, 8 semanas.', 'dv-322')],
                           next=['Lista de 8 pessoas que abriram em 2025–2026', 'Guião de entrevista e autorização de imagem'])
C('ed-int-video', 'ed-interviews', 'Vídeo curto (Reels/TikTok)', '60–90 s, a pessoa no seu lugar.', 'desenhado', 'agora', 2)
C('ed-int-long', 'ed-interviews', 'Entrevista longa (newsletter/site)', 'Texto com números e aprendizados.', 'desenhado', 'proximo', 1)
C('ed-nb-history', 'ed-neighborhood', '«Este local fue…»', 'A história de um endereço a partir do censo.', 'prototipo', 'agora', 2, deps=['kb-census'],
  ev=[E('H', 'Campanha desenhada no bento board de marca (10/12).', 'branding')])
C('ed-nb-barrio', 'ed-neighborhood', '«Barrio a barrio»', 'Retrato de bairro com dados e pessoas.', 'desenhado', 'proximo', 1)
C('ed-edu-cost', 'ed-education', '«¿Cuánto cuesta abrir…?»', 'Custos reais por tipo de negócio, com fontes.', 'desenhado', 'proximo', 1)
C('ed-edu-license', 'ed-education', 'Licenças explicadas', 'O que é cada trâmite e quanto demora (prazo legal ≠ observado).', 'possibilidade', 'proximo', 1, deps=['kb-rules'])
C('ed-edu-note', 'ed-education', '«La nota Clau»', 'Análise de um lugar com critérios públicos.', 'desenhado', 'futuro', 0)
N('ed-channels', 'editorial', 'area', 'Formatos e canais', 'Fotografia, vídeo, redes, newsletter e eventos.',
  purpose='Onde e como o editorial chega às pessoas.', reality='desenhado', maturity='hipotese', horizon='agora', prio=2, icon='media')
C('ed-ch-photo', 'ed-channels', 'Fotografia', '«La gente que abre»: ofício, luz real, pessoas antes de fachadas.', 'desenhado', 'agora', 2,
  notes='Direitos das fotos da pasta photos a verificar antes de uso público.')
C('ed-ch-video', 'ed-channels', 'Vídeo', 'Storyboards e 3 vídeos gerados dos dados (V4.5).', 'prototipo', 'proximo', 1)
C('ed-ch-social', 'ed-channels', 'Instagram e TikTok', 'Séries semanais; perfil, língua e quem aparece a decidir.', 'desenhado', 'agora', 2)
C('ed-ch-news', 'ed-channels', 'Newsletter', 'Resumo semanal com consentimento.', 'possibilidade', 'proximo', 1)
C('ed-ch-events', 'ed-channels', 'Eventos e encontros', 'Conversas no local de quem abriu.', 'possibilidade', 'futuro', 0)
N('ed-ethics', 'editorial', 'area', 'Voz e independência editorial', 'Personalidade própria e regras que separam editorial de comercial.',
  purpose='Garantir que o conteúdo valha por si: escolha por interesse, rótulo em tudo o que é pago, consentimento de quem aparece.',
  reality='possibilidade', maturity='hipotese', horizon='agora', prio=2, icon='shield',
  next=['Escrever guia editorial de 1 página', 'Definir regra de patrocínio rotulado'])

# ---------------------------------------------------------------- Intelligence
groups = [
 ('int-agents', 'Agentes especializados', 'Rede multiagente desenhada (0.1) sobre o pipeline 0.3; nada implementado.', 'desenhado', 'agent'),
 ('int-data', 'Dados e evidências', 'Fontes públicas com bytes brutos, sha256, data e unidade.', 'prototipo', 'data'),
 ('int-kb', 'Bases de conhecimento', 'Regras, dores, casos e fontes que todos os pilares consultam.', 'prototipo', 'book'),
 ('int-methods', 'Metodologias e playbooks', 'Como a Clau investiga e decide, por escrito.', 'desenhado', 'list'),
 ('int-tools', 'Ferramentas determinísticas', 'Código que calcula e verifica sem modelo de linguagem.', 'prototipo', 'tool'),
 ('int-auto', 'Automação', 'Coleta, atualização e produção repetível.', 'prototipo', 'loop'),
 ('int-qa', 'Garantia de qualidade', 'Validadores, testes adversariais e portões.', 'prototipo', 'shield'),
 ('int-review', 'Revisão humana profissional', 'Quem assina o que a máquina não pode: nunca aprovação simulada.', 'desenhado', 'person'),
]
for gid, name, line, real, ic in groups:
    N(gid, 'intelligence', 'area', name, line, reality=real, maturity='documental' if real != 'desenhado' else 'hipotese', horizon='agora', prio=2, icon=ic)

def I(id, parent, type, name, line, reality, horizon='agora', prio=1, **kw):
    return N(id, parent, type, name, line, reality=reality, horizon=horizon, prio=prio, **kw)
# agentes
I('ag-orch', 'int-agents', 'agent', 'Orquestrador', 'Decide quais agentes chamar conforme o objetivo; N1 só endereço não bloqueia.', 'desenhado', prio=2,
  next=['Grafo de dependências tipado (rede 0.2)'], ev=[E('H', 'Parecer 13/12 (P0-4): corrigir roteamento N1 sem conceito.', 'en-02')])
I('ag-property', 'int-agents', 'agent', 'Property agent', 'Identidade do imóvel: Catastro, censo, histórico, unidade.', 'desenhado', prio=2)
I('ag-market', 'int-agents', 'agent', 'Market agent', 'Concorrência, complementares e contexto de bairro.', 'desenhado', prio=1)
I('ag-financial', 'int-agents', 'agent', 'Financial agent', 'Usa só calculadoras determinísticas; vazio quando faltam aluguel ou ticket.', 'desenhado', prio=1)
I('ag-regulatory', 'int-agents', 'agent', 'Regulatory & Technical agent', 'Aplica regras revisadas; sem regra revisada, inconclusivo.', 'desenhado', prio=2)
I('ag-qa', 'int-agents', 'agent', 'Evidence & QA agent', 'Confere suporte, data, unidade e direitos de cada afirmação.', 'desenhado', prio=2)
I('ag-editorial', 'int-agents', 'agent', 'Editorial research agent', 'Prepara pautas: histórico do endereço, dados do bairro, perguntas.', 'possibilidade', 'proximo', 0)
I('ag-consult', 'int-agents', 'agent', 'Consulting copilot', 'Monta o caso com os playbooks antes da sessão humana.', 'possibilidade', 'futuro', 0)
I('ag-match', 'int-agents', 'agent', 'Specialist matching', 'Sugere o especialista certo por escopo, zona e disponibilidade.', 'possibilidade', 'futuro', 0)
I('ag-live', 'int-agents', 'agent', 'Clau Live (conversa)', 'Conversa com a cidade; hoje motor sem IA + chamada de modelo no protótipo.', 'prototipo', 'proximo', 0)
# dados
I('kb-census', 'int-data', 'knowledge', 'Censo comercial BCN', '2016 e 2022 completos; 2019/2024 truncados; 7 linhas 2024 a verificar.', 'prototipo', prio=3,
  next=['Rodar tools/rebuild_census.py no Mac'], ev=[E('A', 'Transformação 2022 do protótipo reproduzida exata (13/12).', 'piloto-03')])
I('data-catastro', 'int-data', 'knowledge', 'Catastro', '12 parcelas adquiridas com bytes brutos e sha256.', 'prototipo', prio=2)
I('data-terraces', 'int-data', 'knowledge', 'Terraços (histórico Sant Martí)', 'Licenças de terraço por ano.', 'prototipo', prio=1)
I('data-geo', 'int-data', 'knowledge', 'Geografia (carrerer, bairros, mapa base)', 'Endereços normalizados e limites.', 'prototipo', prio=1)
I('data-ledger', 'int-data', 'knowledge', 'Ledger de evidências', 'Append-only, IDs gerados pelo backend, autoria e data.', 'desenhado', prio=3,
  next=['Implementar na fase 1 da rede 0.2 (offline)'])
I('data-sources', 'int-data', 'knowledge', 'Manifesto de fontes', 'Origem, licença, data e limitações de cada fonte.', 'prototipo', prio=1)
# KBs
I('kb-rules', 'int-kb', 'knowledge', 'Registro de regras Sant Martí', 'v0.2: 7 propostas, 0 revisadas; cobertura v0.1 proposta por IA.', 'prototipo', prio=3,
  next=['Revisão por técnico de licenças'], ev=[E('A', 'Motor 0.3: sem regra revisada → evaluación no concluida.', 'piloto-03')])
I('kb-pains', 'int-kb', 'knowledge', 'Dores de quem abre (20)', 'Mapa de dores com intensidade hipotética e evidência A/B/C/H.', 'prototipo', prio=1)
I('kb-cases', 'int-kb', 'knowledge', 'Casos piloto', 'Mallorca 601, Pamplona 33 e 5 endereços de Sant Martí; regressão, não prova.', 'prototipo', prio=2)
I('kb-dv', 'int-kb', 'knowledge', 'Documento Vivo', 'Estratégia, pesquisa e decisões cumulativas.', 'construido', prio=1)
I('kb-editorial', 'int-kb', 'knowledge', 'Arquivo editorial', 'Entrevistas e histórias como conhecimento consultável (com consentimento).', 'possibilidade', 'proximo', 0)
I('kb-network', 'int-kb', 'knowledge', 'Mapa de especialistas', 'Quem sabe o quê, onde, com que habilitação.', 'possibilidade', 'proximo', 1)
# métodos
I('m-reportfirst', 'int-methods', 'playbook', 'Report First (N1–N4, estados)', 'Spec do relatório padrão-ouro, 4 níveis, 4 decisões, estados por afirmação.', 'desenhado', prio=3)
I('m-pb-fran', 'int-methods', 'playbook', 'Playbook F&B e mercado (Fran)', 'Template de conhecimento com escopo, data e validade.', 'desenhado', 'proximo', 1)
I('m-pb-fin', 'int-methods', 'playbook', 'Playbook financeiro', 'Método e premissas revisados por especialista nomeado.', 'desenhado', 'proximo', 1)
I('m-pb-tech', 'int-methods', 'playbook', 'Playbook técnico e licenças', 'Checklist por atividade e zona.', 'desenhado', 'proximo', 2)
I('m-pb-ux', 'int-methods', 'playbook', 'Playbook dados e UX (Elô)', 'Como mostrar incerteza, lacunas e pedidos.', 'desenhado', 'proximo', 1)
I('m-consult', 'int-methods', 'playbook', 'Método modular de consultoria', 'Find → Expand: entradas, entregas e critérios de cada pacote.', 'desenhado', 'proximo', 1)
I('m-editorial', 'int-methods', 'playbook', 'Guia editorial', 'Voz, pauta, consentimento, rótulos.', 'possibilidade', 'agora', 1)
# ferramentas
I('tool-pipeline', 'int-tools', 'tool', 'Pipeline 0.3', 'Do endereço ao relatório schema 1.1, com evidências e lacunas.', 'prototipo', prio=3,
  ev=[E('A', 'Mediana 1.121 ms frio / 454 ms quente.', 'piloto-03')])
I('tool-rules', 'int-tools', 'tool', 'Motor de regras', 'Aplica o registro de regras; conclui só com regra revisada.', 'prototipo', prio=3)
I('tool-finance', 'int-tools', 'tool', 'Calculadora financeira', 'Custo, espera e equilíbrio; sem inputs inventados.', 'prototipo', prio=2)
I('tool-catastro', 'int-tools', 'tool', 'catastro_acquire', 'Aquisição com bytes brutos, sha256 e origem.', 'prototipo', prio=1)
I('tool-census', 'int-tools', 'tool', 'rebuild_census', 'Reconstrói 2019/2024 a partir dos CSV (roda no Mac).', 'prototipo', prio=2)
I('tool-geo', 'int-tools', 'tool', 'Indicadores geográficos', 'Distâncias e densidades para regras.', 'prototipo', prio=1)
# automação
I('auto-ingest', 'int-auto', 'tool', 'Ingestão com guarda', 'Só fontes permitidas, com registro.', 'prototipo', prio=1)
I('auto-refresh', 'int-auto', 'tool', 'Atualização programada de fontes', 'Censo, terraços, normas por data.', 'possibilidade', 'proximo', 0)
I('auto-films', 'int-auto', 'tool', 'Vídeos gerados dos dados', 'Cenas e render a partir do censo.', 'prototipo', 'proximo', 0)
I('auto-content', 'int-auto', 'tool', 'Pauta automática', 'Novas aberturas e mudanças de atividade viram sugestão de pauta.', 'possibilidade', 'futuro', 0)
# QA
I('qa-validators', 'int-qa', 'tool', 'Validador V1–V17', 'Esquema, fixtures fora de relatórios reais, afirmação normativa só com regra revisada.', 'prototipo', prio=3,
  ev=[E('A', 'run_tests 61/2/5 sem falhas; test_audit_0_3 18/18 (13/12).', 'piloto-03')])
I('qa-v18', 'int-qa', 'tool', 'Validadores V18–V22', 'Suporte semântico, tempo, unidade, direitos; fechar conflito exige nova evidência.', 'desenhado', 'proximo', 2)
I('qa-adversarial', 'int-qa', 'tool', 'Testes adversariais e holdout selado', 'Citações verdadeiras mas irrelevantes, casos inéditos fora dos prompts.', 'desenhado', 'proximo', 2)
# revisão humana
I('rev-humana', 'int-review', 'human', 'Portões de revisão', 'Conclusões críticas só com aprovação humana registrada.', 'desenhado', prio=3)
I('rev-fran', 'int-review', 'human', 'Fran: hospitality e F&B', 'Experiência de setor; não assina método financeiro.', 'construido', prio=2, owner='Fran')
I('rev-tecnico', 'int-review', 'human', 'Técnico de licenças', 'Revisa regras e visita locais. Em recrutamento.', 'possibilidade', prio=3)
I('rev-financeiro', 'int-review', 'human', 'Especialista financeiro', 'Revisa método e premissas. A nomear.', 'possibilidade', 'proximo', 1)
I('rev-juridico', 'int-review', 'human', 'Jurista (AICAT e contratos)', 'Parecer de escopo pendente.', 'possibilidade', prio=3)
I('rev-elo', 'int-review', 'human', 'Elô: dados e UX', 'Qualidade de dados, apresentação de incerteza.', 'construido', prio=2, owner='Elô')

# ---------------------------------------------------------------- ligações entre áreas
# kinds: alimenta, converte, encaminha, executa, gera, depende
L('ed-interviews', 'plat-discovery', 'alimenta', 'Quem vê a história pesquisa o próprio endereço')
L('ed-neighborhood', 'plat-location', 'alimenta', 'Histórias de bairro levam ao passaporte do bairro')
L('ed-opportunities', 'plat-discovery', 'alimenta', 'Local selecionado → análise grátis do endereço')
L('ed-education', 'plat-reports', 'alimenta', 'Explica o que o relatório responde')
L('ed-hospitality', 'cons-experience', 'alimenta', 'Interesse por serviço vira diagnóstico')
L('ed-openings', 'net-specialists', 'alimenta', 'Quem fez a obra e a marca aparece com crédito')
L('plat-discovery', 'plat-reports', 'converte', 'Grátis → relatório pago')
L('plat-discovery', 'plat-workspace', 'converte', 'Guardar o local cria o projeto')
L('plat-reports', 'cons-validate', 'encaminha', '«Verificar antes de firmar» → acompanhamento humano')
L('plat-reports', 'net-specialists', 'encaminha', 'Expert Review com técnico parceiro')
L('plat-analysis', 'cons-acquire', 'encaminha', 'Traspaso com dúvidas → due diligence')
L('plat-workspace', 'cons-360', 'encaminha', 'Projeto grande → coordenação')
L('cons-find', 'plat-workspace', 'depende', 'Shortlist vive no workspace')
L('cons-validate', 'plat-reports', 'depende', 'Consultor usa o relatório como base')
L('cons-validate', 'net-specialists', 'executa', 'Visita e parecer técnico')
L('cons-acquire', 'net-specialists', 'executa', 'Advogado e gestoría')
L('cons-build', 'net-specialists', 'executa', 'Obra e fornecedores')
L('cons-brand', 'net-specialists', 'executa', 'Criativos')
L('cons-operate', 'net-specialists', 'executa', 'Talento e formação')
L('cons-modes', 'cons-validate', 'depende', 'Presencial e 1:1 são o diferencial do Validate')
L('cons-grow', 'ed-interviews', 'gera', 'Cliente que abriu pode virar história (com consentimento)')
L('cons-validate', 'int-kb', 'gera', 'Casos e regras revisadas voltam à base')
L('net-specialists', 'int-methods', 'gera', 'Especialistas escrevem playbooks com escopo e validade')
L('ed-interviews', 'int-kb', 'gera', 'Entrevistas alimentam o mapa de dores')
L('int-kb', 'ed-education', 'alimenta', 'O que a base sabe vira conteúdo educativo')
L('cons-expand', 'plat-pro', 'converte', 'Redes viram clientes Pro Expansion')
L('plat-pro', 'net-specialists', 'alimenta', 'Profissionais usuários viram parceiros')
L('ed-channels', 'ed-interviews', 'depende', '')

# suporte da Intelligence (kind suporta)
SUP = {
 'ag-orch': ['plat-reports', 'cons-validate'],
 'ag-property': ['plat-discovery', 'plat-reports', 'plat-location', 'cons-validate', 'cons-acquire'],
 'ag-market': ['plat-discovery', 'plat-analysis', 'plat-location', 'cons-find', 'cons-expand', 'ed-neighborhood'],
 'ag-financial': ['plat-analysis', 'cons-validate', 'cons-acquire', 'cons-build'],
 'ag-regulatory': ['plat-analysis', 'plat-reports', 'cons-validate', 'cons-build', 'cons-acquire'],
 'ag-qa': ['plat-reports', 'cons-validate', 'ed-opportunities'],
 'ag-editorial': ['ed-interviews', 'ed-openings', 'ed-neighborhood', 'ed-education'],
 'ag-consult': ['cons-find', 'cons-validate', 'cons-acquire', 'cons-operate', 'cons-360'],
 'ag-match': ['net-specialists', 'cons-360'],
 'ag-live': ['plat-discovery'],
 'kb-census': ['plat-discovery', 'plat-location', 'plat-analysis', 'ed-neighborhood', 'ed-openings', 'cons-find'],
 'data-catastro': ['plat-reports', 'cons-acquire'],
 'data-terraces': ['plat-location', 'plat-reports'],
 'data-geo': ['plat-discovery', 'plat-location'],
 'data-ledger': ['plat-reports', 'cons-validate', 'ed-opportunities'],
 'data-sources': ['plat-reports', 'ed-education'],
 'kb-rules': ['plat-analysis', 'plat-reports', 'cons-validate', 'cons-build', 'ed-education'],
 'kb-pains': ['plat-reports', 'cons-find', 'ed-education', 'ed-interviews'],
 'kb-cases': ['plat-reports', 'cons-validate', 'cons-acquire'],
 'kb-dv': ['platform', 'consulting', 'editorial'],
 'kb-editorial': ['ed-interviews', 'ed-neighborhood', 'cons-experience'],
 'kb-network': ['net-specialists', 'cons-360', 'cons-build'],
 'm-reportfirst': ['plat-reports', 'cons-validate'],
 'm-pb-fran': ['cons-validate', 'cons-operate', 'cons-experience', 'ed-hospitality'],
 'm-pb-fin': ['plat-analysis', 'cons-acquire'],
 'm-pb-tech': ['plat-analysis', 'cons-validate', 'cons-build'],
 'm-pb-ux': ['plat-discovery', 'plat-reports', 'plat-workspace'],
 'm-consult': ['cons-find', 'cons-validate', 'cons-acquire', 'cons-build', 'cons-brand', 'cons-operate', 'cons-360'],
 'm-editorial': ['ed-interviews', 'ed-opportunities', 'ed-channels', 'ed-ethics'],
 'tool-pipeline': ['plat-discovery', 'plat-reports', 'cons-validate'],
 'tool-rules': ['plat-analysis', 'plat-reports'],
 'tool-finance': ['plat-analysis', 'cons-acquire'],
 'tool-catastro': ['plat-reports'],
 'tool-census': ['plat-location', 'ed-neighborhood'],
 'tool-geo': ['plat-analysis', 'plat-location'],
 'auto-ingest': ['plat-location'],
 'auto-refresh': ['plat-location', 'plat-analysis'],
 'auto-films': ['ed-channels'],
 'auto-content': ['ed-openings'],
 'qa-validators': ['plat-reports'],
 'qa-v18': ['plat-reports'],
 'qa-adversarial': ['plat-reports'],
 'rev-humana': ['plat-reports', 'cons-validate', 'ed-opportunities'],
 'rev-fran': ['cons-validate', 'cons-operate', 'cons-experience', 'ed-interviews', 'ed-hospitality'],
 'rev-tecnico': ['plat-analysis', 'cons-validate', 'cons-build'],
 'rev-financeiro': ['plat-analysis', 'cons-acquire'],
 'rev-juridico': ['cons-acquire', 'cons-find', 'ed-opportunities'],
 'rev-elo': ['plat-discovery', 'plat-reports', 'plat-workspace'],
}
for a, targets in SUP.items():
    for t in targets:
        L(a, t, 'suporta', '', 'desenhado')

# ---------------------------------------------------------------- jornada
journey = dict(
 stages=[
  dict(id='s-discover', name='Descobrir', q='Existe um lugar e uma ideia que fazem sentido para mim?'),
  dict(id='s-free', name='Entender grátis', q='O que já se sabe deste endereço ou bairro?'),
  dict(id='s-deep', name='Aprofundar', q='O que pode impedir, quanto custa e quanto demora?'),
  dict(id='s-decide', name='Decidir com apoio', q='Assino, negocio ou descarto?'),
  dict(id='s-open', name='Abrir', q='Como adapto, contrato e preparo o primeiro dia?'),
  dict(id='s-grow', name='Operar e crescer', q='Como sirvo bem e melhoro?'),
  dict(id='s-story', name='Contar e devolver', q='O que aprendemos volta para a comunidade e para a base?'),
 ],
 paths=[
  dict(id='p-content', name='Entra pelo Editorial', who='Viu uma entrevista ou a história de um bairro', steps={
   's-discover': ['ed-interviews', 'ed-neighborhood'], 's-free': ['plat-discovery'], 's-deep': ['plat-reports'],
   's-decide': ['cons-validate'], 's-open': ['cons-build', 'cons-operate'], 's-grow': ['cons-grow'], 's-story': ['ed-interviews', 'int-kb']}),
  dict(id='p-address', name='Entra pela Plataforma', who='Tem um endereço ou link de anúncio', steps={
   's-free': ['plat-discovery'], 's-deep': ['plat-reports', 'plat-analysis'], 's-decide': ['net-specialists', 'cons-validate'],
   's-open': ['plat-workspace'], 's-story': ['ed-openings']}),
  dict(id='p-traspaso', name='Entra com um traspaso', who='Encontrou um negócio à venda', steps={
   's-free': ['plat-discovery'], 's-deep': ['plat-analysis'], 's-decide': ['cons-acquire', 'net-specialists'],
   's-open': ['cons-build'], 's-grow': ['cons-experience']}),
  dict(id='p-consult', name='Entra pela Consultoria', who='Indicação ou contato direto, quer alguém ao lado', steps={
   's-discover': ['cons-find', 'cons-modes'], 's-deep': ['plat-reports'], 's-decide': ['cons-validate'],
   's-open': ['cons-360', 'cons-brand'], 's-grow': ['cons-operate', 'cons-experience'], 's-story': ['int-kb']}),
  dict(id='p-existing', name='Negócio já aberto', who='Quer servir melhor, treinar equipe ou crescer', steps={
   's-discover': ['ed-hospitality'], 's-grow': ['cons-experience', 'cons-operate', 'cons-grow'], 's-story': ['ed-interviews']}),
  dict(id='p-pro', name='Profissional ou rede', who='Técnico, agência ou franquia', steps={
   's-discover': ['plat-pro'], 's-deep': ['plat-analysis'], 's-decide': ['cons-expand'], 's-story': ['net-specialists']}),
 ])

# ---------------------------------------------------------------- modelo de negócio
streams = [
 dict(id='rs-free', pillar='platform', name='Clau Explore', model='Gratuito', payer='Ninguém', price='€0', role='Aquisição', node='plat-discovery', state='prototipo'),
 dict(id='rs-report', pillar='platform', name='Relatórios avulsos', model='Por relatório', payer='Empreendedor', price='€49–€299 (conflito)', role='Receita principal a testar', node='plat-reports', state='desenhado'),
 dict(id='rs-access', pillar='platform', name='Plus ou Project Pass', model='Assinatura / passe', payer='Empreendedor com projeto', price='€29/mês ou €79/90 dias', role='Retenção', node='plat-workspace', state='desenhado'),
 dict(id='rs-pro', pillar='platform', name='Clau Pro', model='Assinatura B2B', payer='Técnicos, agências, redes', price='€79–€299/mês', role='Receita recorrente futura', node='plat-pro', state='possibilidade'),
 dict(id='rs-packs', pillar='consulting', name='Packs modulares', model='Projeto', payer='Empreendedor', price='€490–€2.990 por módulo', role='Receita principal a testar', node='consulting', state='desenhado'),
 dict(id='rs-360', pillar='consulting', name='Clau 360', model='Projeto coordenado', payer='Empreendedor / investidor', price='desde €4.900', role='Ticket alto', node='cons-360', state='desenhado'),
 dict(id='rs-growth', pillar='consulting', name='Growth e Experience', model='Mensal / sprint', payer='Negócio aberto', price='€390–€790/mês', role='Recorrência', node='cons-grow', state='desenhado'),
 dict(id='rs-review', pillar='consulting', name='Expert Review', model='Sob orçamento', payer='Empreendedor', price='Ref. €400 (MIB)', role='Margem sobre rede', node='net-specialists', state='possibilidade'),
 dict(id='rs-ed-indirect', pillar='editorial', name='Audiência e confiança', model='Indireto', payer='—', price='—', role='Aquisição e marca', node='editorial', state='desenhado'),
 dict(id='rs-ed-sponsor', pillar='editorial', name='Patrocínio rotulado', model='Patrocínio', payer='Marcas do setor', price='A definir', role='Receita direta futura', node='ed-ethics', state='possibilidade'),
 dict(id='rs-ed-events', pillar='editorial', name='Eventos', model='Ingresso / patrocínio', payer='Comunidade, marcas', price='A definir', role='Comunidade', node='ed-channels', state='possibilidade'),
 dict(id='rs-data', pillar='intelligence', name='Licenciamento de dados', model='Licença / API', payer='B2B', price='Sob orçamento', role='Futuro, depende de direitos', node='plat-pro-api', state='possibilidade'),
]
roles = [
 dict(pillar='editorial', acquire='Forte: chega antes da necessidade', convert='Fraco a medir', revenue='Baixa no início', cost='Tempo de produção (~8 h/semana)', moat='Arquivo e relações na cidade'),
 dict(pillar='platform', acquire='Médio: busca e indicação', convert='Grátis → relatório (sem taxa medida)', revenue='Relatórios, depois recorrência', cost='Dados, revisão e manutenção', moat='Evidências e regras revisadas acumuladas'),
 dict(pillar='consulting', acquire='Indicação e rede', convert='Alta intenção', revenue='Maior ticket por cliente', cost='Horas humanas e parceiros', moat='Confiança, presença e rede curada'),
 dict(pillar='intelligence', acquire='—', convert='Aumenta qualidade de tudo', revenue='Indireta', cost='Centro de custo (API, dados, revisão)', moat='Ledger, casos e playbooks próprios'),
]

# ---------------------------------------------------------------- evidências e experimentos
experiments = []
if LEGACY and os.path.exists(LEGACY):
    old = json.load(open(LEGACY, encoding='utf-8'))
    mapn = {'x-interviews': ['plat-reports', 'cons-validate', 'kb-pains'], 'x-report-useful': ['plat-reports'], 'x-payment': ['plat-reports', 'consulting'],
            'x-experts': ['net-specialists'], 'x-map': ['plat-discovery', 'plat-location'], 'x-legal': ['cons-acquire', 'cons-find', 'ed-opportunities'],
            'x-experience': ['cons-experience'], 'x-content': ['editorial', 'ed-interviews']}
    for x in old['experiments']:
        experiments.append(dict(id=x['id'], name=x['name'], hypothesis=x['hypothesis'], test=x['test'], criterion=x['criterion'],
                                status=x['status'], nodes=mapn.get(x['id'], []), src=x.get('src', ''), result=''))
    legacy = dict(source='Opportunity Map v1.0 (10/12/2026)', url='https://claude.ai/artifact/MmcvVRzPYz7PmiPjLyK8JF',
                  opportunities=[dict(id=o['id'], name=o['name'], area=o['area'], horizon=o['horizon'], maturity=o['maturity'], implStatus=o['implStatus'], problem=o.get('problem', '')) for o in old['opportunities']],
                  contradictions=old['contradictions'], notNow=old['notNow'], risks=old['risks'])
else:
    legacy = dict(source='', opportunities=[], contradictions=[], notNow=[], risks=[])
experiments += [
 dict(id='x-network', name='Rede de agentes vs pipeline (A0/C/B)', hypothesis='Agentes especializados acham mais fatos úteis sem erros críticos.',
      test='A0 pipeline 0.3, C agente único, B rede; mesmos dados e orçamento; holdout selado; revisão cega.', criterion='0 erros críticos, sem regressão de cobertura, custo e tempo dentro do teto.',
      status='proposto', nodes=['int-agents', 'tool-pipeline', 'qa-adversarial'], src='en-02', result=''),
 dict(id='x-free-paid', name='Grátis → pago', hypothesis='Parte de quem usa a análise grátis pede o relatório.',
      test='Análise grátis com CTA de relatório concierge para leads reais.', criterion='Taxa de pedido medida (meta após baseline).',
      status='proposto', nodes=['plat-discovery', 'plat-reports'], src='', result=''),
 dict(id='x-editorial-voice', name='Editorial com valor próprio', hypothesis='As pessoas seguem e partilham o conteúdo mesmo sem querer abrir já.',
      test='8 semanas, 1–2 séries; medir guardados, partilhas, respostas e pedidos de análise separados.', criterion='Audiência que volta + ≥1 pedido qualificado por semana (a calibrar).',
      status='proposto', nodes=['editorial', 'ed-interviews', 'ed-ethics'], src='dv-322', result=''),
 dict(id='x-onsite', name='Valor do presencial', hypothesis='Visita com o cliente muda a decisão mais do que o relatório sozinho.',
      test='3 casos Validate com e sem visita; entrevista depois.', criterion='Cliente cita algo que só a visita revelou.',
      status='proposto', nodes=['cons-modes', 'cons-validate'], src='', result=''),
]
sources = [
 dict(id='dv', title='Clau — Documento Vivo (3.8 / 3.22)', date='10/12/2026'),
 dict(id='dv-xiii', title='DV XIII — Planos, packs e monetização v0.1', date='08/12/2026'),
 dict(id='dv-xiv', title='DV XIV — Consultoria modular v0.2', date='08/12/2026'),
 dict(id='dv-321', title='DV v3.21 — Experience (proposta incubada)', date='10/12/2026'),
 dict(id='dv-322', title='Como a Clau funciona e frentes de engajamento (doc)', date='10/12/2026'),
 dict(id='dr', title='Clau Deep Research Barcelona (26 p., 35 fontes)', date='10/12/2026'),
 dict(id='proto', title='Protótipos Clau V4.1–V4.7', date='08–10/12/2026'),
 dict(id='rf', title='Report First: o relatório padrão-ouro', date='10/12/2026'),
 dict(id='piloto-03', title='Piloto assistido 0.3 (RELATORIO-0.3.md)', date='13/12/2026'),
 dict(id='en-01', title='Expert Network: arquitetura multiagente 0.1', date='13/12/2026'),
 dict(id='en-02', title='Parecer da Expert Network 0.1 e prompt 0.2', date='13/12/2026'),
 dict(id='branding', title='Bento board de marca (Claude Design)', date='10/12/2026'),
 dict(id='anuncios', title='Pesquisa: anúncios de traspaso de outras plataformas', date='10/12/2026'),
]

vocab = dict(
 reality=[dict(id='construido', label='Em uso interno', hint='Existe e é usado hoje pela equipe.'),
          dict(id='prototipo', label='Protótipo / código', hint='Construído e testável, sem clientes.'),
          dict(id='desenhado', label='Desenhado', hint='Especificado em documento; não construído.'),
          dict(id='possibilidade', label='Possibilidade futura', hint='Ideia ainda sem desenho.')],
 maturity=[dict(id='hipotese', label='Hipótese'), dict(id='documental', label='Evidência documental'),
           dict(id='experimento', label='Em experimento'), dict(id='validada', label='Validada com clientes')],
 horizon=[dict(id='agora', label='Agora'), dict(id='proximo', label='Próximo'), dict(id='futuro', label='Futuro'), dict(id='investigacao', label='Em investigação')],
 type=[dict(id='pillar', label='Pilar'), dict(id='foundation', label='Fundação'), dict(id='area', label='Área'), dict(id='component', label='Componente'),
       dict(id='agent', label='Agente'), dict(id='knowledge', label='Base / dados'), dict(id='playbook', label='Método / playbook'),
       dict(id='tool', label='Ferramenta'), dict(id='human', label='Revisão humana')],
 linkKind=[dict(id='alimenta', label='Alimenta', hint='Leva pessoas ou informação'), dict(id='converte', label='Converte', hint='Grátis → pago, uso → projeto'),
           dict(id='encaminha', label='Encaminha', hint='Passa o cliente a um humano'), dict(id='executa', label='Executa com', hint='Entrega feita por parceiro'),
           dict(id='gera', label='Gera conhecimento', hint='Volta para a base'), dict(id='depende', label='Depende de', hint='Precisa para funcionar'),
           dict(id='suporta', label='Suporta', hint='Intelligence alimenta a área')],
 evidenceClass=[dict(id='A', label='A · dado verificado'), dict(id='B', label='B · fonte oficial/documental'), dict(id='C', label='C · terceiros/mercado'), dict(id='H', label='H · hipótese interna')],
 expStatus=[dict(id='proposto', label='Proposto'), dict(id='pendente', label='Pendente'), dict(id='pesquisa pendente', label='Pesquisa pendente'),
            dict(id='em-curso', label='Em curso'), dict(id='concluido', label='Concluído')],
)

meta = dict(schema='clau.ecosystem/1', version='1.0.0', rev=1, date='2026-12-13', title='Clau — The Ecosystem',
            thesis='Reduzir o risco de quem abre um negócio em Barcelona, antes de assinar e depois de abrir. Hipótese: nenhuma oferta validada com compra real até 13/12/2026.',
            focusNow='Recomendação (hipótese, para os founders decidirem): Validate de ponta a ponta (análise grátis N1 → relatório concierge → Validate com revisão humana) + piloto editorial de entrevistas. O resto alimenta ou espera sinais.',
            team='Elô = experiência do usuário, dados e AI. Fran = hospitality e F&B. Responsáveis por área ficam «A definir» até os founders decidirem.',
            counters=dict(validated=0, partners=0, rulesReviewed=0, customers=0),
            preserved=['Opportunity Map v1.0 (artifact e pasta opportunity-map/) intacto', 'Protótipos V4.x intactos', 'Pipeline 0.3 intacto'])

model = dict(meta=meta, vocab=vocab, nodes=nodes, links=[{('from' if k == 'from_' else k): v for k, v in l.items()} for l in links],
             journey=journey, streams=streams, roles=roles, experiments=experiments, sources=sources, legacy=legacy, log=[])

# ---------------------------------------------------------------- checagens
ids = [x['id'] for x in nodes]
assert len(ids) == len(set(ids)), 'id duplicado'
S = set(ids)
for x in nodes:
    assert x['parent'] is None or x['parent'] in S, x['id']
    for d in x['dependencies']: assert d in S, (x['id'], d)
    assert x['reality'] in {v['id'] for v in vocab['reality']}, x['id']
    assert x['horizon'] in {v['id'] for v in vocab['horizon']}, x['id']
for l in model['links']:
    assert l['from'] in S and l['to'] in S, l
for p in journey['paths']:
    for s, arr in p['steps'].items():
        for a in arr: assert a in S, (p['id'], a)
for s in streams: assert s['node'] in S, s
for e in experiments:
    for a in e['nodes']: assert a in S, (e['id'], a)
lo = {o['id'] for o in legacy['opportunities']}
if lo:
    for x in nodes:
        for o in x['legacy']: assert o in lo, (x['id'], o)
os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
json.dump(model, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'ok: {len(nodes)} nós, {len(model["links"])} ligações, {len(experiments)} experimentos, {len(streams)} fluxos de receita')
