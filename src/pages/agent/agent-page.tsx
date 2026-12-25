import { useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { AgentModeSetting, AgentPersonaForm, AgentToolList, MessageMeters, TestChat } from '@/features/agent'
import { billingQueries, periodNote } from '@/features/billing'
import { AgentUsage } from '@/features/stats'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs'
import { t } from '@/shared/i18n'

const route = getRouteApi('/_app/agent')

export function AgentPage() {
  const { tab = 'settings' } = route.useSearch()
  const navigate = route.useNavigate()
  const { data: entitlements } = useQuery(billingQueries.entitlements())

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 p-6">
      <header className="flex flex-col gap-2">
        <h1>{t('Agent')}</h1>
        <p className="text-muted-foreground">
          {t('When Urpi answers your clients on WhatsApp, how it writes, what it may do and what it costs. Try it before you turn it on.')}
        </p>
      </header>
      <MessageMeters periodNote={entitlements && periodNote(entitlements)} />
      <Tabs
        value={tab}
        onValueChange={(value) => void navigate({ search: { tab: value === 'usage' ? 'usage' : undefined } })}
        className="gap-6"
      >
        <TabsList variant="line">
          <TabsTrigger value="settings">{t('Settings')}</TabsTrigger>
          <TabsTrigger value="usage">{t('Usage')}</TabsTrigger>
        </TabsList>
        {/* Kept while the other tab shows: the test conversation lives in it. Both say text-body: shadcn's content
            would shrink a whole page's text to text-sm */}
        <TabsContent value="settings" forceMount className="text-body data-[state=inactive]:hidden">
          <div className="grid gap-10 lg:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-10">
              <section className="flex flex-col gap-3">
                <h2>{t('When it answers')}</h2>
                <AgentModeSetting />
              </section>
              <section className="flex flex-col gap-3">
                <h2>{t('How it writes')}</h2>
                <AgentPersonaForm />
              </section>
              <section className="flex flex-col gap-3">
                <h2>{t('What it may do')}</h2>
                <AgentToolList />
              </section>
            </div>
            {/* Beside the settings on wide screens, so a change is tried at once */}
            <section className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-6 lg:self-start">
              <h2>{t('Try it')}</h2>
              <TestChat />
            </section>
          </div>
        </TabsContent>
        <TabsContent value="usage" className="text-body">
          <AgentUsage />
        </TabsContent>
      </Tabs>
    </div>
  )
}
