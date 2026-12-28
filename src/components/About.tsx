import { CheckCircle, Heart, ShieldCheck } from '@phosphor-icons/react'

import clinicImage from '@/assets/brand/clinica-recepcao.webp'
import { SectionHeading } from '@/components/SectionHeading'
import { Button } from '@/components/ui/button'

const highlights = [
  'Mais de 14 anos cuidando de sorrisos',
  'Equipe integrada e especializada',
  'Ambiente moderno, seguro e acolhedor',
]

export function AboutSection() {
  return (
    <section id="sobre" className="section-shell bg-card">
      <div className="section-container grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="overflow-hidden rounded-2xl border border-border bg-muted p-2 shadow-lg">
          <img
            loading="lazy" decoding="async"
            src={clinicImage}
            alt="Recepção moderna da clínica Sorriso Clean"
            className="aspect-[4/3] w-full rounded-xl object-cover"
            width={1448}
            height={1086}
          />
        </div>

        <div>
          <SectionHeading
            eyebrow="Sobre a Sorriso Clean"
            title="Odontologia moderna com atenção genuína"
            description="Desde 2010, unimos tecnologia, formação especializada e atendimento humano para criar tratamentos seguros, confortáveis e fáceis de entender."
            align="left"
            className="mb-8"
          />

          <ul className="space-y-4">
            {highlights.map((highlight, index) => {
              const icons = [CheckCircle, Heart, ShieldCheck]
              const Icon = icons[index]
              return (
                <li key={highlight} className="flex items-center gap-3 text-sm font-semibold text-primary">
                  <Icon className="size-6 shrink-0 text-secondary" weight="duotone" />
                  {highlight}
                </li>
              )
            })}
          </ul>

          <Button className="mt-8 rounded-full px-7" asChild>
            <a href="#agendar">Conheça nossa clínica</a>
          </Button>
        </div>
      </div>
    </section>
  )
}
