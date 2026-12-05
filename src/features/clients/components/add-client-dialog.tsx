import { UserPlusIcon } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/shared/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/shared/components/ui/dialog'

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
          Add client
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a client</DialogTitle>
          <DialogDescription>Someone you found outside WhatsApp.</DialogDescription>
        </DialogHeader>
        <NewClientForm
          cancelLabel="Cancel"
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
