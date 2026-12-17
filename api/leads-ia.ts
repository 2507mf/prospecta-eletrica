// Gera uma lista de leads pesquisando a web com a Claude (requer ANTHROPIC_API_KEY na Vercel).
import Anthropic from '@anthropic-ai/sdk'

function autorizado(req: Request): boolean {
  const senha = process.env.APP_SENHA
  return !senha || req.headers.get('x-app-senha') === senha
}

const SEGMENTOS = [
  'Mineração e metalurgia', 'Data centers', 'Óleo, gás e combustíveis', 'Frigoríficos e alimentos', 'Agronegócio',
  'Papel, celulose e siderurgia', 'Obras públicas e saneamento', 'Construtoras e EPCistas', 'Energia e concessionárias',
]
const NECESSIDADES = [
  'Transformador de força', 'Transformador de distribuição', 'Transformador a seco', 'Subestação abrigada', 'Subestação compacta',
  'Subestação blindada', 'Regulador de tensão', 'Painéis/cubículos MT', 'Proteção e medição', 'Montagem e instalação',
  'Testes e comissionamento', 'Manutenção/retrofit', 'Projeto/estudos elétricos', 'Turnkey completo',
]

const texto = { type: 'string' } as const
const ESQUEMA_LEAD = {
  type: 'object',
  additionalProperties: false,
  required: [
    'empresa', 'unidade', 'municipio', 'uf', 'segmento', 'cnpj', 'site', 'telefone', 'email', 'sinal', 'dataSinal',
    'necessidades', 'portalFornecedor', 'contratacao', 'contatos', 'cargosAlvo', 'fontes', 'projetoAnunciado',
    'expansaoConfirmada', 'cadastrandoFornecedores', 'potencial', 'justificativa',
  ],
  properties: {
    empresa: { ...texto, description: 'Nome da empresa ou grupo' },
    unidade: { ...texto, description: 'Unidade, planta, mina, terminal ou obra' },
    municipio: texto,
    uf: { ...texto, description: 'Sigla do estado' },
    segmento: { type: 'string', enum: SEGMENTOS },
    cnpj: { ...texto, description: 'CNPJ da unidade ou matriz se encontrado; senão vazio' },
    site: { ...texto, description: 'Site oficial (domínio), se encontrado' },
    telefone: { ...texto, description: 'Telefone institucional publicado; senão vazio' },
    email: { ...texto, description: 'E-mail institucional publicado (comercial, suprimentos, contato); senão vazio' },
    sinal: { ...texto, description: 'Projeto, expansão, licitação ou investimento encontrado que indica necessidade elétrica' },
    dataSinal: { ...texto, description: 'Data ou ano do sinal (AAAA-MM-DD, AAAA-MM ou AAAA)' },
    necessidades: { type: 'array', items: { type: 'string', enum: NECESSIDADES } },
    portalFornecedor: { ...texto, description: 'URL do portal ou canal de cadastro de fornecedores, se encontrado' },
    contratacao: { type: 'string', enum: ['Direta', 'Via EPCista', 'A descobrir'] },
    contatos: {
      type: 'array',
      description: 'Somente pessoas citadas publicamente nas fontes (gestores, diretores, responsáveis por projeto). Nunca invente.',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['nome', 'cargo', 'fonte'],
        properties: { nome: texto, cargo: texto, fonte: { ...texto, description: 'URL onde a pessoa foi citada' } },
      },
    },
    cargosAlvo: { type: 'array', items: texto, description: 'Cargos a procurar nesta conta' },
    fontes: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['titulo', 'url'],
        properties: { titulo: texto, url: texto },
      },
    },
    projetoAnunciado: { type: 'boolean', description: 'Há projeto ou licitação já anunciado' },
    expansaoConfirmada: { type: 'boolean', description: 'Há expansão confirmada por fonte confiável' },
    cadastrandoFornecedores: { type: 'boolean', description: 'A empresa mantém cadastro de fornecedores aberto' },
    potencial: { type: 'string', enum: ['Alto', 'Médio', 'Baixo'] },
    justificativa: { ...texto, description: 'Por que esta empresa compraria agora, em uma ou duas frases' },
  },
}

const SISTEMA = `Você é um analista de inteligência comercial B2B de uma empresa que fornece transformadores (linha Romagnole), subestações abrigadas e blindadas, reguladores de tensão, painéis de média tensão e serviços de montagem eletromecânica, instalação, testes e comissionamento.

Sua tarefa é pesquisar na web e montar uma lista de leads qualificados: empresas com demanda provável por esses produtos e serviços, de preferência com um sinal concreto e recente (últimos 24 meses), como nova planta, expansão, aumento de carga, licenciamento ambiental, licitação, contratação de EPC, modernização de subestação ou novo data center.

Regras:
- Use somente informações encontradas nas buscas. Nunca invente telefones, e-mails, CNPJs, nomes de pessoas ou projetos. Se não encontrar, deixe o campo vazio ("") ou a lista vazia.
- Contatos de pessoas: apenas nomes e cargos citados publicamente em fontes (notícias, comunicados, sites oficiais), com a URL da fonte.
- Telefone e e-mail: apenas canais institucionais publicados (contato, comercial, suprimentos, fornecedores).
- Cada lead deve ter ao menos uma fonte com URL real dos resultados de busca.
- Prefira unidades específicas (mina, planta, terminal) a grupos genéricos.
- Inclua EPCistas e construtoras contratadas para as obras quando aparecerem nas fontes.
- Ao terminar a pesquisa, chame a ferramenta entregar_leads uma única vez com a lista completa. Escreva tudo em português.`

