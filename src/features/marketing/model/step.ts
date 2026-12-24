export type StepId = 'connect' | 'teach' | 'try' | 'live'

export interface Step {
  id: StepId
  title: string
  /** What happens in it and what it spares the visitor, in about 40 characters */
  description: string
}

/** From a WhatsApp number to an agent that answers, in order: the same path the app's setup checklist follows */
export const STEPS: Step[] = [
  {
    id: 'connect',
    title: 'Connect WhatsApp',
    description: 'It takes minutes. You keep your number.',
  },
  {
    id: 'teach',
    title: 'Teach It Your Business',
    description: 'Upload your menu, prices and hours.',
  },
  {
    id: 'try',
    title: 'Try It First',
    description: 'Chat as a client. Nothing is sent.',
  },
  {
    id: 'live',
    title: 'Turn It On',
    description: 'All day, or only while you are closed.',
  },
]
