import { ArrowRight, CalendarBlank, ShieldCheck, Smiley, Tooth } from '@phosphor-icons/react'

import heroImage from '@/assets/brand/hero-sorriso-clean.webp'
import { Button } from '@/components/ui/button'

const benefits = [
  { label: 'Atendimento humanizado', icon: ShieldCheck },
  { label: 'Tecnologia de ponta', icon: Tooth },
  { label: 'Resultados duradouros', icon: Smiley },
]

export function Hero() {
  return (
    <section id="inicio" className="relative min-h-[680px] overflow-hidden bg-primary sm:min-h-[720px]">
      <img
        src={heroImage}
        alt="Paciente sorrindo durante atendimento odontológico"
        className="absolute inset-0 h-full w-full object-cover object-center"
        width={1536}
        height={1024}
      />

      <div className="section-container relative flex min-h-[680px] items-center py-16 sm:min-h-[720px]">
        <div className="w-full max-w-2xl text-white">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-secondary">
            Cuidando do seu sorriso, todos os dias
          </p>
          <h1 className="max-w-xl text-balance text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            Seu sorriso mais <span className="text-secondary">saudável, brilhante e confiante.</span>
          </h1>
          <p className="mt-6 max-w-lg text-pretty text-base leading-7 text-cyan-50 sm:text-lg">
            Cuidado odontológico completo com tecnologia avançada, atendimento humanizado e profissionais especializados.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" variant="secondary" className="rounded-full px-7" asChild>
              <a href="#agendar">
                <CalendarBlank weight="bold" />
                Agende sua avaliação
                <ArrowRight weight="bold" />
              </a>
            </Button>
            <Button size="lg" variant="outline" className="rounded-full border-white/30 bg-primary/20 text-white hover:bg-white/10 hover:text-white" asChild>
              <a href="#servicos">Conheça os serviços</a>
            </Button>
          </div>

          <ul className="mt-12 grid max-w-2xl gap-4 border-t border-white/20 pt-6 sm:grid-cols-3" aria-label="Benefícios">
            {benefits.map((benefit) => {
              const Icon = benefit.icon
              return (
                <li key={benefit.label} className="flex items-center gap-3 text-sm font-medium text-white">
                  <Icon className="size-7 shrink-0 text-secondary" weight="duotone" />
                  {benefit.label}
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
