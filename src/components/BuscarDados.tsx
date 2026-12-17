import { useEffect, useState } from 'react'
import type { Conta } from '../types'
import { chamar, decisorParaContato, type DadosCNPJ, type Decisor, type Noticia, type StatusIntegracoes } from '../api'
import { fmtData } from '../store'
import { Campo } from './ui'

type Set = <K extends keyof Conta>(k: K, v: Conta[K]) => void

/** Aba da ficha da conta que busca dados dentro do próprio sistema. */
export function BuscarDados({ c, set }: { c: Conta; set: Set }) {
  const [status, setStatus] = useState<StatusIntegracoes | null>(null)
  useEffect(() => {
    chamar<StatusIntegracoes>('/api/status').then(setStatus).catch(() => setStatus(null))
  }, [])
  return (
    <div>
      <SecaoCNPJ c={c} set={set} />
      {/* Só aparece quando HUNTER_API_KEY está cadastrada na Vercel. */}
      {status?.hunter && <SecaoDecisores c={c} set={set} />}
      <SecaoNoticias c={c} set={set} />
    </div>
  )
}

function SecaoCNPJ({ c, set }: { c: Conta; set: Set }) {
  const [cnpj, setCnpj] = useState(c.cnpj)
  const [d, setD] = useState<DadosCNPJ | null>(null)
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  const buscar = async () => {
    setCarregando(true); setErro('')
    try { setD(await chamar<DadosCNPJ>(`/api/cnpj?cnpj=${cnpj.replace(/\D/g, '')}`)) } catch (e) { setErro((e as Error).message) } finally { setCarregando(false) }
  }
  const aplicar = () => {
    if (!d) return
    set('cnpj', d.cnpj)
    if (d.telefones.length) set('telefone', d.telefones.join(' / '))
    if (d.email) set('email', d.email)
    if (!c.municipio || c.municipio === 'A confirmar') set('municipio', d.municipio)
    const extra = `Receita Federal: ${d.razaoSocial} · ${d.atividade} · ${d.situacao}. Endereço: ${d.endereco}, ${d.municipio}/${d.uf}.` +
      (d.socios.length ? ` Sócios/administradores: ${d.socios.map((s) => `${s.nome} (${s.qualificacao})`).join('; ')}.` : '')
    set('notas', [c.notas, extra].filter(Boolean).join('\n'))
  }
  return (
    <section className="secao">
      <h3>Dados cadastrais (Receita Federal)</h3>
      <div className="linha-acoes">
        <input value={cnpj} onChange={(e) => setCnpj(e.target.value)} placeholder="CNPJ" style={{ maxWidth: 240 }} />
        <button className="btn primario" disabled={carregando || cnpj.replace(/\D/g, '').length !== 14} onClick={buscar}>{carregando ? 'Consultando…' : 'Consultar CNPJ'}</button>
      </div>
      {erro && <div className="aviso erro">{erro}</div>}
      {d && (
        <div className="caixa pequeno">
          <b>{d.razaoSocial}</b> {d.nomeFantasia && `(${d.nomeFantasia})`} · {d.situacao}<br />
          {d.atividade}<br />
          ☎ {d.telefones.join(' / ') || '—'} · ✉ {d.email || '—'}<br />
          {d.endereco} – {d.municipio}/{d.uf}<br />
          {d.socios.length > 0 && <>Sócios/administradores: {d.socios.map((s) => `${s.nome} (${s.qualificacao})`).join('; ')}<br /></>}
          <button className="btn pequeno primario" onClick={aplicar}>Preencher a conta com estes dados</button>
        </div>
      )}
    </section>
  )
}

