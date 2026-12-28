import { Clock, EnvelopeSimple, InstagramLogo, MapPin, Phone, WhatsappLogo } from '@phosphor-icons/react'

import { phoneLabel, phoneUrl, whatsappUrl } from '@/lib/contact'
import logoMark from '@/assets/brand/logo-mark-sorriso-clean.png'
import { Button } from '@/components/ui/button'

const navigation = [
  { label: 'Serviços', href: '#servicos' },
  { label: 'Diferenciais', href: '#diferenciais' },
  { label: 'Sobre nós', href: '#sobre' },
  { label: 'Depoimentos', href: '#depoimentos' },
  { label: 'Perguntas frequentes', href: '#faq' },
]

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-primary text-white">
      <div className="section-container py-12 sm:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_1fr]">
          <div className="max-w-sm">
            <a href="#inicio" className="flex items-center gap-3" aria-label="Sorriso Clean, início">
              <img src={logoMark} alt="" className="size-14 object-contain" aria-hidden="true" />
              <span className="leading-none">
                <span className="block text-xl font-bold text-white">Sorriso</span>
                <span className="block text-xl font-bold text-secondary">Clean</span>
              </span>
            </a>
            <p className="mt-4 text-sm leading-6 text-cyan-50/75">
              Odontologia moderna, atendimento humano e informação clara para cuidar do seu sorriso com segurança.
            </p>
            <div className="mt-5 flex gap-2">
              <Button size="icon" variant="outline" className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-secondary" asChild>
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                  <InstagramLogo weight="bold" />
                </a>
              </Button>
              <Button size="icon" variant="outline" className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-secondary" asChild>
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                  <WhatsappLogo weight="bold" />
                </a>
              </Button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Navegação</h3>
            <ul className="mt-4 space-y-3">
              {navigation.map((item) => (
                <li key={item.href}>
                  <a className="text-sm text-cyan-50/70 transition-colors hover:text-secondary" href={item.href}>{item.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">Contato</h3>
            <ul className="mt-4 space-y-4 text-sm text-cyan-50/75">
              <li className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-secondary" weight="fill" /> Rua das Flores, 123 — São Paulo, SP</li>
              <li><a className="flex gap-3 hover:text-secondary" href={phoneUrl}><Phone className="mt-0.5 size-4 shrink-0 text-secondary" weight="fill" /> {phoneLabel}</a></li>
              <li><a className="flex gap-3 hover:text-secondary" href="mailto:contato@sorrisoclean.com.br"><EnvelopeSimple className="mt-0.5 size-4 shrink-0 text-secondary" weight="fill" /> contato@sorrisoclean.com.br</a></li>
              <li className="flex gap-3"><Clock className="mt-0.5 size-4 shrink-0 text-secondary" weight="fill" /> Seg–Sex, 8h–19h · Sáb, 8h–12h</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-cyan-50/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Sorriso Clean. Todos os direitos reservados.</p>
          <p>CRO responsável: 00000-SP</p>
        </div>
      </div>
    </footer>
  )
}
