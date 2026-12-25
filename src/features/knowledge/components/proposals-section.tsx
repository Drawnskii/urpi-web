import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'

import { can, canOpen, chooseTenant, getCurrentTenantId, tenantQueries, useCurrentTenant } from '@/features/tenants'
import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'
import { formatDateTime } from '@/shared/lib'

import { useDecideChangeSet } from '../api/knowledge-mutations'
import { knowledgeQueries } from '../api/knowledge-queries'
import { reviewOf } from '../model/change-set'
import type { KnowledgeChangeSet, KnowledgeDocument } from '../model/knowledge'
import { ChangeReviewList } from './change-review'
import { DocumentSection } from './document-section'

interface ProposalsSectionProps {
  document: KnowledgeDocument
  canManage: boolean
}

// What Urpi read and proposes, waiting for the owner: nothing is written until it is applied. Without any, the
// section isn't there
export function ProposalsSection({ document, canManage }: ProposalsSectionProps) {
  const { data: proposals } = useQuery(knowledgeQueries.proposals())
  const { data: sources } = useQuery(knowledgeQueries.sources())

  if (!proposals || proposals.length === 0) return null

  return (
    <DocumentSection
      title={t('Urpi proposes changes')}
      description={t('From what you gave it to read. Check them: nothing changes until you apply them.')}
    >
      <ul className="flex flex-col gap-4">
        {proposals.map((proposal) => (
          <Proposal
            key={proposal.id}
            proposal={proposal}
            document={document}
            sourceTitle={sources?.find((source) => source.id === proposal.source_id)?.title}
            canManage={canManage}
          />
        ))}
      </ul>
    </DocumentSection>
  )
}

function Proposal({
  proposal,
  document,
  sourceTitle,
  canManage,
}: {
  proposal: KnowledgeChangeSet
  document: KnowledgeDocument
  sourceTitle: string | undefined
  canManage: boolean
}) {
  const decide = useDecideChangeSet()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const tenant = useCurrentTenant()
  // The kind of business and its classes are set up by whoever manages the business, not only whoever manages the agent
  const { changes } = proposal
  const setsUpBusiness =
    changes.business !== null || changes.classes.length > 0 || changes.payment_methods.length > 0 || changes.payment_hours !== null
  const mayApply = !setsUpBusiness || can(tenant, 'MANAGE_BUSINESS')

  async function handleDecide(decision: 'apply' | 'discard') {
    try {
      // Not mutate's callbacks: the proposal is gone from the list, and this with it, before they would run
      await decide.mutateAsync({ changeSetId: proposal.id, decision })
    } catch (error) {
      // Someone decided it first (409): it leaves the list on its own, and the document has what they chose
      toast.error((error as Error).message)
      return
    }
    toast.success(decision === 'apply' ? t('Changes applied') : t('Changes discarded'))
    // Hours, classes and plans are checked and adjusted on the calendar: there, once it is one the business has
    if (decision !== 'apply' || (changes.classes.length === 0 && !changes.weekly_hours)) return
    const tenants = queryClient.getQueryData(tenantQueries.list().queryKey) ?? []
    if (canOpen(chooseTenant(tenants, getCurrentTenantId()), '/calendar')) void navigate({ to: '/calendar' })
  }

  return (
    <li className="flex flex-col gap-3 rounded-lg border p-3">
      <p className="text-body-sm text-muted-foreground">
        {sourceTitle ? t('From “{sourceTitle}”', { sourceTitle }) : t('From something you gave Urpi')} ·{' '}
        <time dateTime={proposal.created_at}>{formatDateTime(proposal.created_at)}</time>
      </p>
      <ChangeReviewList review={reviewOf(proposal, document)} />
      {canManage && !mayApply && (
        <p className="text-body-sm text-muted-foreground">
          {t('This sets up the kind of business, its classes or how it is paid: whoever manages the business applies it.')}
        </p>
      )}
      {canManage && (
        <div className="flex justify-end gap-2">
          <Button writes type="button" variant="outline" disabled={decide.isPending} onClick={() => handleDecide('discard')}>
            {t('Discard')}
          </Button>
          <Button writes type="button" disabled={decide.isPending || !mayApply} onClick={() => handleDecide('apply')}>
            {decide.isPending ? t('Working…') : t('Apply')}
          </Button>
        </div>
      )}
    </li>
  )
}
