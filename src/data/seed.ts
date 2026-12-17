import type { Conta, Estado, Perfil, Portal, Segmento } from '../types'

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
export const hojeISO = () => new Date().toISOString().slice(0, 10)

type SeedConta = [empresa: string, segmento: Segmento, unidade: string, municipio: string, necessidades: string[], potencial: Conta['potencial'], portal?: string]

const NEC_MIN = ['Transformador de força', 'Subestação abrigada', 'Subestação blindada', 'Regulador de tensão', 'Montagem e instalação', 'Testes e comissionamento']
const NEC_ALIM = ['Transformador de distribuição', 'Subestação abrigada', 'Regulador de tensão', 'Montagem e instalação', 'Manutenção/retrofit']
const NEC_DC = ['Transformador a seco', 'Subestação blindada', 'Painéis/cubículos MT', 'Testes e comissionamento', 'Turnkey completo']
const NEC_PUB = ['Subestação abrigada', 'Transformador de distribuição', 'Regulador de tensão', 'Manutenção/retrofit']
const NEC_EPC = ['Montagem e instalação', 'Testes e comissionamento', 'Transformador de força', 'Subestação blindada']

// Lista inicial de contas-alvo no Pará. As unidades e municípios são pontos de partida
// e devem ser confirmados na pesquisa (campo "verificado").
const LISTA: SeedConta[] = [
  // Mineração e metalurgia
  ['Alcoa', 'Mineração e metalurgia', 'Mina de bauxita de Juruti', 'Juruti', NEC_MIN, 'Alto'],
  ['MRN – Mineração Rio do Norte', 'Mineração e metalurgia', 'Porto Trombetas', 'Oriximiná', NEC_MIN, 'Alto'],
  ['Vale', 'Mineração e metalurgia', 'Complexo S11D', 'Canaã dos Carajás', NEC_MIN, 'Alto'],
  ['Vale', 'Mineração e metalurgia', 'Mina de Carajás (Serra Norte)', 'Parauapebas', NEC_MIN, 'Alto'],
  ['Vale', 'Mineração e metalurgia', 'Salobo (cobre)', 'Marabá', NEC_MIN, 'Alto'],
  ['Hydro', 'Mineração e metalurgia', 'Alunorte – refinaria de alumina', 'Barcarena', NEC_MIN, 'Alto'],
  ['Hydro', 'Mineração e metalurgia', 'Albras – alumínio primário', 'Barcarena', NEC_MIN, 'Alto'],
  ['Hydro', 'Mineração e metalurgia', 'Mineração Paragominas', 'Paragominas', NEC_MIN, 'Alto'],
  ['Imerys', 'Mineração e metalurgia', 'Caulim', 'Barcarena', NEC_MIN, 'Médio'],
  ['Sinobras', 'Papel, celulose e siderurgia', 'Usina siderúrgica', 'Marabá', NEC_MIN, 'Médio'],
  // Óleo e gás
  ['Petrobras', 'Óleo, gás e combustíveis', 'Instalações no Pará (identificar)', 'Belém', ['Montagem e instalação', 'Manutenção/retrofit', 'Subestação abrigada', 'Testes e comissionamento'], 'Alto'],
  // Alimentos e frigoríficos
  ['JBS', 'Frigoríficos e alimentos', 'Frigoríficos no Pará (identificar unidades)', 'A confirmar', NEC_ALIM, 'Alto'],
  ['Minerva Foods', 'Frigoríficos e alimentos', 'Unidades no Pará (identificar)', 'A confirmar', NEC_ALIM, 'Médio'],
  ['Marfrig', 'Frigoríficos e alimentos', 'Unidades no Norte (identificar)', 'A confirmar', NEC_ALIM, 'Médio'],
  ['Mercúrio Alimentos', 'Frigoríficos e alimentos', 'Frigorífico', 'Xinguara', NEC_ALIM, 'Médio'],
  ['Agropalma', 'Frigoríficos e alimentos', 'Óleo de palma – indústria', 'Tailândia', NEC_ALIM, 'Médio'],
  // Agronegócio
  ['Cargill', 'Agronegócio', 'Terminal graneleiro', 'Santarém', NEC_ALIM, 'Alto'],
  ['Bunge', 'Agronegócio', 'Terminais/logística no Pará (identificar)', 'A confirmar', NEC_ALIM, 'Médio'],
  ['Hidrovias do Brasil', 'Agronegócio', 'Terminais hidroviários', 'Itaituba / Barcarena', NEC_ALIM, 'Médio'],
  ['Louis Dreyfus Company', 'Agronegócio', 'Operações no Norte (identificar)', 'A confirmar', NEC_ALIM, 'Médio'],
  ['Produtores e cooperativas de grãos', 'Agronegócio', 'Polo de grãos – armazéns e silos', 'Paragominas / Dom Eliseu', NEC_ALIM, 'Médio'],
  // Data centers
  ['PRODEPA', 'Data centers', 'Data center do Governo do Pará', 'Belém', NEC_DC, 'Médio'],
  ['Scala Data Centers', 'Data centers', 'Nacional – avaliar projetos no Norte', 'A confirmar', NEC_DC, 'Médio'],
  ['Ascenty', 'Data centers', 'Nacional – avaliar projetos no Norte', 'A confirmar', NEC_DC, 'Médio'],
  ['ODATA', 'Data centers', 'Nacional – avaliar projetos no Norte', 'A confirmar', NEC_DC, 'Baixo'],
  ['Equinix', 'Data centers', 'Nacional – avaliar projetos no Norte', 'A confirmar', NEC_DC, 'Baixo'],
  // Energia, públicas, EPC
  ['Equatorial Pará', 'Energia e concessionárias', 'Distribuidora de energia', 'Belém', ['Regulador de tensão', 'Transformador de distribuição', 'Subestação compacta', 'Montagem e instalação'], 'Alto'],
  ['Norte Energia', 'Energia e concessionárias', 'UHE Belo Monte', 'Altamira / Vitória do Xingu', ['Manutenção/retrofit', 'Testes e comissionamento', 'Transformador de força'], 'Médio'],
  ['Eletrobras Eletronorte', 'Energia e concessionárias', 'UHE Tucuruí', 'Tucuruí', ['Manutenção/retrofit', 'Testes e comissionamento', 'Transformador de força'], 'Médio'],
  ['COSANPA', 'Obras públicas e saneamento', 'Estações de água e esgoto', 'Belém e interior', NEC_PUB, 'Médio'],
  ['Governo do Pará – obras públicas', 'Obras públicas e saneamento', 'Hospitais, escolas e prédios públicos', 'Pará', NEC_PUB, 'Médio'],
  ['EPCistas das expansões de mineração', 'Construtoras e EPCistas', 'Identificar contratadas de Vale, Hydro, Alcoa e MRN', 'Pará', NEC_EPC, 'Alto'],
]

