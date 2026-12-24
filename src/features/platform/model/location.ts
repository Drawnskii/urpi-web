// The admin app's six pages, told apart by the address. A second TanStack route tree would declare the same
// types as the businesses' app in one TypeScript program
export type AdminRoute =
  | { page: 'tenants' }
  | { page: 'tenant'; tenantId: string }
  | { page: 'invoicing' }
  | { page: 'stats' }
  | { page: 'config' }
  | { page: 'audit' }

export function adminRoute(pathname: string): AdminRoute {
  const tenantId = /^\/tenants\/([^/]+)\/?$/.exec(pathname)?.[1]
  if (tenantId) return { page: 'tenant', tenantId }
  if (pathname.startsWith('/invoicing')) return { page: 'invoicing' }
  if (pathname.startsWith('/stats')) return { page: 'stats' }
  if (pathname.startsWith('/config')) return { page: 'config' }
  return { page: pathname.startsWith('/audit') ? 'audit' : 'tenants' }
}

// Goes to a page of the app without loading it again. replace: the current entry, for a filter being typed
export function navigate(to: string, { replace = false } = {}) {
  window.history[replace ? 'replaceState' : 'pushState'](null, '', to)
  window.dispatchEvent(new PopStateEvent('popstate'))
}
