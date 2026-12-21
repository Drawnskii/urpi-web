import type { Lang, LegalSlug } from './pages'

export const CONTACT = 'contact@urpi.app'
export const OWNER = 'Fernando Ismael Beltrán Martínez · Ambato, Ecuador'

// The only words of the public pages that don't come from the legal sources
export const LABELS: Record<Lang, Record<LegalSlug, string> & { other: string; nav: string; table: string }> = {
  es: {
    privacy: 'Privacidad',
    terms: 'Términos',
    'data-deletion': 'Eliminación de datos',
    other: 'English',
    nav: 'Páginas legales',
    table: 'Tabla',
  },
  en: {
    privacy: 'Privacy',
    terms: 'Terms',
    'data-deletion': 'Data deletion',
    other: 'Español',
    nav: 'Legal pages',
    table: 'Table',
  },
}

export interface HomeText {
  title: string
  heading: string
  lead: string
  contact: string
  stepsTitle: string
  steps: [title: string, text: string][]
  disclaimer: string
}

export const HOMES: Record<Lang, HomeText> = {
  es: {
    title: 'Urpi: atención al cliente por WhatsApp',
    heading: 'Atención al cliente por WhatsApp para pequeños negocios.',
    lead: 'Conecta tu número de WhatsApp, recibe los mensajes de tus clientes y respóndelos con tu equipo desde una sola app.',
    contact: 'Contacto',
    stepsTitle: 'Cómo funciona',
    steps: [
      ['Conecta tu número', 'Usas tu propio número de WhatsApp, con el registro integrado de Meta.'],
      ['Recibe los mensajes', 'Los mensajes de tus clientes llegan a una sola bandeja en la app.'],
      ['Tu equipo responde', 'Responde desde la app y ve si tu cliente recibió y leyó cada mensaje.'],
    ],
    disclaimer: 'Urpi es un producto independiente. Meta y WhatsApp no patrocinan ni respaldan Urpi.',
  },
  en: {
    title: 'Urpi: WhatsApp customer service',
    heading: 'WhatsApp customer service for small businesses.',
    lead: 'Connect your WhatsApp number, receive your customers’ messages and answer them with your team from one app.',
    contact: 'Contact',
    stepsTitle: 'How it works',
    steps: [
      ['Connect your number', 'You use your own WhatsApp number, through Meta’s Embedded Signup.'],
      ['Receive messages', 'Your customers’ messages arrive in one inbox in the app.'],
      ['Your team replies', 'Reply from the app and see whether your customer received and read each message.'],
    ],
    disclaimer: 'Urpi is an independent product. Meta and WhatsApp do not sponsor or endorse Urpi.',
  },
}

export const NOT_FOUND = {
  es: { title: 'Página no encontrada', text: 'Esta página no existe.', home: 'Ir al inicio' },
  en: { title: 'Page not found', text: 'This page does not exist.', home: 'Go to the home page' },
} as const
