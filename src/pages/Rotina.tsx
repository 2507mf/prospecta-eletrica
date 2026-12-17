import type { Estado } from '../types'
import { ROTINA, KIT } from '../data/catalogo'
import { semanaChave, type Atualizar } from '../store'

export function Rotina({ estado, atualizar }: { estado: Estado; atualizar: Atualizar }) {
  const sem = semanaChave()
  const chave = (dia: string, item: string) => `${sem}|${dia}|${item}`
  const total = ROTINA.reduce((s, d) => s + d.itens.length, 0)
  const feitos = ROTINA.reduce((s, d) => s + d.itens.filter((i) => estado.rotina[chave(d.dia, i)]).length, 0)
  const alt = (k: string) => atualizar((e) => ({ ...e, rotina: { ...e.rotina, [k]: !e.rotina[k] } }))
  const hojeIdx = new Date().getDay() - 1 // 0 = segunda

  return (
    <div className="pagina">
      <header className="pag-cab">
        <div>
          <h1>Rotina semanal</h1>
          <p className="muted">Semana {sem} · {feitos} de {total} itens concluídos. A lista recomeça toda segunda-feira.</p>
        </div>
      </header>
      <div className="semana">
        {ROTINA.map((d, idx) => (
          <section key={d.dia} className={'painel dia' + (idx === hojeIdx ? ' hoje' : '')}>
            <h2>{d.dia}{idx === hojeIdx && <span className="tag">hoje</span>}</h2>
            {d.itens.map((i) => (
              <label key={i} className="check">
                <input type="checkbox" checked={!!estado.rotina[chave(d.dia, i)]} onChange={() => alt(chave(d.dia, i))} /> {i}
              </label>
            ))}
          </section>
        ))}
      </div>
      <section className="painel">
        <h2>Primeiro passo recomendado</h2>
        <p>Monte uma lista de <b>30 contas-alvo</b>: 10 mineradoras e metalúrgicas, 5 empresas de alimentos, 5 do agronegócio, 5 data centers e 5 EPCistas ou construtoras industriais — classificando cada uma por projeto, localização, contato técnico e próxima ação. A lista inicial do sistema já traz esse ponto de partida para o Pará.</p>
      </section>
    </div>
  )
}

export function Kit({ estado, atualizar }: { estado: Estado; atualizar: Atualizar }) {
  const feitos = KIT.filter((k) => estado.kit[k]).length
  return (
    <div className="pagina">
      <header className="pag-cab">
        <div>
          <h1>Kit comercial</h1>
          <p className="muted">{feitos} de {KIT.length} itens prontos. Curto e técnico.</p>
        </div>
      </header>
      <section className="painel">
        {KIT.map((k) => (
          <label key={k} className="check grande">
            <input type="checkbox" checked={!!estado.kit[k]} onChange={() => atualizar((e) => ({ ...e, kit: { ...e.kit, [k]: !e.kit[k] } }))} /> {k}
          </label>
        ))}
      </section>
      <section className="painel">
        <h2>Apresentação comercial</h2>
        <p className="destaque">“{estado.perfil.pitch}”</p>
        <p className="destaque">“Somos fornecedores de transformadores Romagnole e oferecemos uma solução completa para instalações industriais: levantamento da necessidade, especificação, fornecimento, montagem, instalação, testes, comissionamento e suporte pós-venda.”</p>
        <h3>Três frentes da oferta</h3>
        <ul className="lista-simples">
          <li><b>Fornecimento:</b> transformadores, reguladores, cubículos, painéis e componentes</li>
          <li><b>Serviços:</b> montagem, instalação, testes, comissionamento e manutenção</li>
          <li><b>Projetos:</b> novas subestações, expansão de carga, substituição e modernização</li>
        </ul>
      </section>
    </div>
  )
}
