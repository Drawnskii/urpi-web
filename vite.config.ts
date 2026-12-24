import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

// The admin app's page is admin.html: the dev server answers its pages with it, as its web server does
const adminPage: Plugin = {
  name: 'admin-page',
  configureServer(server) {
    server.middlewares.use((request, _response, next) => {
      // Not /api: signing in is a page navigation to the backend
      if (request.headers.accept?.includes('text/html') && !request.url?.startsWith('/api/')) request.url = '/admin.html'
      next()
    })
  },
}

// What the built app may load and call (MVP 13.3), written into the page: a script of anyone else's, or injected
// into ours, doesn't run. Only builds carry it (the dev server needs inline scripts and a socket). The public pages
// run no script and have their own in src/public/_headers; framing is refused by each host's headers
function contentSecurityPolicy(env: Record<string, string>, isAdmin: boolean): Plugin {
  const origin = (url = '') => (url.startsWith('http') ? [new URL(url).origin] : [])
  const api = origin(env.VITE_API_URL)
  // The businesses' app only: WhatsApp's Embedded Signup (Meta's SDK and its frames), and the files of chats,
  // which go straight to and from the private bucket by signed links
  const meta = isAdmin ? [] : ['https://*.facebook.com', 'https://*.facebook.net']
  const bucket = isAdmin ? [] : ['https://*.r2.cloudflarestorage.com']

  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: {
      order: 'post', // the inline scripts as they end up, which is what their hashes are of
      handler(html) {
        const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
          ([, script]) => `'sha256-${createHash('sha256').update(script.replaceAll('\r\n', '\n')).digest('base64')}'`,
        )
        const policy = Object.entries({
          'default-src': [],
          'script-src': [...inline, ...(isAdmin ? [] : ['https://connect.facebook.net'])],
          'style-src': ["'unsafe-inline'"], // toasts, dialogs and the calendar add their own styles
          'img-src': ['data:', 'blob:', ...api, ...bucket, ...meta],
          'media-src': ['blob:', ...api, ...bucket],
          'font-src': ['data:'],
          'connect-src': [...api, ...origin(env.VITE_SENTRY_DSN), ...bucket, ...meta],
          'frame-src': isAdmin ? [] : ['https://www.facebook.com', 'https://web.facebook.com'],
        }).map(([directive, sources]) => [directive, "'self'", ...sources].join(' '))
        const content = [...policy, "object-src 'none'", "base-uri 'self'", "form-action 'self'"].join('; ')
        const charset = '<meta charset="UTF-8" />' // stays first: browsers look for it at the top
        return html.replace(charset, `${charset}\n    <meta http-equiv="Content-Security-Policy" content="${content}" />`)
      },
    },
  }
}

// https://vite.dev/config/
// Three builds from one source: the businesses' app (the default), Urpi staff's (--mode admin) and the public
// pages (--mode public: no router, no React plugin, no script; scripts/build-public.mjs renders them)
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const isAdmin = mode === 'admin'
  const isPublic = mode === 'public'

  return {
    plugins: isPublic
      ? [tailwindcss()]
      : [
          // Reads tsr.config.json. Must run before the React plugin. The admin app has no router
          isAdmin ? adminPage : tanstackRouter(),
          react(),
          tailwindcss(),
          contentSecurityPolicy(env, isAdmin),
        ],
    // Its own cache: two dev servers sharing one re-optimize over each other and serve 504s (a white page)
    ...(isAdmin && { cacheDir: 'node_modules/.vite-admin' }),
    ...(mode === 'e2e' && { cacheDir: 'node_modules/.vite-e2e' }), // the smoke test's server (playwright.config.ts)
    ...(isAdmin && { build: { outDir: 'dist-admin', rolldownOptions: { input: 'admin.html' } } }),
    // Its pages are files, found by their own names (/privacy → privacy.html); the build script copies the one file they need
    ...(isPublic && {
      appType: 'mpa' as const,
      publicDir: false as const,
      cacheDir: 'node_modules/.vite-public',
      build: { outDir: 'dist-public', rolldownOptions: { input: 'public.html' } },
    }),
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      // The admin app's own port: the one the backend's AUTH_ADMIN_URL names
      ...(isAdmin && { port: 5174, strictPort: true }),
      proxy: {
        // The backend has no /api prefix and no CORS: the dev server forwards /api/* to it.
        '/api': {
          target: env.API_PROXY_TARGET ?? 'http://localhost:8000',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
  }
})
