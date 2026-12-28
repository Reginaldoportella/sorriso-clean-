import { MagicWand, Microscope, Smiley, Sparkle, Syringe, Tooth } from '@phosphor-icons/react'

type Treatment = {
  id: string
  name: string
  icon: typeof Tooth
  description: string
  detail?: string
}

export const treatments: Treatment[] = [
  {
    id: 'implantodontia',
    name: 'Implantodontia',
    description: 'Implantes com planejamento digital e técnicas minimamente invasivas.',
    detail: 'Avaliamos o espaço do dente ausente e a estrutura óssea para planejar a posição do implante e da coroa.',
    icon: Syringe,
  },
  {
    id: 'ortodontia',
    name: 'Ortodontia',
    description: 'Aparelhos transparentes e tradicionais para um sorriso alinhado.',
    detail: 'Comparamos alinhadores e aparelhos fixos conforme a sua mordida, os movimentos necessários e a rotina de uso.',
    icon: Smiley,
  },
  {
    id: 'clareamento',
    name: 'Clareamento',
    description: 'Clareamento dental seguro, personalizado e com resultado natural.',
    detail: 'Antes de escolher entre clareamento em casa ou no consultório, avaliamos a sensibilidade e a cor das restaurações.',
    icon: Sparkle,
  },
  {
    id: 'endodontia',
    name: 'Endodontia',
    description: 'Tratamento de canal com precisão e foco total no seu conforto.',
    detail: 'Examinamos a parte interna do dente e explicamos as etapas de limpeza, preenchimento e restauração.',
    icon: Microscope,
  },
  {
    id: 'periodontia',
    name: 'Periodontia',
    description: 'Prevenção e tratamento da gengiva para uma saúde bucal completa.',
    detail: 'Avaliamos sangramento, retração e acúmulo de placa para definir a limpeza e a frequência de acompanhamento.',
    icon: Tooth,
  },
  {
    id: 'estetica-dental',
    name: 'Estética dental',
    description: 'Facetas e restaurações planejadas para preservar sua identidade.',
    detail: 'Estudamos forma, cor e proporção dos dentes para comparar restaurações em resina e facetas.',
    icon: MagicWand,
  },
]
