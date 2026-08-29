import { ArrowRight, MagicWand, Microscope, Smiley, Sparkle, Syringe, Tooth } from '@phosphor-icons/react'

import { SectionHeading } from '@/components/SectionHeading'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const services = [
  { title: 'Implantodontia', description: 'Implantes com planejamento digital e técnicas minimamente invasivas.', icon: Syringe },
  { title: 'Ortodontia', description: 'Aparelhos transparentes e tradicionais para um sorriso alinhado.', icon: Smiley },
  { title: 'Clareamento', description: 'Clareamento dental seguro, personalizado e com resultado natural.', icon: Sparkle },
  { title: 'Endodontia', description: 'Tratamento de canal com precisão e foco total no seu conforto.', icon: Microscope },
  { title: 'Periodontia', description: 'Prevenção e tratamento da gengiva para uma saúde bucal completa.', icon: Tooth },
  { title: 'Estética dental', description: 'Facetas e restaurações planejadas para preservar sua identidade.', icon: MagicWand },
]

export function ServicesSection() {
  return (
    <section id="servicos" className="section-shell bg-background">
      <div className="section-container">
        <SectionHeading
          eyebrow="Nossos serviços"
          title="Cuidado completo para o seu sorriso"
          description="Do preventivo aos procedimentos avançados, sempre com um plano claro, tecnologia moderna e foco no seu conforto."
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => {
            const Icon = service.icon
            return (
              <Card key={service.title} className="group h-full overflow-hidden border-border bg-card shadow-sm transition-all hover:-translate-y-1 hover:border-secondary/60 hover:shadow-lg">
                <CardHeader className="gap-5 p-7">
                  <div className="flex size-14 items-center justify-center rounded-full bg-primary text-secondary">
                    <Icon className="size-7" weight="duotone" />
                  </div>
                  <div className="space-y-2">
                    <CardTitle className="text-xl text-primary">{service.title}</CardTitle>
                    <CardDescription>{service.description}</CardDescription>
                  </div>
                  <a href="#agendar" className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-secondary">
                    Saiba mais <ArrowRight weight="bold" />
                  </a>
                </CardHeader>
              </Card>
            )
          })}
        </div>

        <div className="mt-10 flex justify-center">
          <Button variant="secondary" className="rounded-full px-7" asChild>
            <a href="#agendar">Agende uma avaliação <ArrowRight weight="bold" /></a>
          </Button>
        </div>
      </div>
    </section>
  )
}
