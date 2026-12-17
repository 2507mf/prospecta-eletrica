import { useState } from 'react'
import type { Conta, Estado, Situacao } from '../types'
import { SITUACOES } from '../data/catalogo'
import { fmtData, nomeConta, pontuacao, type Atualizar } from '../store'
import { Qualif } from '../components/ui'

export function Funil({ estado, atualizar, abrirConta }: { estado: Estado; atualizar: Atualizar; abrirConta: (c: Conta) => void }) {
  const [arrastando, setArrastando] = useState<string | null>(null)
  const mover = (id: string, s: Situacao) => atualizar((e) => ({ ...e, contas: e.contas.map((c) => (c.id === id ? { ...c, situacao: s } : c)) }))

  return (
    <div className="pagina larga">
      <header className="pag-cab">
        <div>
          <h1>Funil de oportunidades</h1>
          <p className="muted">Arraste os cartões entre as colunas (ou use o seletor no cartão).</p>
        </div>
      </header>
      <div className="kanban">
        {SITUACOES.map((s) => {
          const cs = estado.contas.filter((c) => c.situacao === s).sort((a, b) => pontuacao(b) - pontuacao(a))
          return (
            <div key={s} className="coluna"
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => { if (arrastando) mover(arrastando, s); setArrastando(null) }}>
              <div className="coluna-cab"><b>{s}</b><span>{cs.length}</span></div>
              {cs.map((c) => (
                <div key={c.id} className="cartao" draggable onDragStart={() => setArrastando(c.id)} onClick={() => abrirConta(c)}>
                  <div className="cartao-topo"><Qualif conta={c} /><span className={'pot pot-' + c.potencial}>{c.potencial}</span></div>
                  <b>{nomeConta(c)}</b>
                  <div className="muted pequeno">{c.segmento}</div>
                  {c.proximaAcao && <div className="pequeno">→ {c.proximaAcao}{c.prazo && ` (${fmtData(c.prazo)})`}</div>}
                  <select className="mini" value={c.situacao} onClick={(e) => e.stopPropagation()} onChange={(e) => mover(c.id, e.target.value as Situacao)}>
                    {SITUACOES.map((x) => <option key={x}>{x}</option>)}
                  </select>
                </div>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}
