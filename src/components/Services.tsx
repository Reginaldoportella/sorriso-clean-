import { useCallback, useEffect, useState } from 'react'
import { ArrowRight } from '@phosphor-icons/react'

import { SectionHeading } from '@/components/SectionHeading'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { TrustIndicators } from './TrustIndicators'
import { treatments } from './treatments'

function TreatmentCard({ treatment, index, expanded, onExpand }: {
  expanded: boolean
  onExpand: (open: boolean) => void
  treatment: (typeof treatments)[number]
  index: number
}) {
  const { id, name, description, detail, icon: Icon } = treatment

  return (
    <Card id={id} className="service">
      <CardHeader className="flex h-full flex-col gap-5 p-7">
        <span className="number" aria-hidden="true">0{index + 1}</span>
        <div className="flex size-14 items-center justify-center rounded-full bg-primary text-secondary">
          <Icon className="size-7" weight="duotone" />
        </div>
        <div className="space-y-2">
          <CardTitle className="text-xl text-primary">{name}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        {detail && (
          <div>
            <button
              type="button"
              aria-label={`Saiba mais sobre ${name}`}
              aria-expanded={expanded}
              aria-controls={`detalhe-${id}`}
              onClick={() => onExpand(!expanded)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') onExpand(false)
              }}
            >
              Saiba mais <span aria-hidden="true">{expanded ? '−' : '+'}</span>
            </button>
            <p id={`detalhe-${id}`} hidden={!expanded} className="detail">{detail}</p>
          </div>
        )}
        <a href="#agendar" className="mt-auto inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-accent-foreground hover:underline">
          Agendar avaliação <ArrowRight weight="bold" />
        </a>
      </CardHeader>
    </Card>
  )
}

export function ServicesSection() {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const selectTreatment = useCallback((id: string) => {
    const treatment = treatments.find(item => item.id === id)
    if (!treatment) return
    if (treatment.detail) setExpanded(current => ({ ...current, [id]: true }))
    const card = document.getElementById(id)
    card?.querySelector<HTMLElement>('button, a')?.focus({ preventScroll: true })
    card?.scrollIntoView({ block: 'start' })
  }, [])

  useEffect(() => {
    const followHash = () => selectTreatment(location.hash.slice(1))
    followHash()
    window.addEventListener('hashchange', followHash)
    return () => window.removeEventListener('hashchange', followHash)
  }, [selectTreatment])

  return (
    <>
      <TrustIndicators onSelect={selectTreatment} />
      <section id="servicos" className="section-shell bg-background">
        <div className="section-container">
          <SectionHeading
            eyebrow="Nossos serviços"
            title="Cuidado completo para o seu sorriso"
            description="Do preventivo aos procedimentos avançados, sempre com um plano claro, tecnologia moderna e foco no seu conforto."
          />
          <div className="grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {treatments.map((treatment, index) => (
              <TreatmentCard
                key={treatment.id}
                treatment={treatment}
                index={index}
                expanded={!!expanded[treatment.id]}
                onExpand={open => setExpanded(current => ({ ...current, [treatment.id]: open }))}
              />
            ))}
          </div>
          <div className="mt-10 flex flex-col items-center gap-5 text-center">
            <Button variant="secondary" className="rounded-full px-7" asChild>
              <a href="#agendar">Agende uma avaliação <ArrowRight weight="bold" /></a>
            </Button>
            <p className="text-sm leading-6 text-muted-foreground">
              Dúvidas sobre Limpeza dental ou Restaurações?{' '}
              <a href="#agendar" className="font-semibold text-accent-foreground underline underline-offset-4">
                Fale com a equipe
              </a>
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
