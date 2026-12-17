import type { Estado, Portal } from '../types'
import { uid } from '../data/seed'
import type { Atualizar } from '../store'

const STATUS = ['Não iniciado', 'Em andamento', 'Cadastrado', 'Monitorando', 'Não se aplica']
const CATS: Portal['categoria'][] = ['Fornecedores', 'Licitações', 'Projetos/Investimentos']

const TERMOS_CADASTRO = [
  'Transformadores', 'Subestações', 'Cubículos de média tensão', 'Reguladores de tensão', 'Instalação elétrica industrial',
  'Montagem eletromecânica', 'Manutenção elétrica', 'Testes e comissionamento', 'Retrofit e modernização',
]

export function Portais({ estado, atualizar }: { estado: Estado; atualizar: Atualizar }) {
  const upd = (id: string, campo: keyof Portal, v: string) =>
    atualizar((e) => ({ ...e, portais: e.portais.map((p) => (p.id === id ? { ...p, [campo]: v } : p)) }))
  const add = () =>
    atualizar((e) => ({ ...e, portais: [...e.portais, { id: uid(), nome: 'Novo portal', url: 'https://', categoria: 'Fornecedores', observacao: '', status: 'Não iniciado' }] }))
  const del = (id: string) => confirm('Remover este portal?') && atualizar((e) => ({ ...e, portais: e.portais.filter((p) => p.id !== id) }))

  return (
    <div className="pagina">
      <header className="pag-cab">
        <div>
          <h1>Portais de fornecedores e licitações</h1>
          <p className="muted">Mantenha os cadastros em dia e monitore as licitações. Os endereços podem mudar: edite quando necessário.</p>
        </div>
        <button className="btn primario" onClick={add}>+ Portal</button>
      </header>

      {CATS.map((cat) => (
        <section key={cat} className="painel">
          <h2>{cat}</h2>
          <div className="tabela-rolagem">
            <table className="tabela">
              <thead><tr><th>Nome</th><th>Endereço</th><th>Observação</th><th>Situação</th><th></th></tr></thead>
              <tbody>
                {estado.portais.filter((p) => p.categoria === cat).map((p) => (
                  <tr key={p.id}>
                    <td><input className="inline" value={p.nome} onChange={(e) => upd(p.id, 'nome', e.target.value)} /></td>
                    <td className="url">
                      <input className="inline" value={p.url} onChange={(e) => upd(p.id, 'url', e.target.value)} />
                      <a href={p.url} target="_blank" rel="noreferrer" className="btn pequeno">Abrir ↗</a>
                    </td>
                    <td><input className="inline" value={p.observacao} onChange={(e) => upd(p.id, 'observacao', e.target.value)} /></td>
                    <td>
                      <select className="inline" value={p.status} onChange={(e) => upd(p.id, 'status', e.target.value)}>
                        {STATUS.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </td>
                    <td>
                      <select className="inline" value={p.categoria} onChange={(e) => upd(p.id, 'categoria', e.target.value)} title="Categoria">
                        {CATS.map((c) => <option key={c}>{c}</option>)}
                      </select>
                      <button className="btn-icone" onClick={() => del(p.id)} aria-label="Remover">✕</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      <section className="painel">
        <h2>Termos para usar no cadastro</h2>
        <p className="muted pequeno">Use as palavras que o comprador pesquisa ao escolher famílias de fornecimento:</p>
        <div className="chips">{TERMOS_CADASTRO.map((t) => <span key={t} className="chip on">{t}</span>)}</div>
      </section>
    </div>
  )
}
