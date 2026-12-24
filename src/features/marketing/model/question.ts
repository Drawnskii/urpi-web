export interface Question {
  id: string
  question: string
  /** One line, straight to the point: about 40 characters, one line on a phone too */
  answer: string
}

/** What a business owner asks before signing up, the most likely first. What they claim is the product's and the terms' */
export const QUESTIONS: Question[] = [
  {
    id: 'price',
    question: 'How much does it cost?',
    answer: '$20 a month, tax included. 1,000 replies.',
  },
  {
    id: 'number',
    question: 'Can I keep my WhatsApp number?',
    answer: 'Yes. You reply from Urpi, not the app.',
  },
  {
    id: 'meta-fees',
    question: 'Does WhatsApp charge extra?',
    answer: 'Past 1,000 a month, and for templates.',
  },
  {
    id: 'unknown',
    question: 'What if Urpi doesn’t know?',
    answer: 'It hands the chat to your team.',
  },
  {
    id: 'setup',
    question: 'Do I need technical skills?',
    answer: 'No. Or we set it up for a one-time $10.',
  },
  {
    id: 'cancel',
    question: 'Can I cancel anytime?',
    answer: 'Yes, anytime, with no penalty.',
  },
]
