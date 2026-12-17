import { useRef } from 'react'
import type { Estado, Metas, Perfil } from '../types'
import { estadoInicial, contasIniciais } from '../data/seed'
import { exportarCSV, exportarJSON, type Atualizar } from '../store'
import { Campo } from '../components/ui'

const METAS: [keyof Metas, string][] = [
  ['empresasPesquisadas', 'Empresas pesquisadas'],
  ['contatos', 'Contatos realizados'],
  ['conversas', 'Conversas com responsáveis'],
  ['oportunidades', 'Oportunidades qualificadas'],
  ['reunioes', 'Reuniões técnicas'],
  ['orcamentos', 'Solicitações de orçamento'],
]

export function Config({ estado, atualizar }: { estado: Estado; atualizar: Atualizar }) {
  const arq = useRef<HTMLInputElement>(null)
  const setP = (k: keyof Perfil, v: string) => atualizar((e) => ({ ...e, perfil: { ...e.perfil, [k]: v } }))
  const setM = (k: keyof Metas, v: number) => atualizar((e) => ({ ...e, metas: { ...e.metas, [k]: v } }))

  const importar = async (f: File) => {
    try {
      const dados = JSON.parse(await f.text()) as Estado
      if (!Array.isArray(dados.contas)) throw new Error('Arquivo sem contas')
      if (!confirm(`Substituir os dados atuais por ${dados.contas.length} contas do backup?`)) return
      const base = estadoInicial()
      atualizar(() => ({ ...base, ...dados, perfil: { ...base.perfil, ...dados.perfil }, metas: { ...base.metas, ...dados.metas } }))
      alert('Backup restaurado.')
    } catch (err) {
      alert('Não foi possível ler o arquivo: ' + (err as Error).message)
    }
  }

  return (
    <div className="pagina">
      <header className="pag-cab"><div><h1>Configurações</h1></div></header>

      <section className="painel">
        <h2>Seu perfil (usado nos modelos de mensagem)</h2>
        <div className="form-grade">
          <Campo label="Seu nome"><input value={estado.perfil.nome} onChange={(e) => setP('nome', e.target.value)} /></Campo>
          <Campo label="Cargo"><input value={estado.perfil.cargo} onChange={(e) => setP('cargo', e.target.value)} /></Campo>
          <Campo label="Empresa"><input value={estado.perfil.empresa} onChange={(e) => setP('empresa', e.target.value)} /></Campo>
          <Campo label="Telefone / WhatsApp"><input value={estado.perfil.telefone} onChange={(e) => setP('telefone', e.target.value)} /></Campo>
          <Campo label="E-mail"><input type="email" value={estado.perfil.email} onChange={(e) => setP('email', e.target.value)} /></Campo>
          <Campo label="Região de atuação"><input value={estado.perfil.regiao} onChange={(e) => setP('regiao', e.target.value)} /></Campo>
          <Campo label="Apresentação comercial (pitch)" largo><textarea rows={4} value={estado.perfil.pitch} onChange={(e) => setP('pitch', e.target.value)} /></Campo>
        </div>
      </section>

      <section className="painel">
        <h2>Metas mensais</h2>
        <div className="form-grade">
          {METAS.map(([k, r]) => (
            <Campo key={k} label={r}><input type="number" min={0} value={estado.metas[k]} onChange={(e) => setM(k, Number(e.target.value) || 0)} /></Campo>
          ))}
        </div>
      </section>

      <section className="painel">
        <h2>Dados e backup</h2>
        <p className="muted">Os dados ficam salvos neste navegador. Faça backup regularmente e use “Importar” para levá-los a outro computador.</p>
        <div className="linha-acoes">
          <button className="btn primario" onClick={() => exportarJSON(estado)}>Baixar backup (JSON)</button>
          <button className="btn" onClick={() => arq.current?.click()}>Importar backup</button>
          <button className="btn" onClick={() => exportarCSV(estado)}>Exportar planilha (CSV/Excel)</button>
          <input ref={arq} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) importar(f); e.target.value = '' }} />
        </div>
        <div className="linha-acoes">
          <button className="btn" onClick={() => {
            if (confirm('Adicionar novamente as contas da lista inicial do Pará? (as atuais são mantidas)'))
              atualizar((e) => ({ ...e, contas: [...e.contas, ...contasIniciais()] }))
          }}>Adicionar lista inicial do Pará</button>
          <button className="btn perigo" onClick={() => {
            if (confirm('Apagar TODOS os dados e voltar ao estado inicial? Faça um backup antes.')) atualizar(() => estadoInicial())
          }}>Apagar tudo e recomeçar</button>
        </div>
      </section>
    </div>
  )
}
