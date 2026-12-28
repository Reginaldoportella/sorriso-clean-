import { Quotes, Star } from '@phosphor-icons/react'

import doctorImage from '@/assets/brand/dentista-equipe.webp'
import { SectionHeading } from '@/components/SectionHeading'
import { Card, CardContent } from '@/components/ui/card'

const testimonials = [
  {
    name: 'Mariana Costa',
    text: 'Foi a melhor experiência que já tive em um consultório. A equipe explicou cada etapa e o tratamento foi muito tranquilo.',
  },
  {
    name: 'Roberto Silva',
    text: 'Meu implante foi planejado digitalmente e o processo inteiro foi rápido, organizado e confortável.',
  },
  {
    name: 'Carla Mendes',
    text: 'Eu tinha medo de dentista, mas fui acolhida desde a primeira consulta. Hoje faço meu acompanhamento sem ansiedade.',
  },
]

function Rating() {
  return (
    <div className="flex gap-1 text-amber-400" aria-label="5 de 5 estrelas">
      {Array.from({ length: 5 }).map((_, index) => (
        <Star key={index} className="size-4" weight="fill" />
      ))}
    </div>
  )
}

export function TestimonialsSection() {
  return (
    <section id="depoimentos" className="section-shell bg-background">
      <div className="section-container">
        <SectionHeading
          eyebrow="Depoimentos"
          title="Sorrisos que contam nossa história"
          description="Experiências de pacientes que encontraram cuidado, clareza e segurança na Sorriso Clean."
        />

        <div className="grid overflow-hidden rounded-2xl bg-primary shadow-xl lg:grid-cols-[1.1fr_0.9fr]">
          <img
            loading="lazy" decoding="async"
            src={doctorImage}
            alt="Dentista da equipe Sorriso Clean"
            className="h-full min-h-80 w-full object-cover object-left"
            width={1448}
            height={1086}
          />
          <div className="flex flex-col justify-center p-8 text-white sm:p-10 lg:p-12">
            <Quotes className="size-10 text-secondary" weight="fill" />
            <blockquote className="mt-6 text-balance text-2xl font-semibold leading-relaxed">
              “Um sorriso saudável é o reflexo de uma vida mais feliz.”
            </blockquote>
            <p className="mt-5 text-sm font-semibold text-secondary">Equipe Sorriso Clean</p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {testimonials.map((testimonial) => (
            <Card key={testimonial.name} className="h-full border-border bg-card shadow-sm">
              <CardContent className="flex h-full flex-col justify-between gap-6 p-6">
                <div>
                  <Rating />
                  <p className="mt-4 text-sm leading-7 text-card-foreground">“{testimonial.text}”</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-primary">{testimonial.name}</p>
                  <p className="text-xs text-muted-foreground">Paciente Sorriso Clean</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
