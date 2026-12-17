import { useEffect, useState } from 'react'
import type { Conta, Estado, Segmento } from '../types'
import type { Atualizar } from '../store'
import { fmtData, nomeConta } from '../store'
import { SEGMENTOS, PALAVRAS_CHAVE, BUSCAS_MERCADO } from '../data/catalogo'
import {
  chamar, jaExiste, leadParaConta, licitacaoParaConta, noticiaParaConta,
  type DadosCNPJ, type LeadIA, type Licitacao, type Noticia, type RespostaLeadsIA, type StatusIntegracoes,
} from '../api'
import { Campo } from '../components/ui'

type Aba = 'ia' | 'licitacoes' | 'noticias' | 'cnpj'

export function Leads({ estado, atualizar, abrirConta }: { estado: Estado; atualizar: Atualizar; abrirConta: (c: Conta) => void }) {
  const [aba, setAba] = useState<Aba>('licitacoes')
  const [status, setStatus] = useState<StatusIntegracoes | null>(null)
  useEffect(() => {
    chamar<StatusIntegracoes>('/api/status').then(setStatus).catch(() => setStatus(null))
  }, [])

  const adicionar = (cs: Conta[]) => {
    const novas = cs.filter((c) => !jaExiste(estado.contas, c.empresa, c.unidade))
    if (novas.length) atualizar((e) => ({ ...e, contas: [...novas, ...e.contas] }))
    return novas.length
  }

  return (
    <div className="pagina">
      <header className="pag-cab">
        <div>
          <h1>Gerar leads</h1>
          <p className="muted">O sistema busca licitações, sinais de investimento e dados de empresas e adiciona os leads direto na base.</p>
        </div>
      </header>
      <nav className="abas">
        {([
          ['licitacoes', 'Licitações abertas'],
          ['noticias', 'Sinais de investimento'],
          ['cnpj', 'Consultar CNPJ'],
          // A busca com IA só aparece quando ANTHROPIC_API_KEY está cadastrada na Vercel.
          ...(status?.ia ? [['ia', 'Busca com IA']] : []),
        ] as [Aba, string][]).map(([k, r]) => (
          <button key={k} className={aba === k ? 'ativa' : ''} onClick={() => setAba(k)}>{r}</button>
        ))}
      </nav>
      {aba === 'ia' && <BuscaIA estado={estado} status={status} adicionar={adicionar} abrirConta={abrirConta} />}
      {aba === 'licitacoes' && <BuscaLicitacoes estado={estado} adicionar={adicionar} />}
      {aba === 'noticias' && <BuscaNoticias estado={estado} adicionar={adicionar} abrirConta={abrirConta} />}
      {aba === 'cnpj' && <ConsultaCNPJ adicionar={adicionar} abrirConta={abrirConta} estado={estado} />}
    </div>
  )
}

type Adicionar = (cs: Conta[]) => number

function Erro({ msg }: { msg: string }) {
  return msg ? <div className="aviso erro">{msg}</div> : null
}

