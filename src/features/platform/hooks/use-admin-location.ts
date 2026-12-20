import { useSyncExternalStore } from 'react'

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange)
  return () => window.removeEventListener('popstate', onChange)
}

const read = () => window.location.pathname + window.location.search

// The address, again on every change of it (navigate, Back, Forward)
export function useAdminLocation() {
  return new URL(useSyncExternalStore(subscribe, read), window.location.origin)
}
