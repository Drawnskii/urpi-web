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
        ],
    // Its own cache: two dev servers sharing one re-optimize over each other and serve 504s (a white page)
    ...(isAdmin && { cacheDir: 'node_modules/.vite-admin' }),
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
