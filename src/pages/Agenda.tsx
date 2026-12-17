import { useState } from 'react'
import type { Conta, Estado, Tarefa } from '../types'
import { fmtData, hoje, nomeConta, sincronizarProxima, somaDias, type Atualizar } from '../store'
import { uid } from '../data/seed'
import { InteracaoForm } from '../components/InteracaoForm'
import { Campo } from '../components/ui'
import { CADENCIA, ROTINA_DIARIA } from '../data/catalogo'

export function Agenda({ estado, atualizar, abrirConta }: { estado: Estado; atualizar: Atualizar; abrirConta: (c: Conta) => void }) {
  const h = hoje()
  const [mostrarFeitas, setMostrarFeitas] = useState(false)
  const [nova, setNova] = useState({ contaId: '', titulo: '', data: h })
  const contaPor = (id: string) => estado.contas.find((c) => c.id === id)

  const pend = estado.tarefas.filter((t) => !t.feita).sort((a, b) => a.data.localeCompare(b.data))
  const grupos: [string, Tarefa[], string][] = [
    ['Atrasadas', pend.filter((t) => t.data < h), 'atrasada'],
    ['Hoje', pend.filter((t) => t.data === h), 'hoje'],
    ['Próximos 7 dias', pend.filter((t) => t.data > h && t.data <= somaDias(h, 7)), ''],
    ['Depois', pend.filter((t) => t.data > somaDias(h, 7)), ''],
  ]
  const feitas = estado.tarefas.filter((t) => t.feita).sort((a, b) => b.data.localeCompare(a.data)).slice(0, 50)

  const alternar = (t: Tarefa) =>
    atualizar((e) => sincronizarProxima({ ...e, tarefas: e.tarefas.map((x) => (x.id === t.id ? { ...x, feita: !x.feita } : x)) }, t.contaId))
  const adiar = (t: Tarefa, dias: number) =>
    atualizar((e) => sincronizarProxima({ ...e, tarefas: e.tarefas.map((x) => (x.id === t.id ? { ...x, data: somaDias(h > x.data ? h : x.data, dias) } : x)) }, t.contaId))

  const criar = () => {
    if (!nova.contaId || !nova.titulo.trim()) return
    const t: Tarefa = { id: uid(), contaId: nova.contaId, data: nova.data, titulo: nova.titulo.trim(), feita: false, origem: 'Manual' }
    atualizar((e) => sincronizarProxima({ ...e, tarefas: [...e.tarefas, t] }, t.contaId))
    setNova({ ...nova, titulo: '' })
  }

  const Item = ({ t, cls }: { t: Tarefa; cls?: string }) => {
    const c = contaPor(t.contaId)
    return (
      <li className={cls}>
        <label className="check">
          <input type="checkbox" checked={t.feita} onChange={() => alternar(t)} />
          <span className="data">{fmtData(t.data)}</span>
        </label>
        <span className="cresce">
          <a className="link-conta" onClick={() => c && abrirConta(c)}>{nomeConta(c)}</a> — {t.titulo}
          {t.origem === 'Cadência' && <span className="tag cinza">cadência</span>}
        </span>
        {!t.feita && (
          <span className="mini-acoes">
            <button className="btn pequeno" onClick={() => adiar(t, 1)}>+1 dia</button>
            <button className="btn pequeno" onClick={() => adiar(t, 7)}>+7</button>
          </span>
        )}
      </li>
    )
  }

  return (
    <div className="pagina">
      <header className="pag-cab">
        <div>
          <h1>Agenda de ações</h1>
          <p className="muted">Próximas ligações, e-mails, visitas e acompanhamentos.</p>
        </div>
      </header>

      <div className="grade-2">
        <section className="painel">
          {grupos.map(([nome, ts, cls]) => (
            <div key={nome}>
              <h2>{nome} <span className="contador">{ts.length}</span></h2>
              {ts.length === 0 ? <p className="muted pequeno">Nada aqui.</p> : <ul className="tarefas">{ts.map((t) => <Item key={t.id} t={t} cls={cls} />)}</ul>}
            </div>
          ))}
          <label className="check"><input type="checkbox" checked={mostrarFeitas} onChange={(e) => setMostrarFeitas(e.target.checked)} /> Mostrar concluídas</label>
          {mostrarFeitas && <ul className="tarefas">{feitas.map((t) => <Item key={t.id} t={t} cls="feita" />)}</ul>}
        </section>

        <div>
          <section className="painel">
            <h2>Registrar interação</h2>
            <InteracaoForm estado={estado} atualizar={atualizar} />
          </section>
          <section className="painel">
            <h2>Nova tarefa</h2>
            <div className="form-grade">
              <Campo label="Conta" largo>
                <select value={nova.contaId} onChange={(e) => setNova({ ...nova, contaId: e.target.value })}>
                  <option value="">Selecione…</option>
                  {[...estado.contas].sort((a, b) => a.empresa.localeCompare(b.empresa)).map((c) => <option key={c.id} value={c.id}>{nomeConta(c)}</option>)}
                </select>
              </Campo>
              <Campo label="O que fazer"><input value={nova.titulo} onChange={(e) => setNova({ ...nova, titulo: e.target.value })} /></Campo>
              <Campo label="Quando"><input type="date" value={nova.data} onChange={(e) => setNova({ ...nova, data: e.target.value })} /></Campo>
              <div className="largo acoes-form"><button className="btn primario" disabled={!nova.contaId || !nova.titulo.trim()} onClick={criar}>Adicionar tarefa</button></div>
            </div>
          </section>
          <section className="painel">
            <h2>Cadência recomendada</h2>
            <ul className="lista-simples">
              {CADENCIA.map((c) => <li key={c.dia}><b>Dia {c.dia}</b> {c.titulo}</li>)}
            </ul>
            <p className="muted pequeno">Na ficha da conta, aba Histórico, use “Iniciar cadência” para gerar essas tarefas automaticamente. Nunca escreva só “estou retornando”: acrescente algo novo (caso técnico, notícia, solução).</p>
            <h2>Rotina diária (2–3 h)</h2>
            <ul className="lista-simples">
              {ROTINA_DIARIA.map((r) => <li key={r.tarefa}><b>{r.tempo}</b> {r.tarefa}</li>)}
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}
