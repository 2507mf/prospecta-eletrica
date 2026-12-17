// Decisores e e-mails corporativos por domínio da empresa (Hunter.io - requer HUNTER_API_KEY).
function autorizado(req: Request): boolean {
  const senha = process.env.APP_SENHA
  return !senha || req.headers.get('x-app-senha') === senha
}

interface EmailHunter {
  value?: string
  first_name?: string | null
  last_name?: string | null
  position?: string | null
  department?: string | null
  seniority?: string | null
  linkedin?: string | null
  phone_number?: string | null
  confidence?: number
}

// Cargos que normalmente criam ou aprovam a demanda de transformadores e subestações
const RELEVANTE = /engenh|engineer|manuten|mainten|el[eé]tric|electric|suprim|compra|procure|purchas|supply|projet|project|capex|utilidad|utilit|implanta|infraestr|infrastructure|opera[cç]|operations|planta|plant|industrial|diretor|director|gerente|manager|coordena/i

export async function GET(req: Request): Promise<Response> {
  if (!autorizado(req)) return Response.json({ erro: 'Senha de acesso inválida' }, { status: 401 })
  const chave = process.env.HUNTER_API_KEY
  if (!chave) return Response.json({ erro: 'Integração não configurada: cadastre HUNTER_API_KEY na Vercel.' }, { status: 501 })
  const p = new URL(req.url).searchParams
  const dominio = (p.get('dominio') || '').trim().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0]
  const empresa = (p.get('empresa') || '').trim()
  if (!dominio && !empresa) return Response.json({ erro: 'Informe o site (domínio) ou o nome da empresa' }, { status: 400 })

  const url = new URL('https://api.hunter.io/v2/domain-search')
  if (dominio) url.searchParams.set('domain', dominio)
  else url.searchParams.set('company', empresa)
  url.searchParams.set('limit', '50')
  url.searchParams.set('api_key', chave)
  try {
    const r = await fetch(url)
    const d = (await r.json()) as { data?: { domain?: string; organization?: string; emails?: EmailHunter[] }; errors?: { details?: string }[] }
    if (!r.ok) return Response.json({ erro: d.errors?.[0]?.details || `Hunter respondeu ${r.status}` }, { status: 502 })
    const contatos = (d.data?.emails ?? [])
      .filter((e) => e.value)
      .map((e) => ({
        nome: [e.first_name, e.last_name].filter(Boolean).join(' '),
        cargo: e.position ?? '',
        departamento: e.department ?? '',
        email: e.value ?? '',
        telefone: e.phone_number ?? '',
        linkedin: e.linkedin ?? '',
        confianca: e.confidence ?? 0,
        relevante: RELEVANTE.test(`${e.position ?? ''} ${e.department ?? ''}`),
      }))
      .sort((a, b) => Number(b.relevante) - Number(a.relevante) || b.confianca - a.confianca)
    return Response.json({ dominio: d.data?.domain ?? dominio, organizacao: d.data?.organization ?? '', contatos })
  } catch (e) {
    return Response.json({ erro: 'Falha ao consultar o Hunter: ' + (e as Error).message }, { status: 502 })
  }
}
