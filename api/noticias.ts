// Notícias de investimentos e expansões (Google Notícias - RSS público, sem chave).
function autorizado(req: Request): boolean {
  const senha = process.env.APP_SENHA
  return !senha || req.headers.get('x-app-senha') === senha
}

const decodificar = (s: string) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .trim()

const tag = (bloco: string, nome: string) => {
  const m = bloco.match(new RegExp(`<${nome}[^>]*>([\\s\\S]*?)</${nome}>`))
  return m ? decodificar(m[1]) : ''
}

export async function GET(req: Request): Promise<Response> {
  if (!autorizado(req)) return Response.json({ erro: 'Senha de acesso inválida' }, { status: 401 })
  const q = (new URL(req.url).searchParams.get('q') || '').trim()
  if (!q) return Response.json({ erro: 'Informe o termo de busca' }, { status: 400 })
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(q + ' when:1y')}&hl=pt-BR&gl=BR&ceid=BR:pt-419`
  try {
    let r = await fetch(url)
    if (r.status === 429) {
      await new Promise((ok) => setTimeout(ok, 1200))
      r = await fetch(url)
    }
    if (!r.ok) return Response.json({ erro: `Google Notícias respondeu ${r.status}` }, { status: 502 })
    const xml = await r.text()
    const itens = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 40).map(([, b]) => {
      const fonte = tag(b, 'source')
      let titulo = tag(b, 'title')
      if (fonte && titulo.endsWith(' - ' + fonte)) titulo = titulo.slice(0, -(fonte.length + 3))
      const data = new Date(tag(b, 'pubDate'))
      return {
        titulo,
        url: tag(b, 'link'),
        fonte,
        data: isNaN(data.getTime()) ? '' : data.toISOString().slice(0, 10),
      }
    })
    itens.sort((a, b) => b.data.localeCompare(a.data))
    return Response.json({ itens })
  } catch (e) {
    return Response.json({ erro: 'Falha ao buscar notícias: ' + (e as Error).message }, { status: 502 })
  }
}
