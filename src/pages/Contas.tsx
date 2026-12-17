import { useMemo, useState } from 'react'
import type { Conta, Estado } from '../types'
import { SEGMENTOS, SITUACOES } from '../data/catalogo'
import { classe, exportarCSV, fmtData, hoje, pontuacao } from '../store'
import { Qualif } from '../components/ui'
import { novaConta } from '../components/ContaEditor'

type Ordem = 'pontos' | 'empresa' | 'prazo' | 'ultimo'

export function Contas({ estado, abrirConta }: { estado: Estado; abrirConta: (c: Conta) => void }) {
  const [busca, setBusca] = useState('')
  const [seg, setSeg] = useState('')
  const [sit, setSit] = useState('')
  const [cls, setCls] = useState('')
  const [pot, setPot] = useState('')
  const [so7, setSo7] = useState(false)
  const [ordem, setOrdem] = useState<Ordem>('pontos')

  const lista = useMemo(() => {
    const q = busca.trim().toLowerCase()
    const r = estado.contas.filter((c) =>
      (!q || [c.empresa, c.unidade, c.municipio, c.projeto, c.notas, ...c.contatos.map((x) => x.nome)].join(' ').toLowerCase().includes(q)) &&
      (!seg || c.segmento === seg) &&
      (!sit || c.situacao === sit) &&
      (!cls || classe(c) === cls) &&
      (!pot || c.potencial === pot) &&
      (!so7 || pontuacao(c) >= 7),
    )
    return r.sort((a, b) => {
      if (ordem === 'empresa') return a.empresa.localeCompare(b.empresa)
      if (ordem === 'prazo') return (a.prazo || '9999').localeCompare(b.prazo || '9999')
      if (ordem === 'ultimo') return (b.ultimoContato || '').localeCompare(a.ultimoContato || '')
      return pontuacao(b) - pontuacao(a) || a.empresa.localeCompare(b.empresa)
    })
  }, [estado.contas, busca, seg, sit, cls, pot, so7, ordem])

  const h = hoje()

  return (
    <div className="pagina">
      <header className="pag-cab">
        <div>
          <h1>Contas-alvo</h1>
          <p className="muted">{lista.length} de {estado.contas.length} contas</p>
        </div>
        <div className="linha-acoes">
          <a className="btn" href="#/leads">⚡ Gerar leads</a>
          <button className="btn" onClick={() => exportarCSV(estado)}>Exportar planilha (CSV)</button>
          <button className="btn primario" onClick={() => abrirConta(novaConta())}>+ Nova conta</button>
        </div>
      </header>

      <div className="filtros">
        <input placeholder="Buscar empresa, unidade, município, contato…" value={busca} onChange={(e) => setBusca(e.target.value)} />
        <select value={seg} onChange={(e) => setSeg(e.target.value)}>
          <option value="">Todos os segmentos</option>
          {SEGMENTOS.map((s) => <option key={s.nome}>{s.nome}</option>)}
        </select>
        <select value={sit} onChange={(e) => setSit(e.target.value)}>
          <option value="">Todas as situações</option>
          {SITUACOES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={cls} onChange={(e) => setCls(e.target.value)}>
          <option value="">Classe A/B/C</option>
          <option>A</option><option>B</option><option>C</option>
        </select>
        <select value={pot} onChange={(e) => setPot(e.target.value)}>
          <option value="">Potencial</option>
          <option>Alto</option><option>Médio</option><option>Baixo</option>
        </select>
        <select value={ordem} onChange={(e) => setOrdem(e.target.value as Ordem)}>
          <option value="pontos">Ordenar: pontuação</option>
          <option value="empresa">Ordenar: empresa</option>
          <option value="prazo">Ordenar: prazo</option>
          <option value="ultimo">Ordenar: último contato</option>
        </select>
        <label className="check"><input type="checkbox" checked={so7} onChange={(e) => setSo7(e.target.checked)} /> Só ≥ 7 pts</label>
      </div>

      <div className="tabela-rolagem">
        <table className="tabela">
          <thead>
            <tr>
              <th>Qualif.</th><th>Empresa / unidade</th><th>Segmento</th><th>Município</th><th>Projeto</th>
              <th>Contatos</th><th>Potencial</th><th>Situação</th><th>Último contato</th><th>Próxima ação</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((c) => (
              <tr key={c.id} onClick={() => abrirConta(c)} className="clicavel">
                <td><Qualif conta={c} /></td>
                <td><b>{c.empresa}</b>{c.origem && c.origem !== 'Lista inicial' && c.origem !== 'Manual' && <span className="tag">{c.origem}</span>}{!c.verificado && <span className="tag cinza" title="Dados ainda não verificados">a verificar</span>}<div className="muted pequeno">{c.unidade}</div></td>
                <td className="pequeno">{c.segmento}</td>
                <td className="pequeno">{c.municipio}{c.uf && `/${c.uf}`}</td>
                <td className="pequeno">{c.projeto || <span className="muted">—</span>}</td>
                <td className="pequeno">{c.contatos.length || <span className="muted">0</span>}</td>
                <td><span className={'pot pot-' + c.potencial}>{c.potencial}</span></td>
                <td><span className="situacao">{c.situacao}</span></td>
                <td className="pequeno">{fmtData(c.ultimoContato)}</td>
                <td className={'pequeno' + (c.prazo && c.prazo < h ? ' vermelho' : '')}>
                  {c.proximaAcao || '—'}{c.prazo && <div>{fmtData(c.prazo)}</div>}
                </td>
              </tr>
            ))}
            {lista.length === 0 && (
              <tr><td colSpan={10} className="muted centro">Nenhuma conta com esses filtros.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
