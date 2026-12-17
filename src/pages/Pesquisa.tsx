import { useState } from 'react'
import { BUSCAS_MERCADO, CARGOS, PALAVRAS_CHAVE, SEGMENTOS, SINAIS } from '../data/catalogo'
import { linkGoogle, linkLinkedin, linkPNCP } from '../components/ui'

const EMPRESAS_SUGERIDAS: Record<string, string[]> = {
  Mineração: ['Alcoa', 'MRN', 'Vale', 'Hydro', 'Anglo American', 'AngloGold Ashanti', 'Kinross', 'Nexa', 'Samarco', 'CSN Mineração', 'Aura Minerals', 'Imerys', 'Sinobras'],
  Alimentos: ['JBS', 'Marfrig', 'Minerva', 'BRF', 'M. Dias Branco', 'Ambev', 'Agropalma', 'Mercúrio Alimentos'],
  Agronegócio: ['Cargill', 'Bunge', 'ADM', 'Louis Dreyfus', 'Raízen', 'Cofco', 'Hidrovias do Brasil'],
  'Papel e celulose': ['Suzano', 'Klabin', 'Bracell', 'Arauco'],
  'Data centers': ['Scala', 'Ascenty', 'ODATA', 'Equinix', 'PRODEPA'],
  'Energia e infraestrutura': ['Equatorial Pará', 'Norte Energia', 'Eletronorte', 'COSANPA'],
}

export function Pesquisa() {
  const [termo, setTermo] = useState('')
  const [empresa, setEmpresa] = useState('')
  const [regiao, setRegiao] = useState('Pará')

  return (
    <div className="pagina">
      <header className="pag-cab">
        <div>
          <h1>Pesquisa de oportunidades</h1>
          <p className="muted">Descubra <b>por que</b> uma empresa compraria agora: projetos, expansões, licitações e decisores.</p>
        </div>
      </header>

      <section className="painel">
        <h2>Busca rápida</h2>
        <div className="form-grade">
          <label className="campo"><span>Empresa (opcional)</span><input value={empresa} onChange={(e) => setEmpresa(e.target.value)} placeholder="Ex.: Hydro" /></label>
          <label className="campo"><span>Termo</span><input value={termo} onChange={(e) => setTermo(e.target.value)} placeholder="Ex.: subestação, expansão, nova planta" /></label>
          <label className="campo"><span>Região</span><input value={regiao} onChange={(e) => setRegiao(e.target.value)} /></label>
        </div>
        {(termo || empresa) && (
          <div className="links">
            <a href={linkGoogle(`${empresa ? `"${empresa}" ` : ''}${termo} ${regiao}`)} target="_blank" rel="noreferrer">Google</a>
            <a href={linkGoogle(`${empresa ? `"${empresa}" ` : ''}${termo} ${regiao}`, true)} target="_blank" rel="noreferrer">Google Notícias</a>
            <a href={linkPNCP(termo || empresa)} target="_blank" rel="noreferrer">PNCP (editais abertos)</a>
            {empresa && <a href={linkLinkedin(`${empresa} ${termo || 'engenharia elétrica'}`)} target="_blank" rel="noreferrer">LinkedIn – pessoas</a>}
          </div>
        )}
      </section>

      <div className="grade-2">
        <section className="painel">
          <h2>Novas empresas e projetos no {regiao}</h2>
          <div className="links col">
            {BUSCAS_MERCADO.map((q) => <a key={q} href={linkGoogle(q, true)} target="_blank" rel="noreferrer">{q}</a>)}
          </div>
        </section>
        <section className="painel">
          <h2>Licitações – PNCP por palavra-chave</h2>
          <div className="links col">
            {PALAVRAS_CHAVE.map((k) => <a key={k} href={linkPNCP(k)} target="_blank" rel="noreferrer">{k}</a>)}
          </div>
        </section>
      </div>

      <div className="grade-2">
        <section className="painel">
          <h2>Decisores no LinkedIn</h2>
          <p className="muted pequeno">Busque 2 ou 3 pessoas por empresa: um contato técnico e um de compras. Compras recebe propostas; engenharia e manutenção criam a demanda.</p>
          <label className="campo"><span>Empresa</span><input value={empresa} onChange={(e) => setEmpresa(e.target.value)} placeholder="Ex.: Vale" /></label>
          <div className="links">
            {CARGOS.map((c) => <a key={c} href={linkLinkedin(`${empresa} ${c}`.trim())} target="_blank" rel="noreferrer">{c}</a>)}
          </div>
        </section>
        <section className="painel">
          <h2>Sinais de necessidade</h2>
          <ul className="lista-simples">{SINAIS.map((s) => <li key={s}>✓ {s}</li>)}</ul>
        </section>
      </div>

      <section className="painel">
        <h2>Segmentos prioritários</h2>
        <table className="tabela compacta">
          <thead><tr><th>Prioridade</th><th>Segmento</th><th>Necessidades prováveis</th></tr></thead>
          <tbody>{SEGMENTOS.map((s) => <tr key={s.nome}><td>{s.prioridade}</td><td>{s.nome}</td><td>{s.necessidades}</td></tr>)}</tbody>
        </table>
      </section>

      <section className="painel">
        <h2>Empresas sugeridas para pesquisar</h2>
        <p className="muted pequeno">Clique para buscar a presença e os investimentos da empresa na região.</p>
        {Object.entries(EMPRESAS_SUGERIDAS).map(([g, es]) => (
          <div key={g} className="grupo-links">
            <b>{g}:</b>{' '}
            {es.map((e) => <a key={e} href={linkGoogle(`"${e}" ${regiao} unidade expansão investimento`)} target="_blank" rel="noreferrer">{e}</a>)}
          </div>
        ))}
        <p className="muted pequeno">Inclua também EPCistas, projetistas, integradores, construtoras industriais, empresas de manutenção e concessionárias — muitas compras de grandes clientes passam por eles.</p>
      </section>
    </div>
  )
}
