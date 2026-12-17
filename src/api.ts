import type { Conta, Contato, Segmento } from './types'
import { uid, CAMPOS_NOVOS } from './data/seed'
import { hoje } from './store'
import { SEGMENTOS, NECESSIDADES } from './data/catalogo'

const CHAVE_SENHA = 'prospecta-eletrica:senha'
export const lerSenha = () => localStorage.getItem(CHAVE_SENHA) ?? ''
export const salvarSenha = (s: string) => localStorage.setItem(CHAVE_SENHA, s)

export async function chamar<T>(caminho: string, opcoes: RequestInit = {}): Promise<T> {
  const r = await fetch(caminho, {
    ...opcoes,
    headers: { 'content-type': 'application/json', 'x-app-senha': lerSenha(), ...(opcoes.headers ?? {}) },
  })
  let corpo: unknown = null
  try {
    corpo = await r.json()
  } catch {
    /* resposta sem JSON */
  }
  if (!r.ok) {
    const erro = (corpo as { erro?: string } | null)?.erro
    throw new Error(erro || `Erro ${r.status} ao chamar ${caminho}`)
  }
  return corpo as T
}

// ---------- Tipos das respostas ----------

export interface StatusIntegracoes { ia: boolean; hunter: boolean; senha: boolean }

export interface LeadIA {
  empresa: string
  unidade: string
  municipio: string
  uf: string
  segmento: string
  cnpj: string
  site: string
  telefone: string
  email: string
  sinal: string
  dataSinal: string
  necessidades: string[]
  portalFornecedor: string
  contratacao: 'Direta' | 'Via EPCista' | 'A descobrir'
  contatos: { nome: string; cargo: string; fonte: string }[]
  cargosAlvo: string[]
  fontes: { titulo: string; url: string }[]
  projetoAnunciado: boolean
  expansaoConfirmada: boolean
  cadastrandoFornecedores: boolean
  potencial: 'Alto' | 'Médio' | 'Baixo'
  justificativa: string
}
export interface RespostaLeadsIA { leads: LeadIA[]; resumo: string; uso: { entrada: number; saida: number; buscas: number } }

export interface Licitacao {
  titulo: string; objeto: string; orgao: string; cnpj: string; unidade: string; municipio: string; uf: string
  modalidade: string; publicacao: string; encerramento: string; valor: number | null; situacao: string; url: string
}
export interface Noticia { titulo: string; url: string; fonte: string; data: string }
export interface DadosCNPJ {
  cnpj: string; razaoSocial: string; nomeFantasia: string; situacao: string; atividade: string; porte: string
  capitalSocial: number | null; telefones: string[]; email: string; endereco: string; municipio: string; uf: string
  cep: string; abertura: string; socios: { nome: string; qualificacao: string }[]
}
export interface Decisor {
  nome: string; cargo: string; departamento: string; email: string; telefone: string; linkedin: string; confianca: number; relevante: boolean
}

// ---------- Conversões para contas do CRM ----------

const normalizar = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
/** Mesma empresa e mesma unidade (uma contendo a outra, ex.: "Alunorte" e "Alunorte – refinaria de alumina"). */
export function jaExiste(contas: Conta[], empresa: string, unidade: string): boolean {
  const e = normalizar(empresa)
  const u = normalizar(unidade)
  return contas.some((c) => {
    const ce = normalizar(c.empresa)
    if (!(ce === e || (ce.length > 3 && e.length > 3 && (ce.startsWith(e + ' ') || e.startsWith(ce + ' '))))) return false
    const cu = normalizar(c.unidade)
    if (!u || !cu) return u === cu
    return cu === u || cu.includes(u) || u.includes(cu)
  })
}

const segmentoValido = (s: string): Segmento => (SEGMENTOS.some((x) => x.nome === s) ? (s as Segmento) : 'Construtoras e EPCistas')

export function areaDoCargo(cargo: string): Contato['area'] {
  if (/suprim|compra|procure|purchas|supply/i.test(cargo)) return 'Suprimentos/Compras'
  if (/manuten|mainten/i.test(cargo)) return 'Manutenção elétrica'
  if (/utilidad|utilit|opera/i.test(cargo)) return 'Operações/Utilidades'
  if (/diretor|director|ceo|presidente|s[oó]cio|administrador/i.test(cargo)) return 'Diretoria'
  return 'Engenharia/Projetos'
}

