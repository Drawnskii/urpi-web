import { useQuery } from '@tanstack/react-query'

import {
  ADMIN_LOGIN_URL,
  AdminLink,
  adminRoute,
  adminScreen,
  AuditLogTable,
  CodeForm,
  CodeSetup,
  platformQueries,
  PlatformConfig,
  PlatformStats,
  TenantList,
  TenantPage,
  useAdminLocation,
  useAdminSignOut,
} from '@/features/platform'
import { Invoicing, TenantTaxData } from '@/features/invoicing'
import { CenteredScreen } from '@/shared/components/centered-screen'
import { CombinationMark } from '@/shared/components/brand/combination-mark'
import { Button } from '@/shared/components/ui/button'

// Where a failed sign-in lands (/signed-out?error=…), as the backend sends it
function signInText() {
  const error = new URLSearchParams(window.location.search).get('error')
  return error ? 'Signing in didn’t work. Try again.' : 'For Urpi’s own team.'
}

const NAVIGATION = [
  { href: '/', label: 'Businesses', pages: ['tenants', 'tenant'] },
  { href: '/invoicing', label: 'Invoicing', pages: ['invoicing'] },
  { href: '/stats', label: 'Statistics', pages: ['stats'] },
  { href: '/config', label: 'Configuration', pages: ['config'] },
  { href: '/audit', label: 'Audit log', pages: ['audit'] },
]

// The page the address names, for staff who are in
function Content() {
  const route = adminRoute(useAdminLocation().pathname)

  return (
    <>
      <nav aria-label="Admin" className="flex flex-wrap gap-x-4 gap-y-1 border-b px-6 py-2">
        {NAVIGATION.map(({ href, label, pages }) => (
          <AdminLink key={href} href={href} aria-current={pages.includes(route.page) ? 'page' : undefined} className="text-body-sm text-muted-foreground aria-[current=page]:font-medium aria-[current=page]:text-foreground">
            {label}
          </AdminLink>
        ))}
      </nav>
      <main className="flex flex-col gap-4 p-6">
        {route.page === 'tenant' && (
          <>
            <TenantPage tenantId={route.tenantId} />
            <TenantTaxData key={route.tenantId} tenantId={route.tenantId} />
          </>
        )}
        {route.page === 'invoicing' && <Invoicing />}
        {route.page === 'tenants' && (
          <>
            <h1>Businesses</h1>
            <TenantList />
          </>
        )}
        {route.page === 'stats' && <PlatformStats />}
        {route.page === 'config' && <PlatformConfig />}
        {route.page === 'audit' && (
          <>
            <h1>Audit log</h1>
            <AuditLogTable />
          </>
        )}
      </main>
    </>
  )
}

// The admin app: one screen at a time, by what the backend says of who is signed in
export function AdminPage() {
  const { data: staff, error, refetch } = useQuery(platformQueries.me())
  const signOut = useAdminSignOut()
  const screen = adminScreen(staff, error)

  const signOutButton = (
    <Button type="button" variant="outline" size="sm" disabled={signOut.isPending} onClick={() => signOut.mutate()}>
      Sign out
    </Button>
  )

  switch (screen) {
    case 'loading':
      return <p className="p-6 text-muted-foreground">Loading…</p>
    case 'sign-in':
      return (
        <CenteredScreen title="Urpi Admin" text={signInText()}>
          <Button asChild>
            <a href={ADMIN_LOGIN_URL}>Sign in</a>
          </Button>
        </CenteredScreen>
      )
    case 'not-staff':
      return (
        <CenteredScreen title="No access" text="This account isn’t part of Urpi’s team.">
          {signOutButton}
        </CenteredScreen>
      )
    case 'unavailable':
      return (
        <CenteredScreen title="Something went wrong" text={error?.message ?? ''}>
          <Button type="button" variant="outline" onClick={() => void refetch()}>
            Try again
          </Button>
        </CenteredScreen>
      )
    case 'set-up':
      return (
        <CenteredScreen title="Protect your account" text="Add Urpi Admin to an authenticator app. You’ll need its code every time.">
          <CodeSetup />
          {signOutButton}
        </CenteredScreen>
      )
    case 'code':
      return (
        <CenteredScreen title="Enter your code" text="It’s asked again when your admin session ends.">
          <CodeForm />
          {signOutButton}
        </CenteredScreen>
      )
    case 'in':
      return (
        <div className="flex min-h-svh flex-col">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b px-6 py-3">
            {/* The logo's letters stand on its bottom edge: one baseline with the word */}
            <p className="flex items-baseline gap-3">
              <CombinationMark className="h-12 w-auto text-primary" aria-label="Urpi" />
              <span className="text-h4">Admin</span>
            </p>
            <div className="flex items-center gap-3">
              <span className="text-body-sm text-muted-foreground">{staff?.email}</span>
              {signOutButton}
            </div>
          </header>
          <Content />
        </div>
      )
  }
}
