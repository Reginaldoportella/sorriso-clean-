import { MagicWand, Smiley, Sparkle, Syringe, Tooth } from '@phosphor-icons/react'

const treatments = [
  { label: 'Limpeza dental', icon: Tooth },
  { label: 'Clareamento', icon: Sparkle },
  { label: 'Implantes', icon: Syringe },
  { label: 'Ortodontia', icon: Smiley },
  { label: 'Restaurações', icon: MagicWand },
]

export function TrustIndicators() {
  return (
    <section className="section-shell bg-card" aria-label="Tratamentos em destaque">
      <div className="section-container">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
          {treatments.map((item) => {
            const Icon = item.icon
            return (
              <a key={item.label} href="#servicos" className="group flex flex-col items-center gap-3 text-center">
                <span className="flex size-20 items-center justify-center rounded-full border border-secondary/40 bg-white text-primary transition-colors group-hover:border-secondary group-hover:bg-accent">
                  <Icon className="size-10" weight="duotone" />
                </span>
                <span className="max-w-28 text-sm font-semibold leading-5 text-primary">{item.label}</span>
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}
