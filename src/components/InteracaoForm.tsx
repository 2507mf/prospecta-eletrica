import { useState } from 'react'
import type { Estado, Interacao } from '../types'
import { hoje, nomeConta, registrarInteracao, somaDias, type Atualizar } from '../store'
import { uid } from '../data/seed'
import { Campo } from './ui'

const CANAIS: Interacao['canal'][] = ['E-mail', 'Ligação', 'WhatsApp', 'LinkedIn', 'Reunião técnica', 'Visita', 'Portal/Cadastro', 'Proposta enviada']

export function InteracaoForm({ estado, atualizar, contaId, onFeito }: { estado: Estado; atualizar: Atualizar; contaId?: string; onFeito?: () => void }) {
  const [conta, setConta] = useState(contaId ?? '')
  const [data, setData] = useState(hoje())
  const [canal, setCanal] = useState<Interacao['canal']>('Ligação')
  const [contato, setContato] = useState('')
  const [resumo, setResumo] = useState('')
  const [conversou, setConversou] = useState(false)
  const [pedido, setPedido] = useState(false)
  const [proxTitulo, setProxTitulo] = useState('')
  const [proxData, setProxData] = useState(somaDias(hoje(), 3))

  const contaSel = estado.contas.find((c) => c.id === conta)

  const salvar = () => {
    if (!conta || !resumo.trim()) return
    const i: Interacao = { id: uid(), contaId: conta, data, canal, contato, resumo: resumo.trim(), conversou, pedidoOrcamento: pedido }
    atualizar((e) => registrarInteracao(e, i, proxTitulo.trim() ? { titulo: proxTitulo.trim(), data: proxData } : undefined))
    setResumo('')
    setContato('')
    setConversou(false)
    setPedido(false)
    setProxTitulo('')
    onFeito?.()
  }

  return (
    <div className="form-grade">
      {!contaId && (
        <Campo label="Conta" largo>
          <select value={conta} onChange={(e) => setConta(e.target.value)}>
            <option value="">Selecione…</option>
            {[...estado.contas].sort((a, b) => a.empresa.localeCompare(b.empresa)).map((c) => (
              <option key={c.id} value={c.id}>{nomeConta(c)}</option>
            ))}
          </select>
        </Campo>
      )}
      <Campo label="Data">
        <input type="date" value={data} onChange={(e) => setData(e.target.value)} />
      </Campo>
      <Campo label="Canal">
        <select value={canal} onChange={(e) => setCanal(e.target.value as Interacao['canal'])}>
          {CANAIS.map((c) => <option key={c}>{c}</option>)}
        </select>
      </Campo>
      <Campo label="Com quem falou">
        <input list="lista-contatos" value={contato} onChange={(e) => setContato(e.target.value)} placeholder="Nome / cargo" />
        <datalist id="lista-contatos">
          {contaSel?.contatos.map((c) => <option key={c.id} value={`${c.nome} (${c.cargo})`} />)}
        </datalist>
      </Campo>
      <Campo label="Resumo da interação" largo>
        <textarea rows={3} value={resumo} onChange={(e) => setResumo(e.target.value)} placeholder="O que foi dito, projeto mencionado, quem decide, prazos…" />
      </Campo>
      <label className="check"><input type="checkbox" checked={conversou} onChange={(e) => setConversou(e.target.checked)} /> Conversou com um responsável</label>
      <label className="check"><input type="checkbox" checked={pedido} onChange={(e) => setPedido(e.target.checked)} /> Recebeu solicitação de orçamento</label>
      <Campo label="Próxima ação (opcional)">
        <input value={proxTitulo} onChange={(e) => setProxTitulo(e.target.value)} placeholder="Ex.: Enviar apresentação técnica" />
      </Campo>
      <Campo label="Data da próxima ação">
        <input type="date" value={proxData} onChange={(e) => setProxData(e.target.value)} />
      </Campo>
      <div className="largo acoes-form">
        <button className="btn primario" disabled={!conta || !resumo.trim()} onClick={salvar}>Registrar interação</button>
      </div>
    </div>
  )
}
