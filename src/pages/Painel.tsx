import type { Conta, Estado } from '../types'
import { classe, fmtData, hoje, nomeConta, pontuacao, semanaChave } from '../store'
import { SEGMENTOS, SITUACOES, PROCESSO } from '../data/catalogo'
import { Barra, Qualif } from '../components/ui'

export function Painel({ estado, abrirConta, ir }: { estado: Estado; abrirConta: (c: Conta) => void; ir: (p: string) => void }) {
  const h = hoje()
  const mes = h.slice(0, 7)
  const { contas, interacoes, tarefas, metas, perfil } = estado

  const doMes = interacoes.filter((i) => i.data.startsWith(mes))
  const progresso = [
    { r: 'Empresas pesquisadas', v: contas.filter((c) => c.verificado).length, m: metas.empresasPesquisadas, d: 'contas marcadas como verificadas' },
    { r: 'Contatos realizados', v: doMes.length, m: metas.contatos, d: 'interações no mês' },
    { r: 'Conversas com responsáveis', v: doMes.filter((i) => i.conversou).length, m: metas.conversas, d: 'interações marcadas como conversa' },
    { r: 'Oportunidades qualificadas', v: contas.filter((c) => c.situacao !== 'Prospect' && c.situacao !== 'Perdido').length, m: metas.oportunidades, d: 'contas além de Prospect' },
    { r: 'Reuniões técnicas', v: doMes.filter((i) => i.canal === 'Reunião técnica' || i.canal === 'Visita').length, m: metas.reunioes, d: 'reuniões e visitas no mês' },
    { r: 'Solicitações de orçamento', v: doMes.filter((i) => i.pedidoOrcamento).length, m: metas.orcamentos, d: 'pedidos registrados no mês' },
  ]

  const pend = tarefas.filter((t) => !t.feita)
  const atrasadas = pend.filter((t) => t.data < h)
  const deHoje = pend.filter((t) => t.data === h)
  const prioritarias = [...contas]
    .filter((c) => c.situacao !== 'Ganho' && c.situacao !== 'Perdido')
    .sort((a, b) => pontuacao(b) - pontuacao(a) || (a.potencial === 'Alto' ? -1 : 1))
    .slice(0, 8)

  const porClasse = { A: 0, B: 0, C: 0 }
  contas.forEach((c) => porClasse[classe(c)]++)
  const naoVerificadas = contas.filter((c) => !c.verificado).length

  return (
    <div className="pagina">
      <header className="pag-cab">
        <div>
          <h1>Painel de prospecção</h1>
          <p className="muted">{perfil.regiao} · Semana {semanaChave()} · {fmtData(h)}</p>
        </div>
      </header>

      {!perfil.nome && (
        <div className="aviso">
          Preencha seu nome, empresa e telefone em <a href="#/config" onClick={() => ir('config')}>Configurações</a> para que os modelos de mensagem saiam completos.
        </div>
      )}

      <section className="cards-kpi">
        <div className="kpi"><span>Contas</span><b>{contas.length}</b><small>{naoVerificadas} a verificar</small></div>
        <div className="kpi"><span>Classe A</span><b className="cA">{porClasse.A}</b><small>60% do tempo</small></div>
        <div className="kpi"><span>Classe B</span><b className="cB">{porClasse.B}</b><small>30% do tempo</small></div>
        <div className="kpi"><span>Classe C</span><b className="cC">{porClasse.C}</b><small>10% do tempo</small></div>
        <div className="kpi clicavel" onClick={() => ir('agenda')}><span>Ações atrasadas</span><b className={atrasadas.length ? 'vermelho' : ''}>{atrasadas.length}</b><small>{deHoje.length} para hoje</small></div>
      </section>

      <div className="grade-2">
        <section className="painel">
          <h2>Metas do mês</h2>
          {progresso.map((p) => (
            <div key={p.r} className="meta-linha" title={p.d}>
              <div className="meta-rot"><span>{p.r}</span><b>{p.v} / {p.m}</b></div>
              <Barra valor={p.v} meta={p.m} />
            </div>
          ))}
        </section>

        <section className="painel">
          <h2>Contas prioritárias</h2>
          <p className="muted pequeno">Ordenadas por pontuação. Comece pelas de 7 pontos ou mais.</p>
          <ul className="lista-simples">
            {prioritarias.map((c) => (
              <li key={c.id} onClick={() => abrirConta(c)} className="clicavel">
                <Qualif conta={c} />
                <span className="cresce">{nomeConta(c)}</span>
                <span className="muted pequeno">{c.proximaAcao || '—'} {c.prazo && `· ${fmtData(c.prazo)}`}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grade-2">
        <section className="painel">
          <h2>Funil</h2>
          {SITUACOES.map((s) => {
            const n = contas.filter((c) => c.situacao === s).length
            return (
              <div key={s} className="meta-linha">
                <div className="meta-rot"><span>{s}</span><b>{n}</b></div>
                <Barra valor={n} meta={Math.max(1, contas.length)} />
              </div>
            )
          })}
        </section>
        <section className="painel">
          <h2>Contas por segmento</h2>
          <table className="tabela compacta">
            <thead><tr><th>Segmento</th><th>Prioridade</th><th>Contas</th><th>≥7 pts</th></tr></thead>
            <tbody>
              {SEGMENTOS.map((s) => {
                const cs = contas.filter((c) => c.segmento === s.nome)
                return (
                  <tr key={s.nome}>
                    <td>{s.nome}</td><td>{s.prioridade}</td><td>{cs.length}</td><td>{cs.filter((c) => pontuacao(c) >= 7).length}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </section>
      </div>

      <section className="painel">
        <h2>Processo de venda</h2>
        <ol className="processo">
          {PROCESSO.map((p) => <li key={p}>{p}</li>)}
        </ol>
        <p className="destaque">“{perfil.pitch}”</p>
      </section>
    </div>
  )
}
