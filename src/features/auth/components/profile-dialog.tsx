import { Link } from '@tanstack/react-router'
import { useState } from 'react'

import { DialogView } from '@/shared/components/dialog-view'
import { FormField } from '@/shared/components/form-field'
import { LabelledSelect } from '@/shared/components/labelled-select'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { LANGUAGE_NAMES, t, tx } from '@/shared/i18n'

import { useChangeProfile } from '../api/auth-mutations'
import { NAME_MAX_LENGTH, type User } from '../model/user'

interface ProfileDialogProps {
  user: User
  isOpen: boolean
  onClose: () => void
}

// Who the user is to their team, and what they read Urpi in. The content mounts on opening: the form starts from the saved name each time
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
  const [language, setLanguage] = useState(user.language)
  const [error, setError] = useState<string>()
  const change = useChangeProfile()

  function handleSubmit() {
    const missing = firstName.trim() ? undefined : t('Write your name.')
    setError(missing)
    if (missing) return
    change.mutate({ first_name: firstName, last_name: lastName || null, language }, { onSuccess: onClose })
  }

  return (
    <DialogView
      title={t('Your profile')}
      description={
        <p>
          {tx('Your team sees this name. Your WhatsApp number for alerts is set in {notifications}.', {
            notifications: (
              <Link to="/notifications" className="underline underline-offset-4" onClick={onClose}>
                {t('Notifications')}
              </Link>
            ),
          })}
        </p>
      }
      onCancel={onClose}
      submit={{ label: t('Save'), pendingLabel: t('Saving…'), isPending: change.isPending, onSubmit: handleSubmit }}
      error={change.error?.message}
    >
      <FormField id="profile-first-name" label={t('First name')} error={error}>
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
      <FormField id="profile-last-name" label={t('Last name')}>
        <Input
          id="profile-last-name"
          value={lastName}
          maxLength={NAME_MAX_LENGTH}
          autoComplete="family-name"
          onChange={(event) => setLastName(event.target.value)}
        />
      </FormField>
      <LabelledSelect id="profile-language" label={t('Language')} value={language} options={LANGUAGE_NAMES} onChange={setLanguage} className="w-full" />
    </DialogView>
  )
}
