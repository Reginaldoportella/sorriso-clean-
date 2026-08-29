import { useState } from 'react'
import { CalendarBlank, List, X } from '@phosphor-icons/react'

import logoMark from '@/assets/brand/logo-mark-sorriso-clean.png'
import { Button } from '@/components/ui/button'

const navLinks = [
  { href: '#inicio', label: 'Início' },
  { href: '#sobre', label: 'Sobre' },
  { href: '#servicos', label: 'Serviços' },
  { href: '#depoimentos', label: 'Depoimentos' },
  { href: '#faq', label: 'Dúvidas' },
]

function Brand() {
  return (
    <a href="#inicio" className="flex items-center gap-2.5" aria-label="Sorriso Clean, início">
      <img src={logoMark} alt="" className="size-12 object-contain sm:size-16" aria-hidden="true" />
      <span className="leading-[0.95]">
        <span className="block text-lg font-bold tracking-tight text-white sm:text-2xl">Sorriso</span>
        <span className="block text-lg font-bold tracking-tight text-secondary sm:text-2xl">Clean</span>
      </span>
    </a>
  )
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-primary text-white shadow-sm">
      <div className="section-container flex h-20 items-center justify-between sm:h-24">
        <Brand />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegação principal">
          {navLinks.map((link) => (
            <Button key={link.href} variant="ghost" size="sm" className="text-white hover:bg-white/10 hover:text-secondary" asChild>
              <a href={link.href}>{link.label}</a>
            </Button>
          ))}
        </nav>

        <Button size="sm" variant="secondary" className="hidden rounded-full lg:inline-flex" asChild>
          <a href="#agendar"><CalendarBlank weight="bold" /> Agende sua avaliação</a>
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="text-white hover:bg-white/10 hover:text-white lg:hidden"
          aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X className="size-6" weight="bold" /> : <List className="size-6" weight="bold" />}
        </Button>
      </div>

      {menuOpen ? (
        <nav className="border-t border-white/10 bg-primary lg:hidden" aria-label="Navegação móvel">
          <div className="section-container flex flex-col gap-1 py-4">
            {navLinks.map((link) => (
              <Button key={link.href} variant="ghost" className="justify-start text-white hover:bg-white/10 hover:text-secondary" asChild>
                <a href={link.href} onClick={() => setMenuOpen(false)}>{link.label}</a>
              </Button>
            ))}
            <Button variant="secondary" className="mt-2" asChild>
              <a href="#agendar" onClick={() => setMenuOpen(false)}>Agende sua avaliação</a>
            </Button>
          </div>
        </nav>
      ) : null}
    </header>
  )
}
