// Dados cadastrais públicos da Receita Federal via BrasilAPI (sem chave).
function autorizado(req: Request): boolean {
  const senha = process.env.APP_SENHA
  return !senha || req.headers.get('x-app-senha') === senha
}

interface RespostaCNPJ {
  cnpj?: string
  razao_social?: string
  nome_fantasia?: string
  descricao_situacao_cadastral?: string
  cnae_fiscal_descricao?: string
  porte?: string
  capital_social?: number
  ddd_telefone_1?: string
  ddd_telefone_2?: string
  email?: string | null
  logradouro?: string
  numero?: string
  complemento?: string
  bairro?: string
  municipio?: string
  uf?: string
  cep?: string
  data_inicio_atividade?: string
  qsa?: { nome_socio?: string; qualificacao_socio?: string }[]
}

const fone = (s?: string) => {
  const d = (s || '').replace(/\D/g, '')
  if (d.length < 10) return ''
  return `(${d.slice(0, 2)}) ${d.slice(2, -4)}-${d.slice(-4)}`
}

export async function GET(req: Request): Promise<Response> {
  if (!autorizado(req)) return Response.json({ erro: 'Senha de acesso inválida' }, { status: 401 })
  const cnpj = (new URL(req.url).searchParams.get('cnpj') || '').replace(/\D/g, '')
  if (cnpj.length !== 14) return Response.json({ erro: 'CNPJ deve ter 14 dígitos' }, { status: 400 })
  try {
    // A BrasilAPI recusa o identificador padrão do Node.
    const r = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${cnpj}`, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; ProspeccaoMTAT/1.0)' } })
    if (r.status === 404) return Response.json({ erro: 'CNPJ não encontrado' }, { status: 404 })
    if (!r.ok) return Response.json({ erro: `BrasilAPI respondeu ${r.status}` }, { status: 502 })
    const d = (await r.json()) as RespostaCNPJ
    return Response.json({
      cnpj,
      razaoSocial: d.razao_social ?? '',
      nomeFantasia: d.nome_fantasia ?? '',
      situacao: d.descricao_situacao_cadastral ?? '',
      atividade: d.cnae_fiscal_descricao ?? '',
      porte: d.porte ?? '',
      capitalSocial: d.capital_social ?? null,
      telefones: [fone(d.ddd_telefone_1), fone(d.ddd_telefone_2)].filter(Boolean),
      email: (d.email || '').toLowerCase(),
      endereco: [d.logradouro, d.numero, d.complemento, d.bairro].filter(Boolean).join(', '),
      municipio: d.municipio ?? '',
      uf: d.uf ?? '',
      cep: d.cep ?? '',
      abertura: d.data_inicio_atividade ?? '',
      socios: (d.qsa ?? []).map((s) => ({ nome: s.nome_socio ?? '', qualificacao: s.qualificacao_socio ?? '' })),
    })
  } catch (e) {
    return Response.json({ erro: 'Falha ao consultar o CNPJ: ' + (e as Error).message }, { status: 502 })
  }
}
