import type { Client } from './client'

export interface Result {
  id: string
  client: Client
  /** What Urpi does for them */
  service: string
  /** Three, the most telling first */
  stats: { value: string; label: string }[]
  /** The story behind the numbers: without it there is no case study to open */
  caseStudy?: string
}