// ------------------------------------------------------------------ IA
function BuscaIA({ estado, status, adicionar, abrirConta }: { estado: Estado; status: StatusIntegracoes | null; adicionar: Adicionar; abrirConta: (c: Conta) => void }) {
  const [segs, setSegs] = useState<string[]>(['Mineração e metalurgia'])
  const [regiao, setRegiao] = useState(estado.perfil.regiao || 'Estado do Pará')
  const [qtd, setQtd] = useState(8)
  const [foco, setFoco] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')
  const [res, setRes] = useState<RespostaLeadsIA | null>(null)
  const [sel, setSel] = useState<Set<number>>(new Set())
  const [inicio, setInicio] = useState(0)
  const [agora, setAgora] = useState(0)

  useEffect(() => {
    if (!carregando) return
    const t = setInterval(() => setAgora(Date.now()), 1000)
    return () => clearInterval(t)
  }, [carregando])

  const buscar = async () => {
    setCarregando(true); setErro(''); setRes(null); setSel(new Set()); setInicio(Date.now()); setAgora(Date.now())
    try {
      const r = await chamar<RespostaLeadsIA>('/api/leads-ia', {
        method: 'POST',
        body: JSON.stringify({ segmentos: segs, regiao, quantidade: qtd, foco, excluir: estado.contas.map(nomeConta) }),
      })
      setRes(r)
      setSel(new Set(r.leads.map((_, i) => i).filter((i) => !jaExiste(estado.contas, r.leads[i].empresa, r.leads[i].unidade))))
    } catch (e) {
      setErro((e as Error).message)
    } finally {
      setCarregando(false)
    }
  }

  const importar = () => {
    if (!res) return
    const n = adicionar(res.leads.filter((_, i) => sel.has(i)).map(leadParaConta))
    alert(`${n} lead(s) adicionado(s) à base de contas.`)
    setSel(new Set())
  }

  const configurado = status?.ia
  return (
    <>
      {status && !configurado && (
        <div className="aviso">
          <b>Busca com IA ainda não ativada.</b> Cadastre a variável <code>ANTHROPIC_API_KEY</code> na Vercel (Settings → Environment Variables) e faça um novo deploy. Veja as instruções em Configurações.
        </div>
      )}
      <section className="painel">
        <h2>O que procurar</h2>
        <div className="campo largo">
          <span>Segmentos</span>
          <div className="chips">
            {SEGMENTOS.map((s) => (
              <button key={s.nome} type="button" className={'chip' + (segs.includes(s.nome) ? ' on' : '')}
                onClick={() => setSegs(segs.includes(s.nome) ? segs.filter((x) => x !== s.nome) : [...segs, s.nome])}>{s.nome}</button>
            ))}
          </div>
        </div>
        <div className="form-grade" style={{ marginTop: '.8rem' }}>
          <Campo label="Região"><input value={regiao} onChange={(e) => setRegiao(e.target.value)} /></Campo>
          <Campo label="Quantidade de leads (3 a 15)"><input type="number" min={3} max={15} value={qtd} onChange={(e) => setQtd(Number(e.target.value))} /></Campo>
          <Campo label="Foco adicional (opcional)" largo>
            <input value={foco} onChange={(e) => setFoco(e.target.value)} placeholder="Ex.: novas plantas em Barcarena e Marabá; EPCistas contratadas pela Vale; frigoríficos em expansão no sul do Pará" />
          </Campo>
        </div>
        <div className="linha-acoes">
          <button className="btn primario" disabled={carregando || !configurado} onClick={buscar}>
            {carregando ? `Pesquisando… ${Math.round((agora - inicio) / 1000)}s` : 'Gerar lista de leads'}
          </button>
          <span className="muted pequeno">A pesquisa consulta dezenas de fontes na web e leva de 1 a 4 minutos. Contas já cadastradas são ignoradas.</span>
        </div>
      </section>
      <Erro msg={erro} />
      {res && (
        <section className="painel">
          <div className="pag-cab">
            <div>
              <h2>{res.leads.length} leads encontrados</h2>
              <p className="muted pequeno">{res.resumo}</p>
              <p className="muted pequeno">{res.uso.buscas} buscas · {res.uso.entrada.toLocaleString('pt-BR')} tokens de entrada · {res.uso.saida.toLocaleString('pt-BR')} de saída</p>
            </div>
            <div className="linha-acoes">
              <button className="btn" onClick={() => setSel(new Set(res.leads.map((_, i) => i)))}>Marcar todos</button>
              <button className="btn primario" disabled={!sel.size} onClick={importar}>Adicionar {sel.size} à base</button>
            </div>
          </div>
          <div className="leads">
            {res.leads.map((l, i) => <CartaoLead key={i} l={l} marcado={sel.has(i)} existe={jaExiste(estado.contas, l.empresa, l.unidade)}
              alternar={() => { const s = new Set(sel); if (s.has(i)) s.delete(i); else s.add(i); setSel(s) }}
              abrir={() => abrirConta(leadParaConta(l))} />)}
          </div>
          <p className="muted pequeno">Informações coletadas de fontes públicas pela IA: confirme os dados antes de abordar. Respeite pedidos de não contato (LGPD).</p>
        </section>
      )}
    </>
  )
}

