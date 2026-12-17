import { useState } from 'react'
import type { Estado } from '../types'
import { MODELOS } from '../data/modelos'
import { PERGUNTAS } from '../data/catalogo'
import { nomeConta, preencher } from '../store'
import { BotaoCopiar, Campo, linkWhats } from '../components/ui'

export function Abordagem({ estado }: { estado: Estado }) {
  const [modeloId, setModeloId] = useState(MODELOS[0].id)
  const [contaId, setContaId] = useState('')
  const [contatoId, setContatoId] = useState('')
  const modelo = MODELOS.find((m) => m.id === modeloId)!
  const conta = estado.contas.find((c) => c.id === contaId)
  const contato = conta?.contatos.find((c) => c.id === contatoId)
  const p = estado.perfil

  const vars: Record<string, string> = {
    nome: contato?.nome.split(' ')[0] ?? '',
    empresa: conta?.empresa ?? '',
    unidade: conta?.unidade ?? '',
    local: conta ? [conta.unidade, conta.municipio].filter((x) => x && x !== 'A confirmar').join(', ') : '',
    projeto: conta?.projeto ?? '',
    meuNome: p.nome,
    meuCargo: p.cargo,
    minhaEmpresa: p.empresa,
    meuTelefone: p.telefone,
    meuEmail: p.email,
  }
  const [corpoEditado, setCorpoEditado] = useState<string | null>(null)
  const corpo = corpoEditado ?? preencher(modelo.corpo, vars)
  const assunto = modelo.assunto ? preencher(modelo.assunto, vars) : ''
  const pendentes = Array.from(new Set((assunto + corpo).match(/\{\w+\}/g) ?? []))

  const reset = () => setCorpoEditado(null)

  return (
    <div className="pagina">
      <header className="pag-cab">
        <div>
          <h1>Modelos de abordagem</h1>
          <p className="muted">Não comece com um catálogo: comece com uma hipótese de necessidade (expansão, modernização, confiabilidade, substituição ou qualidade de energia).</p>
        </div>
      </header>

      <div className="grade-2 assimetrica">
        <section className="painel">
          <div className="form-grade">
            <Campo label="Modelo" largo>
              <select value={modeloId} onChange={(e) => { setModeloId(e.target.value); reset() }}>
                {MODELOS.map((m) => <option key={m.id} value={m.id}>{m.canal} — {m.titulo}</option>)}
              </select>
            </Campo>
            <Campo label="Conta">
              <select value={contaId} onChange={(e) => { setContaId(e.target.value); setContatoId(''); reset() }}>
                <option value="">(sem conta)</option>
                {[...estado.contas].sort((a, b) => a.empresa.localeCompare(b.empresa)).map((c) => <option key={c.id} value={c.id}>{nomeConta(c)}</option>)}
              </select>
            </Campo>
            <Campo label="Contato">
              <select value={contatoId} onChange={(e) => { setContatoId(e.target.value); reset() }} disabled={!conta}>
                <option value="">(sem contato)</option>
                {conta?.contatos.map((c) => <option key={c.id} value={c.id}>{c.nome} – {c.cargo}</option>)}
              </select>
            </Campo>
          </div>

          {assunto && (
            <div className="assunto"><b>Assunto:</b> {assunto} <BotaoCopiar texto={assunto} rotulo="Copiar assunto" /></div>
          )}
          <textarea className="mensagem" rows={16} value={corpo} onChange={(e) => setCorpoEditado(e.target.value)} />
          {pendentes.length > 0 && (
            <p className="aviso pequeno">Campos a completar: {pendentes.join(', ')} — selecione conta/contato, preencha o projeto na conta ou seu perfil em Configurações, ou edite o texto.</p>
          )}
          <div className="linha-acoes">
            <BotaoCopiar texto={corpo} rotulo="Copiar mensagem" />
            {modelo.canal === 'E-mail' && (
              <a className="btn" href={`mailto:${contato?.email ?? ''}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`}>Abrir no e-mail</a>
            )}
            {(modelo.canal === 'WhatsApp' || modelo.canal === 'Ligação') && contato?.telefone && (
              <a className="btn" href={linkWhats(contato.telefone, corpo)} target="_blank" rel="noreferrer">Abrir no WhatsApp</a>
            )}
            {contato?.telefone && <a className="btn" href={`tel:${contato.telefone}`}>Ligar</a>}
            {corpoEditado !== null && <button className="btn" onClick={reset}>Desfazer edição</button>}
          </div>
        </section>

        <section className="painel">
          <h2>Perguntas de diagnóstico</h2>
          <p className="muted pequeno">Evite perguntar só se querem orçamento. O resultado esperado pode ser uma data, um projeto, um responsável ou a EPCista contratada.</p>
          <ol className="perguntas">{PERGUNTAS.map((q) => <li key={q}>{q}</li>)}</ol>
          <h2>Cadeia indireta</h2>
          <p className="destaque pequeno">“A contratação elétrica será realizada diretamente pela empresa ou por uma EPCista responsável pela obra?”</p>
          <h2>Mensagem central</h2>
          <p className="destaque pequeno">“Entregamos a solução elétrica completa, do levantamento técnico ao fornecimento, montagem, instalação, testes, energização e assistência pós-venda.”</p>
        </section>
      </div>
    </div>
  )
}
