import { useState } from 'react'
import type { Conta, Contato, Estado } from '../types'
import { CRITERIOS, NECESSIDADES, SEGMENTOS, SITUACOES, BUSCAS_EMPRESA, CARGOS } from '../data/catalogo'
import { uid } from '../data/seed'
import { classe, fmtData, gerarCadencia, hoje, pontuacao, sincronizarProxima, type Atualizar } from '../store'
import { Campo, Modal, Qualif, linkGoogle, linkLinkedin } from './ui'
import { InteracaoForm } from './InteracaoForm'

type Aba = 'dados' | 'qualif' | 'contatos' | 'historico' | 'pesquisa'

const AREAS: Contato['area'][] = ['Engenharia/Projetos', 'Manutenção elétrica', 'Operações/Utilidades', 'Suprimentos/Compras', 'Diretoria', 'EPC/Terceiro']

export function novaConta(): Conta {
  return {
    id: uid(), empresa: '', segmento: 'Mineração e metalurgia', unidade: '', municipio: '', uf: 'PA', projeto: '',
    necessidades: [], contratacao: 'A descobrir', epc: '', portal: '', portalStatus: 'Não iniciado', potencial: 'Médio',
    criterios: { projetoAnunciado: false, expansaoConfirmada: false, contatoTecnico: false, cadastrandoFornecedores: false, compatibilidade: true },
    situacao: 'Prospect', contatos: [], ultimoContato: '', proximaAcao: '', prazo: '', notas: '', criadoEm: hoje(), verificado: false,
  }
}

