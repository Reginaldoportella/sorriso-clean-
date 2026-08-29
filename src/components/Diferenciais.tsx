import { CalendarCheck, CreditCard, FirstAid, Monitor, ShieldCheck, UsersThree } from '@phosphor-icons/react'

import { SectionHeading } from '@/components/SectionHeading'

const differences = [
  { title: 'Planejamento digital', description: 'Diagnósticos mais precisos e previsíveis.', icon: Monitor },
  { title: 'Atendimento humano', description: 'Escuta, clareza e respeito ao seu ritmo.', icon: UsersThree },
  { title: 'Agenda flexível', description: 'Horários que se encaixam na sua rotina.', icon: CalendarCheck },
  { title: 'Tecnologia moderna', description: 'Mais conforto em cada procedimento.', icon: FirstAid },
  { title: 'Pagamento facilitado', description: 'Condições em até 12 vezes sem juros.', icon: CreditCard },
  { title: 'Biossegurança', description: 'Protocolos rigorosos em todo atendimento.', icon: ShieldCheck },
]

export function DifferencialSection() {
  return (
    <section id="diferenciais" className="section-shell bg-primary text-white">
      <div className="section-container">
        <SectionHeading
          eyebrow="Nossos diferenciais"
          title="Confiança em cada detalhe"
          description="Uma experiência mais simples, segura e transparente da primeira conversa ao acompanhamento final."
          className="[&_h2]:text-white [&_p]:text-cyan-50"
        />

        <div className="grid gap-px overflow-hidden rounded-2xl border border-white/15 bg-white/15 sm:grid-cols-2 lg:grid-cols-3">
          {differences.map((item) => {
            const Icon = item.icon
            return (
              <div key={item.title} className="bg-primary p-6 sm:p-7">
                <Icon className="size-8 text-secondary" weight="duotone" />
                <h3 className="mt-4 text-lg font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-cyan-50/80">{item.description}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
