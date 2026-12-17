// Informa quais integrações estão configuradas na Vercel (sem expor as chaves).
export function GET(): Response {
  return Response.json({
    ia: !!process.env.ANTHROPIC_API_KEY,
    hunter: !!process.env.HUNTER_API_KEY,
    senha: !!process.env.APP_SENHA,
  })
}
