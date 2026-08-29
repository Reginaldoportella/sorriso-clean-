import { WhatsappLogo } from '@phosphor-icons/react'

import { Button } from '@/components/ui/button'

export function WhatsAppButton() {
  return (
    <Button size="icon" className="fixed bottom-5 right-5 z-40 size-13 rounded-full bg-secondary text-primary shadow-xl hover:bg-secondary/90 sm:bottom-6 sm:right-6" asChild>
      <a
        href="https://wa.me/5511987654321?text=Ol%C3%A1%21%20Gostaria%20de%20agendar%20uma%20avalia%C3%A7%C3%A3o."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Agendar avaliação pelo WhatsApp"
      >
        <WhatsappLogo className="size-6" weight="fill" />
      </a>
    </Button>
  )
}
