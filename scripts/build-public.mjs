// Builds the public pages (urpi.app) into dist-public/ as plain files: no script, no cookie, no request to anyone
// else. Two steps, as Vite's own prerender example does:
//   1. a Vite build of public.html, which hashes the stylesheet and the fonts (the HTML it leaves is the template);
//   2. each page is rendered by src/public/render.tsx and put in that template.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

import { build, createLogger, createServer } from 'vite'

const OUT = 'dist-public'

// A font the stylesheet names but the build couldn't resolve stays as a path of this machine in the CSS: the pages would
// ship without the brand fonts. Seen now and then on Windows, and gone on the next run, so it stops the build
const logger = createLogger('warn')
const unresolved = []
const warn = logger.warn
logger.warn = (message, options) => {
  if (message.includes("didn't resolve at build time")) unresolved.push(message.trim().split('\n')[0])
  warn(message, options)
}
await build({ mode: 'public', logLevel: 'warn', customLogger: logger })
if (unresolved.length > 0) throw new Error(`${unresolved.length} assets didn't resolve: build again`)
const template = readFileSync(join(OUT, 'public.html'), 'utf8')
rmSync(join(OUT, 'public.html'))

// The modules are loaded by Vite itself: they are TypeScript, with `@/` imports and the Markdown as `?raw`
const vite = await createServer({ mode: 'public', appType: 'custom', logLevel: 'warn', server: { middlewareMode: true, hmr: false } })
let count = 0
try {
  const { renderPages, renderNotFound } = await vite.ssrLoadModule('/src/public/render.tsx')
  const { documentOf } = await vite.ssrLoadModule('/src/public/document.ts')
  const { filesOf } = await vite.ssrLoadModule('/src/public/pages.ts')

  const write = (file, html) => {
    mkdirSync(dirname(join(OUT, file)), { recursive: true })
    writeFileSync(join(OUT, file), html)
    count += 1
  }
  for (const page of renderPages()) {
    for (const file of filesOf(page.url)) write(file, documentOf(template, page))
  }
  write('404.html', documentOf(template, renderNotFound()))
} finally {
  await vite.close()
}

// The files the pages name but Vite doesn't build: the app's own favicon, and the host's headers
cpSync('public/favicon.svg', join(OUT, 'favicon.svg'))
cpSync('src/public/_headers', join(OUT, '_headers'))
console.log(`built ${count} pages in ${OUT}/`)