export function leadParaConta(l: LeadIA): Conta {
  const contatos: Contato[] = l.contatos.map((c) => ({
    id: uid(), nome: c.nome, cargo: c.cargo, area: areaDoCargo(c.cargo), telefone: '', email: '', linkedin: '',
  }))
  const notas = [
    l.justificativa,
    l.cargosAlvo.length ? `Cargos a procurar: ${l.cargosAlvo.join(', ')}.` : '',
    l.contatos.length ? 'Pessoas citadas em fontes públicas: ' + l.contatos.map((c) => `${c.nome} (${c.cargo}) – ${c.fonte}`).join('; ') : '',
  ].filter(Boolean).join('\n')
  return {
    ...CAMPOS_NOVOS(),
    id: uid(),
    empresa: l.empresa,
    segmento: segmentoValido(l.segmento),
    unidade: l.unidade,
    municipio: l.municipio,
    uf: (l.uf || 'PA').slice(0, 2).toUpperCase(),
    projeto: [l.sinal, l.dataSinal && `(${l.dataSinal})`].filter(Boolean).join(' '),
    necessidades: l.necessidades.filter((n) => NECESSIDADES.includes(n)),
    contratacao: l.contratacao,
    epc: '',
    portal: l.portalFornecedor,
    portalStatus: 'Não iniciado',
    potencial: l.potencial,
    criterios: {
      projetoAnunciado: l.projetoAnunciado,
      expansaoConfirmada: l.expansaoConfirmada,
      contatoTecnico: false,
      cadastrandoFornecedores: l.cadastrandoFornecedores,
      compatibilidade: true,
    },
    situacao: 'Prospect',
    contatos,
    ultimoContato: '',
    proximaAcao: 'Confirmar sinal e identificar responsável técnico',
    prazo: '',
    notas,
    criadoEm: hoje(),
    verificado: false,
    cnpj: l.cnpj,
    site: l.site,
    telefone: l.telefone,
    email: l.email,
    fontes: l.fontes,
    origem: 'Busca com IA',
  }
}

export function licitacaoParaConta(l: Licitacao): Conta {
  return {
    ...CAMPOS_NOVOS(),
    id: uid(),
    empresa: l.orgao,
    segmento: 'Obras públicas e saneamento',
    unidade: l.unidade || l.titulo,
    municipio: l.municipio,
    uf: l.uf || 'PA',
    projeto: `${l.titulo}: ${l.objeto}`.slice(0, 500),
    necessidades: [],
    contratacao: 'Direta',
    epc: '',
    portal: l.url,
    portalStatus: 'Não iniciado',
    potencial: 'Alto',
    criterios: { projetoAnunciado: true, expansaoConfirmada: false, contatoTecnico: false, cadastrandoFornecedores: false, compatibilidade: true },
    situacao: 'Qualificado',
    contatos: [],
    ultimoContato: '',
    proximaAcao: 'Ler edital e preparar documentação/proposta',
    prazo: l.encerramento,
    notas: `Licitação (${l.modalidade}). Publicada em ${l.publicacao}; encerra em ${l.encerramento || '—'}.${l.valor ? ` Valor estimado: R$ ${l.valor.toLocaleString('pt-BR')}.` : ''}`,
    criadoEm: hoje(),
    verificado: true,
    cnpj: l.cnpj,
    fontes: l.url ? [{ titulo: 'Edital no PNCP', url: l.url }] : [],
    origem: 'Licitação PNCP',
  }
}

export function noticiaParaConta(n: Noticia, empresa: string, segmento: Segmento): Conta {
  return {
    ...CAMPOS_NOVOS(),
    id: uid(),
    empresa,
    segmento,
    unidade: '',
    municipio: '',
    uf: 'PA',
    projeto: n.titulo,
    necessidades: [],
    contratacao: 'A descobrir',
    epc: '',
    portal: '',
    portalStatus: 'Não iniciado',
    potencial: 'Médio',
    criterios: { projetoAnunciado: false, expansaoConfirmada: false, contatoTecnico: false, cadastrandoFornecedores: false, compatibilidade: true },
    situacao: 'Prospect',
    contatos: [],
    ultimoContato: '',
    proximaAcao: 'Confirmar o investimento e localizar a unidade',
    prazo: '',
    notas: `Sinal encontrado em notícia (${n.fonte}, ${n.data}).`,
    criadoEm: hoje(),
    verificado: false,
    fontes: [{ titulo: n.titulo, url: n.url }],
    origem: 'Notícia',
  }
}

export function decisorParaContato(d: Decisor): Contato {
  return {
    id: uid(),
    nome: d.nome || d.email,
    cargo: d.cargo,
    area: areaDoCargo(`${d.cargo} ${d.departamento}`),
    telefone: d.telefone,
    email: d.email,
    linkedin: d.linkedin,
  }
}
