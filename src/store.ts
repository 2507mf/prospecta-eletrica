import { useCallback, useEffect, useState } from 'react'
import type { Conta, Estado, Classe, Interacao, Tarefa } from './types'
import { estadoInicial, uid, CAMPOS_NOVOS } from './data/seed'
import { CADENCIA, CRITERIOS } from './data/catalogo'

const CHAVE = 'prospecta-eletrica:v1'

function carregar(): Estado {
  try {
    const bruto = localStorage.getItem(CHAVE)
    if (bruto) {
      const e = JSON.parse(bruto) as Estado
      const base = estadoInicial()
      e.contas = (e.contas ?? []).map((c) => ({ ...CAMPOS_NOVOS(), ...c }))
      return { ...base, ...e, perfil: { ...base.perfil, ...e.perfil }, metas: { ...base.metas, ...e.metas } }
    }
  } catch {
    /* dados corrompidos: recomeça */
  }
  return estadoInicial()
}

export function useEstado() {
  const [estado, setEstado] = useState<Estado>(carregar)
  useEffect(() => {
    localStorage.setItem(CHAVE, JSON.stringify(estado))
  }, [estado])
  const atualizar = useCallback((fn: (e: Estado) => Estado) => setEstado(fn), [])
  return [estado, atualizar] as const
}

export type Atualizar = (fn: (e: Estado) => Estado) => void

// ---------- Regras de negócio ----------

export function pontuacao(c: Conta): number {
  return CRITERIOS.reduce((s, k) => s + (c.criterios[k.chave] ? k.pontos : 0), 0)
}

export function classe(c: Conta): Classe {
  const temProjeto = c.criterios.projetoAnunciado || c.criterios.expansaoConfirmada
  const temContato = c.criterios.contatoTecnico || c.contatos.some((x) => x.area !== 'Suprimentos/Compras')
  if (temProjeto && temContato && c.prazo) return 'A'
  if (temContato) return 'B'
  return 'C'
}

export const hoje = () => new Date().toISOString().slice(0, 10)

export function somaDias(iso: string, dias: number): string {
  const d = new Date(iso + 'T12:00:00')
  d.setDate(d.getDate() + dias)
  return d.toISOString().slice(0, 10)
}

export function fmtData(iso: string): string {
  if (!iso) return '—'
  const [a, m, d] = iso.split('-')
  return `${d}/${m}/${a}`
}

export function nomeConta(c: Conta | undefined): string {
  if (!c) return '(conta removida)'
  return c.unidade ? `${c.empresa} – ${c.unidade}` : c.empresa
}

/** Gera as tarefas da cadência de contatos a partir de uma data inicial (dia 1). */
export function gerarCadencia(contaId: string, inicio: string): Tarefa[] {
  return CADENCIA.map((p) => ({
    id: uid(),
    contaId,
    data: somaDias(inicio, p.dia - 1),
    titulo: `Dia ${p.dia}: ${p.titulo}`,
    feita: false,
    origem: 'Cadência' as const,
  }))
}

export function registrarInteracao(e: Estado, i: Interacao, proxima?: { titulo: string; data: string }): Estado {
  const contas = e.contas.map((c) => {
    if (c.id !== i.contaId) return c
    const ultimo = !c.ultimoContato || i.data > c.ultimoContato ? i.data : c.ultimoContato
    return {
      ...c,
      ultimoContato: ultimo,
      ...(proxima ? { proximaAcao: proxima.titulo, prazo: proxima.data } : {}),
    }
  })
  const tarefas = proxima
    ? [...e.tarefas, { id: uid(), contaId: i.contaId, data: proxima.data, titulo: proxima.titulo, feita: false, origem: 'Manual' as const }]
    : e.tarefas
  return { ...e, contas, interacoes: [i, ...e.interacoes], tarefas }
}

/** Mantém o campo "próxima ação" da conta em sincronia com a tarefa pendente mais próxima. */
export function sincronizarProxima(e: Estado, contaId: string): Estado {
  const pend = e.tarefas.filter((t) => t.contaId === contaId && !t.feita).sort((a, b) => a.data.localeCompare(b.data))[0]
  return {
    ...e,
    contas: e.contas.map((c) => (c.id === contaId ? { ...c, proximaAcao: pend ? pend.titulo : c.proximaAcao, prazo: pend ? pend.data : c.prazo } : c)),
  }
}

// ---------- Exportação ----------

function baixar(nome: string, conteudo: string, tipo: string) {
  const blob = new Blob([conteudo], { type: tipo })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nome
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function exportarJSON(e: Estado) {
  baixar(`prospeccao-backup-${hoje()}.json`, JSON.stringify(e, null, 2), 'application/json')
}

const csvCampo = (v: unknown) => {
  const s = String(v ?? '')
  return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function exportarCSV(e: Estado) {
  const cab = [
    'Empresa', 'Segmento', 'Unidade', 'Município', 'UF', 'Projeto identificado', 'Necessidade provável',
    'Contato técnico', 'Contato de compras', 'Contratação', 'EPCista', 'Portal de fornecedor', 'Situação do cadastro',
    'Potencial', 'Pontuação', 'Classe', 'Último contato', 'Próxima ação', 'Prazo', 'Situação', 'Verificado', 'Notas',
  ]
  const fmtContato = (c?: Conta['contatos'][number]) => (c ? [c.nome, c.cargo, c.telefone, c.email].filter(Boolean).join(' / ') : '')
  const linhas = e.contas.map((c) => {
    const tec = c.contatos.find((x) => x.area !== 'Suprimentos/Compras')
    const comp = c.contatos.find((x) => x.area === 'Suprimentos/Compras')
    return [
      c.empresa, c.segmento, c.unidade, c.municipio, c.uf, c.projeto, c.necessidades.join(', '),
      fmtContato(tec), fmtContato(comp), c.contratacao, c.epc, c.portal, c.portalStatus,
      c.potencial, pontuacao(c), classe(c), fmtData(c.ultimoContato), c.proximaAcao, fmtData(c.prazo), c.situacao,
      c.verificado ? 'Sim' : 'Não', c.notas,
    ].map(csvCampo).join(';')
  })
  // BOM para o Excel abrir acentos corretamente
  baixar(`prospeccao-contas-${hoje()}.csv`, '\uFEFF' + [cab.join(';'), ...linhas].join('\r\n'), 'text/csv;charset=utf-8')
}

export function preencher(texto: string, vars: Record<string, string>): string {
  return texto.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ? vars[k] : m))
}

export function semanaChave(d = new Date()): string {
  const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  const dia = x.getUTCDay() || 7
  x.setUTCDate(x.getUTCDate() + 4 - dia)
  const ano = new Date(Date.UTC(x.getUTCFullYear(), 0, 1))
  const sem = Math.ceil(((x.getTime() - ano.getTime()) / 86400000 + 1) / 7)
  return `${x.getUTCFullYear()}-S${String(sem).padStart(2, '0')}`
}
