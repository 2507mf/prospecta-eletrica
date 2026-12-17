import { useEffect, useState } from 'react'
import type { Conta } from './types'
import { useEstado, hoje } from './store'
import { ContaEditor } from './components/ContaEditor'
import { Painel } from './pages/Painel'
import { Contas } from './pages/Contas'
import { Funil } from './pages/Funil'
import { Agenda } from './pages/Agenda'
import { Pesquisa } from './pages/Pesquisa'
import { Portais } from './pages/Portais'
import { Abordagem } from './pages/Abordagem'
import { Rotina, Kit } from './pages/Rotina'
import { Config } from './pages/Config'

const PAGINAS = [
  ['painel', 'Painel', '◧'],
  ['contas', 'Contas-alvo', '▤'],
  ['funil', 'Funil', '▥'],
  ['agenda', 'Agenda', '◷'],
  ['pesquisa', 'Pesquisa', '⌕'],
  ['portais', 'Portais', '⇱'],
  ['abordagem', 'Abordagem', '✉'],
  ['rotina', 'Rotina semanal', '☑'],
  ['kit', 'Kit comercial', '▣'],
  ['config', 'Configurações', '⚙'],
] as const

const lerHash = () => window.location.hash.replace(/^#\/?/, '') || 'painel'

export default function App() {
  const [estado, atualizar] = useEstado()
  const [pagina, setPagina] = useState(lerHash)
  const [editando, setEditando] = useState<Conta | null>(null)
  const [menuAberto, setMenuAberto] = useState(false)

  useEffect(() => {
    const f = () => setPagina(lerHash())
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])

  const ir = (p: string) => { window.location.hash = '/' + p; setMenuAberto(false) }
  const atrasadas = estado.tarefas.filter((t) => !t.feita && t.data <= hoje()).length
  const props = { estado, atualizar, abrirConta: setEditando }

  return (
    <div className="app">
      <aside className={'lateral' + (menuAberto ? ' aberta' : '')}>
        <div className="marca">
          <span className="raio">⚡</span>
          <div><b>Prospecção MT/AT</b><small>{estado.perfil.empresa || 'Transformadores e subestações'}</small></div>
        </div>
        <nav>
          {PAGINAS.map(([id, nome, ic]) => (
            <a key={id} href={'#/' + id} className={pagina === id ? 'ativo' : ''} onClick={() => setMenuAberto(false)}>
              <span className="ic">{ic}</span>{nome}
              {id === 'agenda' && atrasadas > 0 && <span className="badge">{atrasadas}</span>}
            </a>
          ))}
        </nav>
        <small className="rodape-lateral">Dados salvos neste navegador · faça backup em Configurações</small>
      </aside>
      <button className="btn-menu" onClick={() => setMenuAberto(!menuAberto)} aria-label="Menu">☰</button>
      <main>
        {pagina === 'painel' && <Painel estado={estado} abrirConta={setEditando} ir={ir} />}
        {pagina === 'contas' && <Contas estado={estado} abrirConta={setEditando} />}
        {pagina === 'funil' && <Funil {...props} />}
        {pagina === 'agenda' && <Agenda {...props} />}
        {pagina === 'pesquisa' && <Pesquisa />}
        {pagina === 'portais' && <Portais estado={estado} atualizar={atualizar} />}
        {pagina === 'abordagem' && <Abordagem estado={estado} />}
        {pagina === 'rotina' && <Rotina estado={estado} atualizar={atualizar} />}
        {pagina === 'kit' && <Kit estado={estado} atualizar={atualizar} />}
        {pagina === 'config' && <Config estado={estado} atualizar={atualizar} />}
      </main>
      {editando && <ContaEditor key={editando.id} estado={estado} atualizar={atualizar} inicial={editando} onFechar={() => setEditando(null)} />}
    </div>
  )
}
