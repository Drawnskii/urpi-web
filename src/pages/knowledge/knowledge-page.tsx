import { useSuspenseQuery } from '@tanstack/react-query'

import { CatalogSection, EntriesSection, HoursSection, ProfileSection, ProposalsSection, SourcesSection, SearchUpdatingBadge, knowledgeQueries } from '@/features/knowledge'
import { can, useCurrentTenant } from '@/features/tenants'
import { t } from '@/shared/i18n'

// Everything the business told Urpi, in one place, so the owner can check it. Any member reads; whoever may manage the
// agent also writes
export function KnowledgePage() {
  const { data: document } = useSuspenseQuery(knowledgeQueries.document())
  const canManage = can(useCurrentTenant(), 'MANAGE_AGENT')

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4 md:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-h2">{t('What Urpi knows')}</h1>
          {document.chunks_pending_embedding > 0 && <SearchUpdatingBadge />}
        </div>
      </header>
      <p className="text-body-sm text-muted-foreground">
        {canManage
          ? t('What the agent answers from. Change it here, or upload a file or write about the business and review what Urpi reads.')
          : t('What the agent answers from. A teammate who manages the agent can change it.')}
      </p>
      <ProposalsSection document={document} canManage={canManage} />
      <SourcesSection canManage={canManage} />
      <ProfileSection profile={document.profile} canManage={canManage} />
      <HoursSection hours={document.weekly_hours} canManage={canManage} />
      <CatalogSection type="PRODUCT" items={document.products} canManage={canManage} />
      <CatalogSection type="SERVICE" items={document.services} canManage={canManage} />
      <EntriesSection entries={document.entries} canManage={canManage} />
    </div>
  )
}
