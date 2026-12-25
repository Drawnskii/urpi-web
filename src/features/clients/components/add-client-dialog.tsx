import { UserPlusIcon } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/shared/components/ui/button'
import { Dialog, DialogContent, DialogTrigger } from '@/shared/components/ui/dialog'
import { t } from '@/shared/i18n'

import type { Client } from '../model/client'
import { NewClientForm } from './new-client-form'

interface AddClientDialogProps {
  onAdded: (client: Client) => void
}

// "Add client": a prospect found outside WhatsApp
export function AddClientDialog({ onAdded }: AddClientDialogProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <UserPlusIcon aria-hidden="true" />
          {t('Add client')}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <NewClientForm
          onCancel={() => setIsOpen(false)}
          onAdded={(client) => {
            setIsOpen(false)
            onAdded(client)
          }}
        />
      </DialogContent>
    </Dialog>
  )
}