function CartaoLead({ l, marcado, existe, alternar, abrir }: { l: LeadIA; marcado: boolean; existe: boolean; alternar: () => void; abrir: () => void }) {
  const pts = (l.projetoAnunciado ? 5 : 0) + (l.expansaoConfirmada ? 4 : 0) + (l.cadastrandoFornecedores ? 2 : 0) + 1
  return (
    <div className={'lead' + (marcado ? ' marcado' : '')}>
      <div className="lead-topo">
        <label className="check"><input type="checkbox" checked={marcado} onChange={alternar} /></label>
        <div className="cresce">
          <b>{l.empresa}</b>{l.unidade && <> – {l.unidade}</>}
          <div className="muted pequeno">{l.segmento} · {[l.municipio, l.uf].filter(Boolean).join('/')}</div>
        </div>
        <span className={'pontos' + (pts >= 7 ? ' alto' : '')}>{pts} pts</span>
        <span className={'pot pot-' + l.potencial}>{l.potencial}</span>
        {existe && <span className="tag cinza">já na base</span>}
      </div>
      {l.sinal && <p className="sinal"><b>Sinal:</b> {l.sinal}{l.dataSinal && <span className="muted"> ({l.dataSinal})</span>}</p>}
      {l.justificativa && <p className="pequeno">{l.justificativa}</p>}
      <div className="dados-lead pequeno">
        {l.telefone && <span>☎ {l.telefone}</span>}
        {l.email && <span>✉ {l.email}</span>}
        {l.site && <span>🌐 {l.site}</span>}
        {l.cnpj && <span>CNPJ {l.cnpj}</span>}
        {l.contratacao !== 'A descobrir' && <span>Contratação: {l.contratacao}</span>}
      </div>
      {l.contatos.length > 0 && (
        <div className="pequeno"><b>Pessoas citadas:</b> {l.contatos.map((c) => `${c.nome} (${c.cargo})`).join(', ')}</div>
      )}
      {l.necessidades.length > 0 && <div className="chips mini-chips">{l.necessidades.map((n) => <span key={n} className="chip on">{n}</span>)}</div>}
      {l.cargosAlvo.length > 0 && <div className="pequeno muted">Procurar: {l.cargosAlvo.join(', ')}</div>}
      <div className="fontes pequeno">
        Fontes: {l.fontes.map((f, j) => <a key={j} href={f.url} target="_blank" rel="noreferrer">{f.titulo || `fonte ${j + 1}`}</a>)}
        <button className="btn pequeno" onClick={abrir}>Ver/editar antes de salvar</button>
      </div>
    </div>
  )
}

