import type { Segmento, Situacao } from '../types'

export const SEGMENTOS: { nome: Segmento; prioridade: string; necessidades: string }[] = [
  { nome: 'Mineração e metalurgia', prioridade: 'Alta', necessidades: 'Novas plantas, correias, britadores, beneficiamento, bombeamento e expansão de carga' },
  { nome: 'Data centers', prioridade: 'Alta', necessidades: 'Alta disponibilidade, redundância, qualidade de energia e expansão rápida' },
  { nome: 'Óleo, gás e combustíveis', prioridade: 'Alta', necessidades: 'Instalações industriais, terminais, refinarias, bases e manutenção elétrica' },
  { nome: 'Frigoríficos e alimentos', prioridade: 'Alta', necessidades: 'Câmaras frias, linhas de produção, utilidades e expansão industrial' },
  { nome: 'Agronegócio', prioridade: 'Média-alta', necessidades: 'Armazéns, silos, irrigação, esmagamento de grãos, usinas e frigoríficos' },
  { nome: 'Papel, celulose e siderurgia', prioridade: 'Média-alta', necessidades: 'Grandes cargas, expansão, modernização e aumento de confiabilidade' },
  { nome: 'Obras públicas e saneamento', prioridade: 'Média', necessidades: 'Hospitais, aeroportos, data centers públicos, estações de água e esgoto' },
  { nome: 'Construtoras e EPCistas', prioridade: 'Média', necessidades: 'Subcontratação de montagem, fornecimento e comissionamento' },
  { nome: 'Energia e concessionárias', prioridade: 'Média', necessidades: 'Subestações de distribuição, reguladores de tensão, ampliações de rede' },
]

export const SITUACOES: Situacao[] = ['Prospect', 'Qualificado', 'Reunião técnica', 'Proposta', 'Negociação', 'Ganho', 'Perdido']

export const NECESSIDADES = [
  'Transformador de força',
  'Transformador de distribuição',
  'Transformador a seco',
  'Subestação abrigada',
  'Subestação compacta',
  'Subestação blindada',
  'Regulador de tensão',
  'Painéis/cubículos MT',
  'Proteção e medição',
  'Montagem e instalação',
  'Testes e comissionamento',
  'Manutenção/retrofit',
  'Projeto/estudos elétricos',
  'Turnkey completo',
]

export const CRITERIOS = [
  { chave: 'projetoAnunciado', pontos: 5, label: 'Projeto ou licitação já anunciado' },
  { chave: 'expansaoConfirmada', pontos: 4, label: 'Expansão confirmada' },
  { chave: 'contatoTecnico', pontos: 3, label: 'Contato técnico identificado' },
  { chave: 'cadastrandoFornecedores', pontos: 2, label: 'Empresa cadastrando fornecedores' },
  { chave: 'compatibilidade', pontos: 1, label: 'Compatibilidade com o mercado' },
] as const

export const SINAIS = [
  'Construção ou ampliação de unidade',
  'Aumento de capacidade produtiva',
  'Nova conexão ou aumento de demanda elétrica',
  'Equipamentos elétricos antigos',
  'Problemas de queda ou oscilação de tensão',
  'Necessidade de redundância',
  'Paralisações causadas por falhas elétricas',
  'Licenciamento ambiental de novo projeto',
  'Edital ou contratação de EPC',
  'Nova planta, mina, frigorífico, armazém ou data center',
]

export const CARGOS = [
  'Gerente de Engenharia',
  'Gerente de Projetos CAPEX',
  'Coordenador de Manutenção Elétrica',
  'Engenheiro Eletricista',
  'Gerente de Utilidades',
  'Coordenador de Suprimentos',
  'Comprador de materiais elétricos',
  'Gerente de Implantação',
  'Gerente de Expansão Industrial',
  'Gerente de Infraestrutura Data Center',
]

export const PALAVRAS_CHAVE = [
  'transformador de potência',
  'transformador a seco',
  'subestação abrigada',
  'subestação blindada',
  'cubículo de média tensão',
  'regulador de tensão',
  'adequação de subestação',
  'ampliação de carga',
  'retrofit elétrico',
  'instalação elétrica industrial',
  'comissionamento elétrico',
  'infraestrutura elétrica data center',
  'EPC subestação',
  'manutenção de transformador',
]

export const BUSCAS_EMPRESA = [
  'expansão',
  'investimento nova planta',
  'subestação',
  'transformador',
  'manutenção elétrica',
  'aumento de carga',
  'licitação',
  'fornecedor',
  'licenciamento ambiental',
  'EPC contratada',
]

