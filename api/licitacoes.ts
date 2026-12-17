// Busca editais no PNCP (Portal Nacional de Contratações Públicas) - API pública, sem chave.
function autorizado(req: Request): boolean {
  const senha = process.env.APP_SENHA
  return !senha || req.headers.get('x-app-senha') === senha
}

interface ItemPNCP {
  title?: string
  description?: string
  orgao_nome?: string
  orgao_cnpj?: string
  unidade_nome?: string
  municipio_nome?: string
  uf?: string
  modalidade_licitacao_nome?: string
  data_publicacao_pncp?: string
  data_fim_vigencia?: string
  valor_global?: number | null
  valor_total_estimado?: number | string | null
  data_fim_recebimento_propostas?: string
  item_url?: string
  situacao_nome?: string
}

export async function GET(req: Request): Promise<Response> {
  if (!autorizado(req)) return Response.json({ erro: 'Senha de acesso inválida' }, { status: 401 })
  const u = new URL(req.url)
  const q = (u.searchParams.get('q') || '').trim()
  if (!q) return Response.json({ erro: 'Informe a palavra-chave' }, { status: 400 })
  const uf = (u.searchParams.get('uf') || '').trim().toUpperCase()
  const pagina = Math.max(1, Number(u.searchParams.get('pagina')) || 1)
  const status = u.searchParams.get('status') || 'recebendo_proposta'

  const busca = new URL('https://pncp.gov.br/api/search/')
  busca.searchParams.set('q', q)
  busca.searchParams.set('tipos_documento', 'edital')
  busca.searchParams.set('ordenacao', '-data')
  busca.searchParams.set('pagina', String(pagina))
  busca.searchParams.set('tam_pagina', '20')
  if (status !== 'todos') busca.searchParams.set('status', status)
  if (uf) busca.searchParams.set('ufs', uf)

  try {
    // A busca do PNCP às vezes fecha a conexão sem resposta: tenta 3 vezes e,
    // se não der, varre os editais abertos pelo serviço de consulta.
    let r: Response | null = null
    for (let tentativa = 0; tentativa < 3 && !r; tentativa++) {
      try {
        const resp = await fetch(busca, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(12000) })
        if (resp.ok) r = resp
      } catch {
        /* tenta de novo */
      }
      if (!r) await new Promise((ok) => setTimeout(ok, 500 * (tentativa + 1)))
    }
    if (!r) {
      if (status === 'todos') return Response.json({ erro: 'O PNCP não respondeu. Tente de novo em instantes.' }, { status: 502 })
      return Response.json(await porConsulta(q, uf, pagina))
    }
    const dados = (await r.json()) as { items?: ItemPNCP[]; total?: number }
    const itens = (dados.items ?? []).map((i) => ({
      titulo: i.title ?? '',
      objeto: i.description ?? '',
      orgao: i.orgao_nome ?? '',
      cnpj: i.orgao_cnpj ?? '',
      unidade: i.unidade_nome ?? '',
      municipio: i.municipio_nome ?? '',
      uf: i.uf ?? '',
      modalidade: i.modalidade_licitacao_nome ?? '',
      publicacao: (i.data_publicacao_pncp ?? '').slice(0, 10),
      encerramento: (i.data_fim_recebimento_propostas || i.data_fim_vigencia || '').slice(0, 10),
      valor: i.valor_global ?? (Number(i.valor_total_estimado) || null),
      situacao: i.situacao_nome ?? '',
      url: i.item_url ? `https://pncp.gov.br/app${i.item_url.replace(/^\/compras/, '/editais')}` : '',
    }))
    return Response.json({ total: dados.total ?? itens.length, itens })
  } catch (e) {
    return Response.json({ erro: 'Falha ao consultar o PNCP: ' + (e as Error).message }, { status: 502 })
  }
}

// ---- Reserva: serviço de consulta do PNCP (contratações com proposta aberta) ----

interface ContratacaoPNCP {
  anoCompra?: number
  sequencialCompra?: number
  numeroCompra?: string
  modalidadeNome?: string
  objetoCompra?: string
  dataPublicacaoPncp?: string
  dataEncerramentoProposta?: string
  valorTotalEstimado?: number | null
  situacaoCompraNome?: string
  orgaoEntidade?: { cnpj?: string; razaoSocial?: string }
  unidadeOrgao?: { nomeUnidade?: string; municipioNome?: string; ufSigla?: string }
}

const semAcento = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

async function paginaConsulta(uf: string, pagina: number): Promise<{ data: ContratacaoPNCP[]; totalPaginas: number }> {
  const u = new URL('https://pncp.gov.br/api/consulta/v1/contratacoes/proposta')
  const fim = new Date()
  fim.setFullYear(fim.getFullYear() + 1)
  u.searchParams.set('dataFinal', fim.toISOString().slice(0, 10).replace(/-/g, ''))
  if (uf) u.searchParams.set('uf', uf)
  u.searchParams.set('pagina', String(pagina))
  u.searchParams.set('tamanhoPagina', '50')
  for (let t = 0; t < 2; t++) {
    try {
      const r = await fetch(u, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(20000) })
      if (r.status === 204) return { data: [], totalPaginas: 0 }
      if (r.ok) return (await r.json()) as { data: ContratacaoPNCP[]; totalPaginas: number }
    } catch {
      /* tenta de novo */
    }
  }
  return { data: [], totalPaginas: 0 }
}

async function porConsulta(q: string, uf: string, pagina: number) {
  const primeira = await paginaConsulta(uf, 1)
  const total = Math.min(primeira.totalPaginas, 20)
  const resto = await Promise.all(Array.from({ length: Math.max(0, total - 1) }, (_, i) => paginaConsulta(uf, i + 2)))
  const termos = semAcento(q).split(/\s+/).filter((t) => t.length > 2)
  const achados = [primeira, ...resto]
    .flatMap((p) => p.data)
    .filter((c) => {
      const texto = semAcento(`${c.objetoCompra ?? ''} ${c.unidadeOrgao?.nomeUnidade ?? ''}`)
      return termos.every((t) => texto.includes(t.replace(/(oes|ao|s)$/, '')))
    })
    .sort((a, b) => (b.dataPublicacaoPncp ?? '').localeCompare(a.dataPublicacaoPncp ?? ''))
  const itens = achados.slice((pagina - 1) * 20, pagina * 20).map((c) => {
    const cnpj = c.orgaoEntidade?.cnpj ?? ''
    return {
      titulo: `${c.modalidadeNome ?? 'Contratação'} nº ${c.numeroCompra ?? ''}/${c.anoCompra ?? ''}`,
      objeto: c.objetoCompra ?? '',
      orgao: c.orgaoEntidade?.razaoSocial ?? '',
      cnpj,
      unidade: c.unidadeOrgao?.nomeUnidade ?? '',
      municipio: c.unidadeOrgao?.municipioNome ?? '',
      uf: c.unidadeOrgao?.ufSigla ?? '',
      modalidade: c.modalidadeNome ?? '',
      publicacao: (c.dataPublicacaoPncp ?? '').slice(0, 10),
      encerramento: (c.dataEncerramentoProposta ?? '').slice(0, 10),
      valor: c.valorTotalEstimado ?? null,
      situacao: c.situacaoCompraNome ?? '',
      url: cnpj && c.anoCompra && c.sequencialCompra ? `https://pncp.gov.br/app/editais/${cnpj}/${c.anoCompra}/${c.sequencialCompra}` : '',
    }
  })
  return { total: achados.length, itens, reserva: true, parcial: primeira.totalPaginas > 20 }
}