// ------------------------------------------------------------------ PNCP
function BuscaLicitacoes({ estado, adicionar }: { estado: Estado; adicionar: Adicionar }) {
  const [q, setQ] = useState('transformador')
  const [uf, setUf] = useState('PA')
  const [abertas, setAbertas] = useState(true)
  const [pagina, setPagina] = useState(1)
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')
  const [res, setRes] = useState<{ total: number; itens: Licitacao[]; reserva?: boolean; parcial?: boolean } | null>(null)

  const buscar = async (termo = q, pg = 1) => {
    setQ(termo); setPagina(pg); setCarregando(true); setErro('')
    try {
      const params = new URLSearchParams({ q: termo, uf, pagina: String(pg), status: abertas ? 'recebendo_proposta' : 'todos' })
      setRes(await chamar(`/api/licitacoes?${params}`))
    } catch (e) {
      setErro((e as Error).message); setRes(null)
    } finally {
      setCarregando(false)
    }
  }

  return (
    <>
      <section className="painel">
        <div className="form-grade">
          <Campo label="Palavra-chave"><input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && buscar()} /></Campo>
          <Campo label="UF (vazio = Brasil)"><input value={uf} maxLength={2} onChange={(e) => setUf(e.target.value.toUpperCase())} /></Campo>
          <label className="check"><input type="checkbox" checked={abertas} onChange={(e) => setAbertas(e.target.checked)} /> Só recebendo propostas</label>
        </div>
        <div className="chips" style={{ marginTop: '.6rem' }}>
          {PALAVRAS_CHAVE.map((k) => <button key={k} className={'chip' + (k === q ? ' on' : '')} onClick={() => buscar(k)}>{k}</button>)}
        </div>
        <div className="linha-acoes"><button className="btn primario" disabled={carregando || !q.trim()} onClick={() => buscar()}>{carregando ? 'Buscando…' : 'Buscar licitações'}</button></div>
      </section>
      <Erro msg={erro} />
      {res && (
        <section className="painel">
          <h2>{res.total.toLocaleString('pt-BR')} editais encontrados no PNCP</h2>
          {res.reserva && <p className="aviso pequeno">A busca completa do PNCP não respondeu agora; estes resultados vêm da lista de editais abertos{uf ? ` em ${uf}` : ''}, filtrada pelo resumo do objeto (pode achar menos itens).{res.parcial ? ' Lista muito grande: só as primeiras 1.000 contratações foram verificadas.' : ''} Tente de novo em instantes para a busca completa.</p>}
          {res.itens.length === 0 && <p className="muted">Nenhum edital com esses filtros. Tente outra palavra-chave, desmarque "só recebendo propostas" ou deixe a UF vazia.</p>}
          <div className="tabela-rolagem">
            <table className="tabela">
              <thead><tr><th>Órgão</th><th>Objeto</th><th>Local</th><th>Encerra</th><th>Valor</th><th></th></tr></thead>
              <tbody>
                {res.itens.map((l, i) => {
                  const existe = jaExiste(estado.contas, l.orgao, l.unidade || l.titulo)
                  return (
                    <tr key={i}>
                      <td className="pequeno"><b>{l.orgao}</b><div className="muted">{l.modalidade}</div></td>
                      <td className="pequeno">{l.titulo && <b>{l.titulo}<br /></b>}{l.objeto}</td>
                      <td className="pequeno">{l.municipio}/{l.uf}</td>
                      <td className="pequeno">{fmtData(l.encerramento)}</td>
                      <td className="pequeno">{l.valor ? `R$ ${l.valor.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}` : '—'}</td>
                      <td>
                        <button className="btn pequeno primario" disabled={existe} onClick={() => { adicionar([licitacaoParaConta(l)]) }}>{existe ? 'Na base' : '+ Lead'}</button>
                        {l.url && <a className="btn pequeno" href={l.url} target="_blank" rel="noreferrer">Edital</a>}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="linha-acoes">
            <button className="btn" disabled={pagina <= 1 || carregando} onClick={() => buscar(q, pagina - 1)}>← Anterior</button>
            <span className="muted pequeno">Página {pagina}</span>
            <button className="btn" disabled={res.itens.length < 20 || carregando} onClick={() => buscar(q, pagina + 1)}>Próxima →</button>
          </div>
        </section>
      )}
    </>
  )
}

// ------------------------------------------------------------------ Notícias
function BuscaNoticias({ estado, adicionar, abrirConta }: { estado: Estado; adicionar: Adicionar; abrirConta: (c: Conta) => void }) {
  const [q, setQ] = useState(BUSCAS_MERCADO[0])
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')
  const [itens, setItens] = useState<Noticia[] | null>(null)
  const [empresa, setEmpresa] = useState<Record<number, string>>({})
  const [seg, setSeg] = useState<Segmento>('Mineração e metalurgia')

  const buscar = async (termo = q) => {
    setQ(termo); setCarregando(true); setErro('')
    try {
      setItens((await chamar<{ itens: Noticia[] }>(`/api/noticias?q=${encodeURIComponent(termo)}`)).itens)
      setEmpresa({})
    } catch (e) {
      setErro((e as Error).message); setItens(null)
    } finally {
      setCarregando(false)
    }
  }

  return (
    <>
      <section className="painel">
        <div className="form-grade">
          <Campo label="Buscar notícias de" largo><input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && buscar()} placeholder='Ex.: "Hydro" expansão Barcarena' /></Campo>
        </div>
        <div className="chips" style={{ marginTop: '.6rem' }}>
          {BUSCAS_MERCADO.map((k) => <button key={k} className={'chip' + (k === q ? ' on' : '')} onClick={() => buscar(k)}>{k}</button>)}
        </div>
        <div className="linha-acoes"><button className="btn primario" disabled={carregando || !q.trim()} onClick={() => buscar()}>{carregando ? 'Buscando…' : 'Buscar sinais'}</button></div>
      </section>
      <Erro msg={erro} />
      {itens && (
        <section className="painel">
          <div className="pag-cab">
            <h2>{itens.length} notícias do último ano</h2>
            <Campo label="Segmento dos leads criados">
              <select value={seg} onChange={(e) => setSeg(e.target.value as Segmento)}>{SEGMENTOS.map((s) => <option key={s.nome}>{s.nome}</option>)}</select>
            </Campo>
          </div>
          <ul className="lista-simples">
            {itens.map((n, i) => {
              const nome = empresa[i] ?? ''
              const existe = !!nome && jaExiste(estado.contas, nome, '')
              return (
                <li key={i} className="noticia">
                  <div className="cresce">
                    <a href={n.url} target="_blank" rel="noreferrer">{n.titulo}</a>
                    <div className="muted pequeno">{n.fonte} · {fmtData(n.data)}</div>
                  </div>
                  <input className="empresa-noticia" placeholder="Empresa citada" value={nome} onChange={(e) => setEmpresa({ ...empresa, [i]: e.target.value })} />
                  <button className="btn pequeno primario" disabled={!nome.trim() || existe} onClick={() => adicionar([noticiaParaConta(n, nome.trim(), seg)])}>{existe ? 'Na base' : '+ Lead'}</button>
                  <button className="btn pequeno" disabled={!nome.trim()} onClick={() => abrirConta(noticiaParaConta(n, nome.trim(), seg))}>Editar</button>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </>
  )
}

// ------------------------------------------------------------------ CNPJ
function ConsultaCNPJ({ estado, adicionar, abrirConta }: { estado: Estado; adicionar: Adicionar; abrirConta: (c: Conta) => void }) {
  const [cnpj, setCnpj] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')
  const [d, setD] = useState<DadosCNPJ | null>(null)
  const [seg, setSeg] = useState<Segmento>('Mineração e metalurgia')

  const buscar = async () => {
    setCarregando(true); setErro(''); setD(null)
    try { setD(await chamar<DadosCNPJ>(`/api/cnpj?cnpj=${cnpj.replace(/\D/g, '')}`)) } catch (e) { setErro((e as Error).message) } finally { setCarregando(false) }
  }

  const conta = (): Conta | null => {
    if (!d) return null
    const base = noticiaParaConta({ titulo: '', url: '', fonte: '', data: '' }, d.nomeFantasia || d.razaoSocial, seg)
    return {
      ...base,
      unidade: d.nomeFantasia && d.razaoSocial !== d.nomeFantasia ? d.razaoSocial : '',
      municipio: d.municipio, uf: d.uf, cnpj: d.cnpj, telefone: d.telefones.join(' / '), email: d.email,
      projeto: '', fontes: [], origem: 'Consulta CNPJ', verificado: true, proximaAcao: 'Pesquisar projetos e decisores',
      notas: `${d.razaoSocial} · ${d.atividade} · ${d.porte} · Situação ${d.situacao}\nEndereço: ${d.endereco}, ${d.municipio}/${d.uf} ${d.cep}` +
        (d.socios.length ? `\nSócios/administradores: ${d.socios.map((s) => `${s.nome} (${s.qualificacao})`).join('; ')}` : ''),
      contatos: [],
    }
  }
  const existe = d ? jaExiste(estado.contas, d.nomeFantasia || d.razaoSocial, d.nomeFantasia && d.razaoSocial !== d.nomeFantasia ? d.razaoSocial : '') : false

  return (
    <>
      <section className="painel">
        <div className="form-grade">
          <Campo label="CNPJ"><input value={cnpj} onChange={(e) => setCnpj(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && buscar()} placeholder="00.000.000/0000-00" /></Campo>
        </div>
        <div className="linha-acoes"><button className="btn primario" disabled={carregando || cnpj.replace(/\D/g, '').length !== 14} onClick={buscar}>{carregando ? 'Consultando…' : 'Consultar'}</button></div>
        <p className="muted pequeno">Dados públicos da Receita Federal: razão social, atividade, telefone e e-mail cadastrais, endereço e sócios/administradores.</p>
      </section>
      <Erro msg={erro} />
      {d && (
        <section className="painel">
          <h2>{d.razaoSocial}</h2>
          <table className="tabela compacta">
            <tbody>
              {([
                ['Nome fantasia', d.nomeFantasia], ['Situação', d.situacao], ['Atividade principal', d.atividade], ['Porte', d.porte],
                ['Telefone', d.telefones.join(' / ')], ['E-mail', d.email], ['Endereço', `${d.endereco} – ${d.municipio}/${d.uf} – ${d.cep}`],
                ['Abertura', fmtData(d.abertura)],
                ['Sócios/administradores', d.socios.map((s) => `${s.nome} (${s.qualificacao})`).join('; ')],
              ] as [string, string][]).map(([k, v]) => <tr key={k}><th>{k}</th><td>{v || '—'}</td></tr>)}
            </tbody>
          </table>
          <div className="linha-acoes">
            <select value={seg} onChange={(e) => setSeg(e.target.value as Segmento)} style={{ width: 'auto' }}>{SEGMENTOS.map((s) => <option key={s.nome}>{s.nome}</option>)}</select>
            <button className="btn primario" disabled={existe} onClick={() => { const c = conta(); if (c) adicionar([c]) }}>{existe ? 'Já na base' : '+ Adicionar como lead'}</button>
            <button className="btn" onClick={() => { const c = conta(); if (c) abrirConta(c) }}>Editar antes de salvar</button>
          </div>
        </section>
      )}
    </>
  )
}