export function ContaEditor({ estado, atualizar, inicial, onFechar }: { estado: Estado; atualizar: Atualizar; inicial: Conta; onFechar: () => void }) {
  const salva = estado.contas.find((x) => x.id === inicial.id)
  const existe = !!salva
  const [rascunho, setRascunho] = useState<Conta>(inicial)
  const [aba, setAba] = useState<Aba>('dados')
  // Conta já salva: cada alteração vai direto para o estado (salvamento automático).
  // Conta nova: fica em rascunho até clicar em "Salvar".
  const c = salva ?? rascunho
  const set = <K extends keyof Conta>(k: K, v: Conta[K]) => {
    if (salva) atualizar((e) => ({ ...e, contas: e.contas.map((x) => (x.id === salva.id ? { ...x, [k]: v } : x)) }))
    else setRascunho((x) => ({ ...x, [k]: v }))
  }

  const salvar = () => {
    if (!c.empresa.trim()) {
      alert('Informe o nome da empresa.')
      return
    }
    if (!existe) atualizar((e) => ({ ...e, contas: [c, ...e.contas] }))
    onFechar()
  }

  const excluir = () => {
    if (!confirm(`Excluir a conta "${c.empresa}" e todo o seu histórico?`)) return
    atualizar((e) => ({
      ...e,
      contas: e.contas.filter((x) => x.id !== c.id),
      interacoes: e.interacoes.filter((x) => x.contaId !== c.id),
      tarefas: e.tarefas.filter((x) => x.contaId !== c.id),
    }))
    onFechar()
  }

  const interacoes = estado.interacoes.filter((i) => i.contaId === c.id).sort((a, b) => b.data.localeCompare(a.data))
  const tarefas = estado.tarefas.filter((t) => t.contaId === c.id).sort((a, b) => a.data.localeCompare(b.data))
  const local = [c.unidade, c.municipio].filter(Boolean).join(', ')

  return (
    <Modal titulo={existe ? c.empresa || 'Conta' : 'Nova conta'} onFechar={onFechar} largo>
      <div className="editor-topo">
        <Qualif conta={c} />
        {existe && <span className="muted pequeno">Alterações salvas automaticamente</span>}
        <span className="muted">Pontuação {pontuacao(c)} · Classe {classe(c)} · {c.situacao}</span>
      </div>
      <nav className="abas">
        {([
          ['dados', 'Dados'],
          ['qualif', 'Qualificação'],
          ['contatos', `Contatos (${c.contatos.length})`],
          ['historico', `Histórico (${interacoes.length})`],
          ['pesquisa', 'Pesquisar'],
        ] as [Aba, string][]).map(([k, r]) => (
          <button key={k} className={aba === k ? 'ativa' : ''} onClick={() => setAba(k)}>{r}</button>
        ))}
      </nav>

      {aba === 'dados' && (
        <div className="form-grade">
          <Campo label="Empresa / grupo"><input value={c.empresa} onChange={(e) => set('empresa', e.target.value)} autoFocus /></Campo>
          <Campo label="Segmento">
            <select value={c.segmento} onChange={(e) => set('segmento', e.target.value as Conta['segmento'])}>
              {SEGMENTOS.map((s) => <option key={s.nome}>{s.nome}</option>)}
            </select>
          </Campo>
          <Campo label="Unidade (mina, fábrica, terminal, obra)"><input value={c.unidade} onChange={(e) => set('unidade', e.target.value)} /></Campo>
          <Campo label="Município"><input value={c.municipio} onChange={(e) => set('municipio', e.target.value)} /></Campo>
          <Campo label="UF"><input value={c.uf} maxLength={2} onChange={(e) => set('uf', e.target.value.toUpperCase())} /></Campo>
          <Campo label="Potencial">
            <select value={c.potencial} onChange={(e) => set('potencial', e.target.value as Conta['potencial'])}>
              <option>Alto</option><option>Médio</option><option>Baixo</option>
            </select>
          </Campo>
          <Campo label="Projeto identificado" largo>
            <input value={c.projeto} onChange={(e) => set('projeto', e.target.value)} placeholder="Expansão, retrofit, nova instalação, licitação…" />
          </Campo>
          <div className="campo largo">
            <span>Necessidade provável</span>
            <div className="chips">
              {NECESSIDADES.map((n) => (
                <button key={n} type="button" className={'chip' + (c.necessidades.includes(n) ? ' on' : '')}
                  onClick={() => set('necessidades', c.necessidades.includes(n) ? c.necessidades.filter((x) => x !== n) : [...c.necessidades, n])}>
                  {n}
                </button>
              ))}
            </div>
          </div>
          <Campo label="Situação">
            <select value={c.situacao} onChange={(e) => set('situacao', e.target.value as Conta['situacao'])}>
              {SITUACOES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Campo>
          <Campo label="Contratação">
            <select value={c.contratacao} onChange={(e) => set('contratacao', e.target.value as Conta['contratacao'])}>
              <option>A descobrir</option><option>Direta</option><option>Via EPCista</option>
            </select>
          </Campo>
          <Campo label="EPCista / contratada"><input value={c.epc} onChange={(e) => set('epc', e.target.value)} /></Campo>
          <Campo label="Portal de fornecedor (endereço)"><input value={c.portal} onChange={(e) => set('portal', e.target.value)} placeholder="https://…" /></Campo>
          <Campo label="Situação do cadastro">
            <select value={c.portalStatus} onChange={(e) => set('portalStatus', e.target.value as Conta['portalStatus'])}>
              {['Não iniciado', 'Pré-cadastro enviado', 'Em análise', 'Cadastrado', 'Não se aplica'].map((s) => <option key={s}>{s}</option>)}
            </select>
          </Campo>
          <Campo label="Próxima ação"><input value={c.proximaAcao} onChange={(e) => set('proximaAcao', e.target.value)} placeholder="Ligação, visita, cadastro, proposta" /></Campo>
          <Campo label="Prazo"><input type="date" value={c.prazo} onChange={(e) => set('prazo', e.target.value)} /></Campo>
          <Campo label="Último contato"><input type="date" value={c.ultimoContato} onChange={(e) => set('ultimoContato', e.target.value)} /></Campo>
          <Campo label="Notas" largo><textarea rows={3} value={c.notas} onChange={(e) => set('notas', e.target.value)} /></Campo>
          <label className="check largo"><input type="checkbox" checked={c.verificado} onChange={(e) => set('verificado', e.target.checked)} /> Dados da conta verificados (unidade, município e projeto confirmados)</label>
        </div>
      )}

      {aba === 'qualif' && (
        <div>
          <p className="muted">Marque os sinais confirmados. Priorize contas com <b>7 pontos ou mais</b>.</p>
          <div className="lista-check">
            {CRITERIOS.map((k) => (
              <label key={k.chave} className="check grande">
                <input type="checkbox" checked={c.criterios[k.chave]} onChange={(e) => set('criterios', { ...c.criterios, [k.chave]: e.target.checked })} />
                <b>{k.pontos} pts</b> {k.label}
              </label>
            ))}
          </div>
          <div className="caixa">
            <b>Classe {classe(c)}</b> —{' '}
            {classe(c) === 'A' && 'projeto identificado, responsável encontrado e prazo conhecido. Dedique ~60% do tempo.'}
            {classe(c) === 'B' && 'empresa compatível e contato técnico encontrado, sem projeto confirmado (~30% do tempo).'}
            {classe(c) === 'C' && 'compatível, porém sem contato ou informação de investimento (~10% do tempo).'}
            <div className="muted pequeno">Para virar A: marque projeto anunciado ou expansão confirmada, tenha um contato técnico e defina o prazo da próxima ação.</div>
          </div>
        </div>
      )}

      {aba === 'contatos' && <Contatos c={c} set={set} />}

      {aba === 'historico' && (
        <div>
          {!existe && <p className="aviso">Salve a conta antes de registrar interações e tarefas.</p>}
          {existe && (
            <>
              <div className="linha-acoes">
                <button className="btn" onClick={() => {
                  atualizar((e) => sincronizarProxima({ ...e, tarefas: [...e.tarefas, ...gerarCadencia(c.id, hoje())] }, c.id))
                }}>Iniciar cadência de contatos (dia 1 → 90)</button>
              </div>
              <h3>Tarefas</h3>
              {tarefas.length === 0 && <p className="muted">Nenhuma tarefa. Inicie a cadência ou registre uma próxima ação.</p>}
              <ul className="tarefas">
                {tarefas.map((t) => (
                  <li key={t.id} className={t.feita ? 'feita' : t.data < hoje() ? 'atrasada' : ''}>
                    <label className="check">
                      <input type="checkbox" checked={t.feita} onChange={() => atualizar((e) => sincronizarProxima({ ...e, tarefas: e.tarefas.map((x) => (x.id === t.id ? { ...x, feita: !x.feita } : x)) }, c.id))} />
                      <span className="data">{fmtData(t.data)}</span> {t.titulo}
                    </label>
                    <button className="btn-icone" aria-label="Remover" onClick={() => atualizar((e) => ({ ...e, tarefas: e.tarefas.filter((x) => x.id !== t.id) }))}>✕</button>
                  </li>
                ))}
              </ul>
              <h3>Registrar interação</h3>
              <InteracaoForm estado={estado} atualizar={atualizar} contaId={c.id} />
              <h3>Histórico</h3>
              {interacoes.length === 0 && <p className="muted">Sem interações registradas.</p>}
              <ul className="historico">
                {interacoes.map((i) => (
                  <li key={i.id}>
                    <div><b>{fmtData(i.data)}</b> · {i.canal}{i.contato && ` · ${i.contato}`}{i.conversou && <span className="tag">conversa</span>}{i.pedidoOrcamento && <span className="tag verde">orçamento</span>}</div>
                    <div>{i.resumo}</div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      {aba === 'pesquisa' && (
        <div>
          <p className="muted">Procure sinais de investimento e os decisores. Os links abrem em nova aba.</p>
          <h3>Sinais de necessidade (Google)</h3>
          <div className="links">
            {BUSCAS_EMPRESA.map((b) => {
              const q = `"${c.empresa}" ${b} ${c.municipio && c.municipio !== 'A confirmar' ? c.municipio : 'Pará'}`
              return <a key={b} href={linkGoogle(q)} target="_blank" rel="noreferrer">{b}</a>
            })}
            <a href={linkGoogle(`"${c.empresa}" Pará investimento`, true)} target="_blank" rel="noreferrer">Notícias recentes</a>
          </div>
          <h3>Decisores (LinkedIn)</h3>
          <div className="links">
            {CARGOS.map((cargo) => (
              <a key={cargo} href={linkLinkedin(`${c.empresa} ${cargo}`)} target="_blank" rel="noreferrer">{cargo}</a>
            ))}
          </div>
          {local && <p className="muted pequeno">Unidade: {local}</p>}
        </div>
      )}

      <div className="modal-rodape">
        {existe && <button className="btn perigo" onClick={excluir}>Excluir</button>}
        <span className="espaco" />
        {!existe && <button className="btn" onClick={onFechar}>Cancelar</button>}
        <button className="btn primario" onClick={salvar}>{existe ? 'Concluir' : 'Salvar'}</button>
      </div>
    </Modal>
  )
}

function Contatos({ c, set }: { c: Conta; set: <K extends keyof Conta>(k: K, v: Conta[K]) => void }) {
  const vazio = (): Contato => ({ id: uid(), nome: '', cargo: '', area: 'Engenharia/Projetos', telefone: '', email: '', linkedin: '' })
  const upd = (id: string, campo: keyof Contato, v: string) => set('contatos', c.contatos.map((x) => (x.id === id ? { ...x, [campo]: v } : x)))
  return (
    <div>
      <p className="muted">Busque pelo menos um contato técnico (engenharia/manutenção) e um de compras em cada conta.</p>
      {c.contatos.map((x) => (
        <div key={x.id} className="contato-card">
          <div className="form-grade">
            <Campo label="Nome"><input value={x.nome} onChange={(e) => upd(x.id, 'nome', e.target.value)} /></Campo>
            <Campo label="Cargo"><input value={x.cargo} onChange={(e) => upd(x.id, 'cargo', e.target.value)} /></Campo>
            <Campo label="Área">
              <select value={x.area} onChange={(e) => upd(x.id, 'area', e.target.value)}>
                {AREAS.map((a) => <option key={a}>{a}</option>)}
              </select>
            </Campo>
            <Campo label="Telefone / WhatsApp"><input value={x.telefone} onChange={(e) => upd(x.id, 'telefone', e.target.value)} /></Campo>
            <Campo label="E-mail"><input type="email" value={x.email} onChange={(e) => upd(x.id, 'email', e.target.value)} /></Campo>
            <Campo label="LinkedIn"><input value={x.linkedin} onChange={(e) => upd(x.id, 'linkedin', e.target.value)} /></Campo>
          </div>
          <button className="btn perigo pequeno" onClick={() => set('contatos', c.contatos.filter((y) => y.id !== x.id))}>Remover contato</button>
        </div>
      ))}
      <button className="btn" onClick={() => set('contatos', [...c.contatos, vazio()])}>+ Adicionar contato</button>
    </div>
  )
}