function SecaoDecisores({ c, set }: { c: Conta; set: Set }) {
  const [dominio, setDominio] = useState(c.site)
  const [lista, setLista] = useState<Decisor[] | null>(null)
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [soRelevantes, setSoRelevantes] = useState(true)
  const buscar = async () => {
    setCarregando(true); setErro('')
    try {
      const p = new URLSearchParams(dominio.trim() ? { dominio: dominio.trim() } : { empresa: c.empresa })
      const r = await chamar<{ dominio: string; contatos: Decisor[] }>(`/api/decisores?${p}`)
      setLista(r.contatos)
      if (r.dominio && !c.site) set('site', r.dominio)
    } catch (e) { setErro((e as Error).message) } finally { setCarregando(false) }
  }
  const jaTem = (d: Decisor) => c.contatos.some((x) => x.email && x.email.toLowerCase() === d.email.toLowerCase())
  const adicionar = (ds: Decisor[]) => {
    const novos = ds.filter((d) => !jaTem(d)).map(decisorParaContato)
    if (!novos.length) return
    set('contatos', [...c.contatos, ...novos])
    if (novos.some((n) => n.area !== 'Suprimentos/Compras')) set('criterios', { ...c.criterios, contatoTecnico: true })
  }
  const visiveis = (lista ?? []).filter((d) => !soRelevantes || d.relevante)
  return (
    <section className="secao">
      <h3>Decisores e e-mails corporativos</h3>
      <div className="linha-acoes">
        <input value={dominio} onChange={(e) => setDominio(e.target.value)} placeholder="Site da empresa (ex.: hydro.com)" style={{ maxWidth: 300 }} />
        <button className="btn primario" disabled={carregando} onClick={buscar}>{carregando ? 'Buscando…' : 'Buscar decisores'}</button>
      </div>
      {erro && <div className="aviso erro">{erro}</div>}
      {lista && (
        <>
          <div className="linha-acoes">
            <label className="check"><input type="checkbox" checked={soRelevantes} onChange={(e) => setSoRelevantes(e.target.checked)} /> Só engenharia, manutenção, projetos, suprimentos e gestão</label>
            <span className="muted pequeno">{visiveis.length} de {lista.length}</span>
            {visiveis.length > 0 && <button className="btn pequeno" onClick={() => adicionar(visiveis)}>Adicionar todos aos contatos</button>}
          </div>
          {visiveis.length === 0 && <p className="muted pequeno">Nenhum contato encontrado para este domínio.</p>}
          <ul className="lista-simples">
            {visiveis.map((d) => (
              <li key={d.email}>
                <div className="cresce">
                  <b>{d.nome || '(sem nome)'}</b> {d.cargo && <span className="muted">– {d.cargo}</span>}
                  <div className="pequeno">{d.email} {d.telefone && `· ${d.telefone}`} <span className="muted">· confiança {d.confianca}%</span></div>
                </div>
                <button className="btn pequeno" disabled={jaTem(d)} onClick={() => adicionar([d])}>{jaTem(d) ? 'Adicionado' : '+ Contato'}</button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

function SecaoNoticias({ c, set }: { c: Conta; set: Set }) {
  const local = c.municipio && c.municipio !== 'A confirmar' ? c.municipio : 'Pará'
  const [q, setQ] = useState(`"${c.empresa}" ${local} investimento OR expansão OR subestação`)
  const [itens, setItens] = useState<Noticia[] | null>(null)
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  const buscar = async () => {
    setCarregando(true); setErro('')
    try { setItens((await chamar<{ itens: Noticia[] }>(`/api/noticias?q=${encodeURIComponent(q)}`)).itens) } catch (e) { setErro((e as Error).message) } finally { setCarregando(false) }
  }
  const usar = (n: Noticia) => {
    set('projeto', n.titulo)
    if (!c.fontes.some((f) => f.url === n.url)) set('fontes', [...c.fontes, { titulo: n.titulo, url: n.url }])
  }
  return (
    <section className="secao">
      <h3>Sinais de investimento (notícias do último ano)</h3>
      <Campo label="Busca"><input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && buscar()} /></Campo>
      <div className="linha-acoes"><button className="btn primario" disabled={carregando || !c.empresa} onClick={buscar}>{carregando ? 'Buscando…' : 'Buscar notícias'}</button></div>
      {erro && <div className="aviso erro">{erro}</div>}
      {itens && itens.length === 0 && <p className="muted pequeno">Nenhuma notícia encontrada.</p>}
      <ul className="lista-simples">
        {itens?.slice(0, 15).map((n) => (
          <li key={n.url}>
            <div className="cresce">
              <a href={n.url} target="_blank" rel="noreferrer">{n.titulo}</a>
              <div className="muted pequeno">{n.fonte} · {fmtData(n.data)}</div>
            </div>
            <button className="btn pequeno" onClick={() => usar(n)}>Usar como projeto</button>
          </li>
        ))}
      </ul>
    </section>
  )
}
