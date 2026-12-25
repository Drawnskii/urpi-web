import { useQuery } from '@tanstack/react-query'

import {
  ADMIN_LOGIN_URL,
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
import { Shell } from '@/shared/components/shell/shell'
import { Button } from '@/shared/components/ui/button'

import { AdminSidebar } from './admin-sidebar'

// Where a failed sign-in lands (/signed-out?error=…), as the backend sends it
function signInText() {
  const error = new URLSearchParams(window.location.search).get('error')
  return error ? 'Signing in didn’t work. Try again.' : 'For Urpi’s own team.'
}

// For staff who are in: the sidebar, and the page the address names
function AdminApp({ email }: { email: string }) {
  const route = adminRoute(useAdminLocation().pathname)

  return (
    <Shell sidebar={<AdminSidebar page={route.page} email={email} />}>
      <div className="flex flex-1 flex-col gap-4 p-6">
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
      </div>
    </Shell>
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
      return <AdminApp email={staff?.email ?? ''} />
  }
}
