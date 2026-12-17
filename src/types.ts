export type Segmento =
  | 'Mineração e metalurgia'
  | 'Data centers'
  | 'Óleo, gás e combustíveis'
  | 'Frigoríficos e alimentos'
  | 'Agronegócio'
  | 'Papel, celulose e siderurgia'
  | 'Obras públicas e saneamento'
  | 'Construtoras e EPCistas'
  | 'Energia e concessionárias'

export type Situacao =
  | 'Prospect'
  | 'Qualificado'
  | 'Reunião técnica'
  | 'Proposta'
  | 'Negociação'
  | 'Ganho'
  | 'Perdido'

export type Potencial = 'Alto' | 'Médio' | 'Baixo'
export type Classe = 'A' | 'B' | 'C'

export interface Criterios {
  projetoAnunciado: boolean // 5
  expansaoConfirmada: boolean // 4
  contatoTecnico: boolean // 3
  cadastrandoFornecedores: boolean // 2
  compatibilidade: boolean // 1
}

export interface Contato {
  id: string
  nome: string
  cargo: string
  area: 'Engenharia/Projetos' | 'Manutenção elétrica' | 'Operações/Utilidades' | 'Suprimentos/Compras' | 'Diretoria' | 'EPC/Terceiro'
  telefone: string
  email: string
  linkedin: string
}

export interface Conta {
  id: string
  empresa: string
  segmento: Segmento
  unidade: string
  municipio: string
  uf: string
  projeto: string
  necessidades: string[]
  contratacao: 'Direta' | 'Via EPCista' | 'A descobrir'
  epc: string
  portal: string
  portalStatus: 'Não iniciado' | 'Pré-cadastro enviado' | 'Em análise' | 'Cadastrado' | 'Não se aplica'
  potencial: Potencial
  criterios: Criterios
  situacao: Situacao
  contatos: Contato[]
  ultimoContato: string
  proximaAcao: string
  prazo: string
  notas: string
  criadoEm: string
  verificado: boolean
  cnpj: string
  site: string
  telefone: string
  email: string
  fontes: Fonte[]
  origem: string
}

export interface Fonte {
  titulo: string
  url: string
}

export interface Interacao {
  id: string
  contaId: string
  data: string
  canal: 'E-mail' | 'Ligação' | 'WhatsApp' | 'LinkedIn' | 'Reunião técnica' | 'Visita' | 'Portal/Cadastro' | 'Proposta enviada'
  contato: string
  resumo: string
  conversou: boolean
  pedidoOrcamento: boolean
}

export interface Tarefa {
  id: string
  contaId: string
  data: string
  titulo: string
  feita: boolean
  origem: 'Cadência' | 'Manual'
}

export interface Portal {
  id: string
  nome: string
  url: string
  categoria: 'Fornecedores' | 'Licitações' | 'Projetos/Investimentos'
  observacao: string
  status: string
}

export interface Perfil {
  nome: string
  cargo: string
  empresa: string
  telefone: string
  email: string
  regiao: string
  pitch: string
}

export interface Metas {
  empresasPesquisadas: number
  contatos: number
  conversas: number
  oportunidades: number
  reunioes: number
  orcamentos: number
}

export interface Estado {
  versao: number
  contas: Conta[]
  interacoes: Interacao[]
  tarefas: Tarefa[]
  portais: Portal[]
  perfil: Perfil
  metas: Metas
  rotina: Record<string, boolean> // chave: semanaISO|item
  kit: Record<string, boolean>
}