export const BUSCAS_MERCADO = [
  'mineradora expansão "Pará"',
  'nova fábrica OR nova planta industrial "Pará"',
  'frigorífico investimento "Pará"',
  'investimento Barcarena indústria',
  'Carajás projeto mineração expansão',
  'licenciamento ambiental SEMAS "Pará" empreendimento',
  'data center Belém OR "Pará"',
  'terminal portuário expansão "Pará"',
  'subestação energia obra "Pará"',
  'Equatorial Pará subestação investimento',
  'Vale OR Hydro OR Alcoa OR MRN investimento "Pará"',
]

export const PERGUNTAS = [
  'Há previsão de aumento de carga nos próximos 12 meses?',
  'Existe algum transformador próximo do limite de capacidade?',
  'A unidade possui equipamentos antigos ou com falhas recorrentes?',
  'Existem projetos de expansão ou novas linhas de produção?',
  'Há problemas de oscilação ou queda de tensão?',
  'A empresa prevê modernização da subestação?',
  'Existe parada programada para manutenção?',
  'A contratação será direta ou por uma EPCista?',
  'Quem define a especificação técnica?',
  'Quando o orçamento do projeto será liberado?',
]

export const CADENCIA = [
  { dia: 1, titulo: 'Mensagem no LinkedIn ou e-mail inicial' },
  { dia: 3, titulo: 'Ligação para identificar o responsável' },
  { dia: 7, titulo: 'Enviar apresentação técnica direcionada' },
  { dia: 14, titulo: 'Acompanhamento com pergunta sobre projetos' },
  { dia: 30, titulo: 'Compartilhar caso técnico ou solução' },
  { dia: 90, titulo: 'Acompanhamento de projetos futuros (60–90 dias)' },
]

export const ROTINA: { dia: string; itens: string[] }[] = [
  {
    dia: 'Segunda-feira',
    itens: [
      'Pesquisar novos projetos, expansões e licitações',
      'Selecionar 15 empresas',
      'Classificar as 5 oportunidades mais promissoras',
      'Atualizar cadastros em portais de fornecedores',
    ],
  },
  {
    dia: 'Terça-feira',
    itens: [
      'Realizar 10 contatos',
      'Procurar engenharia, manutenção, projetos e suprimentos',
      'Enviar apresentação só após identificar necessidade',
      'Registrar cada interação no sistema',
    ],
  },
  {
    dia: 'Quarta-feira',
    itens: [
      'Realizar 10 contatos',
      'Procurar engenharia, manutenção, projetos e suprimentos',
      'Enviar apresentação só após identificar necessidade',
      'Registrar cada interação no sistema',
    ],
  },
  {
    dia: 'Quinta-feira',
    itens: [
      'Acompanhar os contatos anteriores',
      'Marcar reuniões técnicas',
      'Identificar EPCistas e contratadas dos clientes finais',
      'Solicitar inclusão em listas de fornecedores e cotações',
    ],
  },
  {
    dia: 'Sexta-feira',
    itens: [
      'Revisar resultados da semana',
      'Preparar propostas e visitas',
      'Descartar contatos sem aderência',
      'Definir prioridades da semana seguinte',
    ],
  },
]

export const ROTINA_DIARIA = [
  { tempo: '30 min', tarefa: 'Procurar notícias, projetos e licitações' },
  { tempo: '30 min', tarefa: 'Identificar empresas e decisores' },
  { tempo: '60 min', tarefa: 'Ligações, e-mails e mensagens' },
  { tempo: '30 min', tarefa: 'Acompanhar contatos anteriores' },
  { tempo: '30 min', tarefa: 'Atualizar o sistema' },
]

export const KIT = [
  'Apresentação de 5 a 8 páginas',
  'Portfólio de produtos e serviços (linha Romagnole)',
  'Capacidades, tensões e potências atendidas',
  'Regiões de atendimento',
  'Fotos de instalações executadas',
  'Atestados de capacidade técnica',
  'ARTs e responsáveis técnicos',
  'Certidões fiscais e trabalhistas',
  'Relação de clientes e referências autorizadas',
  'Procedimentos de segurança (SSMA)',
  'Certificados e normas aplicáveis',
  'Prazos médios de fornecimento e mobilização',
  'Política de garantia e assistência técnica',
]

export const PROCESSO = [
  'Empresa-alvo',
  'Sinal de investimento',
  'Unidade envolvida',
  'Responsável técnico',
  'Diagnóstico',
  'Cadastro',
  'Visita',
  'Especificação',
  'Orçamento',
  'Acompanhamento',
]
