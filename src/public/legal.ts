// The legal text: Markdown in content/legal/, turned into HTML here, at build time only. Spanish is legally
// binding and English its translation: edit both together
import { marked } from 'marked'

import type { Lang, LegalSlug } from './pages'
import { LABELS } from './text'

const sources = import.meta.glob<string>('/content/legal/**/*.md', { query: '?raw', import: 'default', eager: true })

export interface LegalDocument {
  title: string
  html: string
}

// Each source's first line is its draft comment, which never gets published
export function stripDraftComment(markdown: string): string {
  const [first, ...rest] = markdown.replace(/\r\n/g, '\n').split('\n')
  if (!/^<!--.*-->$/.test(first)) throw new Error(`expected a draft comment, found: ${first}`)
  return rest.join('\n').trimStart()
}

// Each table in a box that scrolls sideways on a phone; focusable so keyboards can scroll it too
function wrapTables(html: string, label: string): string {
  return html
    .replaceAll('<table>', `<div class="table-wrap" role="region" aria-label="${label}" tabindex="0"><table>`)
    .replaceAll('</table>', '</table></div>')
}

export function legalDocument(lang: Lang, slug: LegalSlug): LegalDocument {
  const source = sources[lang === 'es' ? `/content/legal/${slug}.md` : `/content/legal/en/${slug}.md`]
  const markdown = stripDraftComment(source)
  const title = markdown.match(/^# (.+)$/m)?.[1]
  if (!title) throw new Error(`${lang}/${slug} has no title`)
  return { title, html: wrapTables(marked.parse(markdown, { async: false }), LABELS[lang].table) }
}
