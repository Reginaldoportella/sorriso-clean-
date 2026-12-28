// Número fictício para a versão de demonstração.
export const phoneLabel = '99-9999999'
const digits = phoneLabel.replace(/[^0-9]/g, '')
export const phoneUrl = `tel:+${digits}`
export const whatsappUrl = `https://wa.me/${digits}`
const greeting = 'Olá! Gostaria de agendar uma avaliação.'
export const appointmentUrl = `${whatsappUrl}?text=${encodeURIComponent(greeting)}`
