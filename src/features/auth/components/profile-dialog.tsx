import { Link } from '@tanstack/react-router'
import { useState } from 'react'

import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'

import { useChangeName } from '../api/auth-mutations'
import { NAME_MAX_LENGTH, type User } from '../model/user'

interface ProfileDialogProps {
  user: User
  isOpen: boolean
  onClose: () => void
}

// Who the user is to their team. The content mounts on opening: the form starts from the saved name each time
export function ProfileDialog({ user, isOpen, onClose }: ProfileDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <ProfileForm user={user} onClose={onClose} />
      </DialogContent>
    </Dialog>
  )
}

function ProfileForm({ user, onClose }: Omit<ProfileDialogProps, 'isOpen'>) {
  const [firstName, setFirstName] = useState(user.first_name ?? '')
  const [lastName, setLastName] = useState(user.last_name ?? '')
  const [error, setError] = useState<string>()
  const change = useChangeName()

  function handleSubmit() {
    const missing = firstName.trim() ? undefined : 'Write your name.'
    setError(missing)
    if (missing) return
    change.mutate({ first_name: firstName, last_name: lastName || null }, { onSuccess: onClose })
  }

  return (
    <DialogView
      title="Your profile"
      description={
        <p>
          Your team sees this name. Your WhatsApp number for alerts is set in{' '}
          <Link to="/notifications" className="underline underline-offset-4" onClick={onClose}>
            Notifications
          </Link>
          .
        </p>
      }
      onCancel={onClose}
      submit={{ label: 'Save', pendingLabel: 'Saving…', isPending: change.isPending, onSubmit: handleSubmit }}
      error={change.error?.message}
    >
      <FormField id="profile-first-name" label="First name" error={error}>
        <Input
          id="profile-first-name"
          value={firstName}
          maxLength={NAME_MAX_LENGTH}
          autoComplete="given-name"
          aria-invalid={Boolean(error)}
          aria-describedby="profile-first-name-note"
          onChange={(event) => setFirstName(event.target.value)}
        />
      </FormField>
      <FormField id="profile-last-name" label="Last name">
        <Input
          id="profile-last-name"
          value={lastName}
          maxLength={NAME_MAX_LENGTH}
          autoComplete="family-name"
          onChange={(event) => setLastName(event.target.value)}
        />
      </FormField>
    </DialogView>
  )
}
