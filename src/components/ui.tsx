import { useEffect, useState, type ReactNode } from 'react'
import type { Classe, Conta } from '../types'
import { classe, pontuacao } from '../store'

export function Modal({ titulo, onFechar, children, largo }: { titulo: string; onFechar: () => void; children: ReactNode; largo?: boolean }) {
  useEffect(() => {
    const f = (ev: KeyboardEvent) => ev.key === 'Escape' && onFechar()
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [onFechar])
  return (
    <div className="modal-fundo" onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
      <div className={'modal' + (largo ? ' largo' : '')} role="dialog" aria-label={titulo}>
        <div className="modal-cab">
          <h2>{titulo}</h2>
          <button className="btn-icone" onClick={onFechar} aria-label="Fechar">✕</button>
        </div>
        <div className="modal-corpo">{children}</div>
      </div>
    </div>
  )
}

export function Campo({ label, children, largo }: { label: string; children: ReactNode; largo?: boolean }) {
  return (
    <label className={'campo' + (largo ? ' largo' : '')}>
      <span>{label}</span>
      {children}
    </label>
  )
}

export function SeloClasse({ c }: { c: Classe }) {
  return <span className={`selo classe-${c}`} title={`Classe ${c}`}>{c}</span>
}

export function SeloPontos({ conta }: { conta: Conta }) {
  const p = pontuacao(conta)
  return (
    <span className={'pontos' + (p >= 7 ? ' alto' : '')} title="Pontuação de qualificação (comece por ≥ 7)">
      {p} pts
    </span>
  )
}

export function Qualif({ conta }: { conta: Conta }) {
  return (
    <span className="qualif">
      <SeloClasse c={classe(conta)} />
      <SeloPontos conta={conta} />
    </span>
  )
}

export function BotaoCopiar({ texto, rotulo = 'Copiar' }: { texto: string; rotulo?: string }) {
  const [ok, setOk] = useState(false)
  return (
    <button
      className="btn"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(texto)
        } catch {
          const t = document.createElement('textarea')
          t.value = texto
          document.body.appendChild(t)
          t.select()
          document.execCommand('copy')
          t.remove()
        }
        setOk(true)
        setTimeout(() => setOk(false), 1500)
      }}
    >
      {ok ? 'Copiado ✓' : rotulo}
    </button>
  )
}

export function Barra({ valor, meta }: { valor: number; meta: number }) {
  const pct = meta > 0 ? Math.min(100, Math.round((valor / meta) * 100)) : 0
  return (
    <div className="barra" aria-label={`${valor} de ${meta}`}>
      <div className={'barra-preench' + (pct >= 100 ? ' ok' : '')} style={{ width: pct + '%' }} />
    </div>
  )
}

export const linkGoogle = (q: string, noticias = false) =>
  `https://www.google.com/search?q=${encodeURIComponent(q)}${noticias ? '&tbm=nws' : ''}`
export const linkLinkedin = (q: string) => `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(q)}`
export const linkPNCP = (q: string) => `https://pncp.gov.br/app/editais?q=${encodeURIComponent(q)}&status=recebendo_proposta&pagina=1`
export const soDigitos = (s: string) => s.replace(/\D/g, '')
export const linkWhats = (tel: string, texto: string) => {
  let d = soDigitos(tel)
  if (d && !d.startsWith('55')) d = '55' + d
  return `https://wa.me/${d}?text=${encodeURIComponent(texto)}`
}