export const CAMPOS_NOVOS = () => ({ cnpj: '', site: '', telefone: '', email: '', fontes: [] as Conta['fontes'], origem: '' })

export function contasIniciais(): Conta[] {
  const hoje = hojeISO()
  return LISTA.map(([empresa, segmento, unidade, municipio, necessidades, potencial]) => ({
    id: uid(),
    empresa,
    segmento,
    unidade,
    municipio,
    uf: 'PA',
    projeto: '',
    necessidades: [...necessidades],
    contratacao: 'A descobrir',
    epc: '',
    portal: '',
    portalStatus: 'Não iniciado',
    potencial,
    criterios: {
      projetoAnunciado: false,
      expansaoConfirmada: false,
      contatoTecnico: false,
      cadastrandoFornecedores: false,
      compatibilidade: true,
    },
    situacao: 'Prospect',
    contatos: [],
    ultimoContato: '',
    proximaAcao: 'Pesquisar projetos e decisores',
    prazo: '',
    notas: 'Conta da lista inicial: confirmar unidade, projetos em andamento e contatos.',
    criadoEm: hoje,
    verificado: false,
    ...CAMPOS_NOVOS(),
    origem: 'Lista inicial',
  }))
}

// Links de partida. Os endereços dos portais mudam com frequência: confirme e ajuste na tela "Portais".
export function portaisIniciais(): Portal[] {
  const p = (nome: string, url: string, categoria: Portal['categoria'], observacao: string): Portal => ({
    id: uid(), nome, url, categoria, observacao, status: 'Não iniciado',
  })
  return [
    p('Vale – Seja um fornecedor', 'https://www.vale.com', 'Fornecedores', 'Pré-cadastro; convite para o GSRP; transações via Coupa. Procure "Fornecedores" no site.'),
    p('Petrobras – Cadastro de fornecedores', 'https://canalfornecedor.petrobras.com.br', 'Fornecedores', 'Cadastro permanente; famílias de instalação e manutenção elétrica industrial.'),
    p('Petronect', 'https://www.petronect.com.br', 'Fornecedores', 'Oportunidades e cotações da Petrobras.'),
    p('Alcoa – Fornecedores', 'https://www.alcoa.com/brasil/pt', 'Fornecedores', 'Requisitos comerciais, técnicos e de SSMA.'),
    p('MRN – Mineração Rio do Norte', 'https://www.mrn.com.br', 'Fornecedores', 'Buscar área de suprimentos/fornecedores e contatos de engenharia.'),
    p('Hydro Brasil', 'https://www.hydro.com/pt-BR', 'Fornecedores', 'Buscar área de fornecedores (Alunorte, Albras, Paragominas).'),
    p('PNCP – Portal Nacional de Contratações Públicas', 'https://pncp.gov.br/app/editais', 'Licitações', 'Monitorar diariamente com as palavras-chave.'),
    p('Compras.gov.br', 'https://www.gov.br/compras', 'Licitações', 'Licitações federais.'),
    p('Compras Pará (estadual)', 'https://www.compraspara.pa.gov.br', 'Licitações', 'Portal de compras do Estado do Pará.'),
    p('Itaipu – Licitações', 'https://www.itaipu.gov.br', 'Licitações', 'Processos de reparo de transformadores com material e mão de obra.'),
    p('ANEEL', 'https://www.gov.br/aneel', 'Projetos/Investimentos', 'Leilões e projetos de transmissão/geração.'),
    p('SEMAS-PA – Licenciamento ambiental', 'https://www.semas.pa.gov.br', 'Projetos/Investimentos', 'Novos empreendimentos em licenciamento no Pará.'),
  ]
}

export const perfilInicial: Perfil = {
  nome: '',
  cargo: '',
  empresa: '',
  telefone: '',
  email: '',
  regiao: 'Estado do Pará',
  pitch:
    'Fornecemos soluções completas em média e alta tensão, abrangendo equipamentos, montagem eletromecânica, instalação, testes e comissionamento de transformadores, subestações abrigadas ou blindadas e sistemas de regulação de tensão. Trabalhamos com equipamentos ROMAGNOLE.',
}

export function estadoInicial(): Estado {
  return {
    versao: 1,
    contas: contasIniciais(),
    interacoes: [],
    tarefas: [],
    portais: portaisIniciais(),
    perfil: { ...perfilInicial },
    metas: { empresasPesquisadas: 60, contatos: 40, conversas: 15, oportunidades: 8, reunioes: 4, orcamentos: 4 },
    rotina: {},
    kit: {},
  }
}