const FERRAMENTA_ENTREGA = {
  name: 'entregar_leads',
  description: 'Entrega a lista final de leads pesquisados. Chame uma única vez, ao final da pesquisa.',
  strict: true,
  input_schema: {
    type: 'object' as const,
    additionalProperties: false,
    required: ['leads', 'resumo'],
    properties: {
      leads: { type: 'array', items: ESQUEMA_LEAD },
      resumo: { type: 'string', description: 'Resumo curto do que foi encontrado e das buscas feitas' },
    },
  },
}

interface Pedido {
  segmentos?: string[]
  regiao?: string
  quantidade?: number
  foco?: string
  excluir?: string[]
}


export async function POST(req: Request): Promise<Response> {
  if (!autorizado(req)) return Response.json({ erro: 'Senha de acesso inválida' }, { status: 401 })
  if (!process.env.ANTHROPIC_API_KEY)
    return Response.json({ erro: 'Busca com IA não configurada: cadastre ANTHROPIC_API_KEY na Vercel.' }, { status: 501 })

  let p: Pedido
  try {
    p = (await req.json()) as Pedido
  } catch {
    return Response.json({ erro: 'Pedido inválido' }, { status: 400 })
  }
  const regiao = (p.regiao || 'Estado do Pará').slice(0, 120)
  const qtd = Math.min(15, Math.max(3, Number(p.quantidade) || 8))
  const segmentos = (p.segmentos ?? []).filter((s) => SEGMENTOS.includes(s))
  const foco = (p.foco || '').slice(0, 500)
  const excluir = (p.excluir ?? []).slice(0, 150).map((s) => String(s).slice(0, 120))

  const pedido = [
    `Região: ${regiao}.`,
    `Segmentos: ${segmentos.length ? segmentos.join(', ') : 'todos os segmentos com alto consumo de energia'}.`,
    `Quantidade desejada: até ${qtd} leads, priorizando os sinais mais fortes e recentes.`,
    foco ? `Foco adicional: ${foco}` : '',
    excluir.length ? `Já estão na base (não repita a mesma unidade): ${excluir.join('; ')}.` : '',
  ].filter(Boolean).join('\n')

  const client = new Anthropic()
  const tools: Anthropic.Beta.BetaToolUnion[] = [
    {
      type: 'web_search_20260318',
      name: 'web_search',
      max_uses: 15,
      user_location: { type: 'approximate', country: 'BR', region: regiao.includes('Pará') ? 'Pará' : undefined, timezone: 'America/Belem' },
    },
    FERRAMENTA_ENTREGA,
  ]
  const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: 'user', content: pedido }]
  const uso = { entrada: 0, saida: 0, buscas: 0 }
  let container: string | undefined

  try {
    for (let rodada = 0; rodada < 8; rodada++) {
      // Streaming evita o limite de tempo de requisições longas; só usamos a mensagem final.
      const r = await client.beta.messages.stream({
        model: 'claude-opus-5-5',
        max_tokens: 32000,
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        output_config: { effort: 'medium' },
        system: SISTEMA,
        tools,
        messages,
        ...(container ? { container } : {}),
      }).finalMessage()
      uso.entrada += r.usage.input_tokens + (r.usage.cache_read_input_tokens ?? 0) + (r.usage.cache_creation_input_tokens ?? 0)
      uso.saida += r.usage.output_tokens
      uso.buscas += r.usage.server_tool_use?.web_search_requests ?? 0
      if (r.container?.id) container = r.container.id

      if (r.stop_reason === 'refusal') return Response.json({ erro: 'A IA recusou a pesquisa. Ajuste o pedido e tente de novo.' }, { status: 422 })

      const entrega = r.content.find((b) => b.type === 'tool_use' && b.name === 'entregar_leads')
      if (entrega && entrega.type === 'tool_use') {
        const dados = entrega.input as { leads?: unknown[]; resumo?: string }
        if (!Array.isArray(dados.leads)) return Response.json({ erro: 'Resposta da IA incompleta. Tente novamente.' }, { status: 502 })
        return Response.json({ leads: dados.leads, resumo: dados.resumo ?? '', uso })
      }
      if (r.stop_reason === 'max_tokens') return Response.json({ erro: 'A resposta ficou longa demais. Peça menos leads.' }, { status: 502 })

      messages.push({ role: 'assistant', content: r.content })
      // pause_turn: o servidor retoma a pesquisa sozinho. end_turn sem entrega: pede a entrega.
      if (r.stop_reason !== 'pause_turn') {
        messages.push({ role: 'user', content: 'Entregue agora o resultado chamando a ferramenta entregar_leads.' })
      }
    }
    return Response.json({ erro: 'A pesquisa não terminou a tempo. Tente com menos leads ou um foco mais específico.' }, { status: 504 })
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) return Response.json({ erro: 'Chave ANTHROPIC_API_KEY inválida.' }, { status: 502 })
    if (e instanceof Anthropic.RateLimitError) return Response.json({ erro: 'Limite de uso da IA atingido. Aguarde e tente de novo.' }, { status: 429 })
    if (e instanceof Anthropic.APIError) return Response.json({ erro: `Erro da IA (${e.status}): ${e.message}` }, { status: 502 })
    return Response.json({ erro: 'Falha na pesquisa: ' + (e as Error).message }, { status: 502 })
  }
}
