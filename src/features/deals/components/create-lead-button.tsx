import { useQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { HandshakeIcon } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'

import { dealQueries } from '../api/deal-queries'
import { AddDealDialog } from './add-deal-dialog'

interface CreateLeadButtonProps {
  chatId: string
  clientId: string
  clientLabel: string // who the chat is with, as the dialog names them
}

// "Create lead" on a chat: the add-deal dialog with the chat's client and the chat given
export function CreateLeadButton({ chatId, clientId, clientLabel }: CreateLeadButtonProps) {
  const { data: stages } = useQuery(dealQueries.pipeline({}))
  const navigate = useNavigate()
  const button = (
    <Button variant="outline" size="sm" disabled={!stages}>
      <HandshakeIcon aria-hidden="true" />
      {t('Create lead')}
    </Button>
  )

  if (!stages) return button
  return (
    <AddDealDialog
      stages={stages}
      lead={{ clientId, clientLabel, chatId }}
      trigger={button}
      onAdded={() =>
        toast.success(t('Lead created'), {
          action: {
            label: t('See deals'),
            onClick: () => void navigate({ to: '/deals', search: { view: 'board', page: 1 } }),
          },
        })
      }
    />
  )
}
