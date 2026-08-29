import { ArrowRight, CalendarBlank, WhatsappLogo } from '@phosphor-icons/react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

const whatsappUrl = 'https://wa.me/5511987654321?text=Ol%C3%A1%21%20Gostaria%20de%20agendar%20uma%20avalia%C3%A7%C3%A3o.'

export function FinalCTA() {
  return (
    <section id="agendar" className="section-shell bg-primary text-white">
      <div className="section-container">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <Badge className="border-white/10 bg-white/10 text-secondary">
            <CalendarBlank className="size-3.5" weight="bold" />
            Agende sua avaliação
          </Badge>
          <h2 className="mt-6 text-balance text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Prevenção hoje, saúde e confiança amanhã
          </h2>
          <p className="mt-5 max-w-2xl text-pretty text-base leading-7 text-cyan-50 sm:text-lg">
            Converse com nossa equipe, tire suas dúvidas e encontre o melhor horário para começar a cuidar do seu sorriso.
          </p>

          <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
            <Button size="lg" variant="secondary" className="rounded-full px-7" asChild>
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <WhatsappLogo weight="fill" />
                Falar no WhatsApp
                <ArrowRight weight="bold" />
              </a>
            </Button>
            <Button size="lg" variant="outline" className="rounded-full border-white/25 bg-primary text-white hover:bg-white/10 hover:text-white" asChild>
              <a href="tel:+5511987654321">Ligar para a clínica</a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
