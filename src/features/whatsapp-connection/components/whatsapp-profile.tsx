import { useQuery } from '@tanstack/react-query'
import { useId, useRef, useState, type SubmitEvent } from 'react'
import { toast } from 'sonner'

import { FormField } from '@/shared/components/form-field'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Textarea } from '@/shared/components/ui/textarea'
import { t } from '@/shared/i18n'

import { useChangeWhatsAppProfile } from '../api/whatsapp-connection-mutations'
import { whatsAppConnectionQueries } from '../api/whatsapp-connection-queries'
import {
  PROFILE_ABOUT_MAX_LENGTH,
  PROFILE_DESCRIPTION_MAX_LENGTH,
  type WhatsAppProfile as Profile,
} from '../model/whatsapp-connection'

// What clients see when they open the business in WhatsApp. Nothing without a connected number
export function WhatsAppProfile() {
  const { data: connection } = useQuery(whatsAppConnectionQueries.detail())
  const isActive = connection?.status === 'ACTIVE'
  const { data: profile, error } = useQuery({ ...whatsAppConnectionQueries.profile(), enabled: isActive })
  const titleId = useId()

  if (!isActive) return null

  return (
    <section aria-labelledby={titleId} className="flex w-full flex-col gap-3 rounded-xl border bg-card p-4">
      <h2 id={titleId} className="text-body font-medium">
        {t('Profile clients see')}
      </h2>
      {profile ? (
        <ProfileForm profile={profile} />
      ) : error ? (
        <p role="alert" className="text-body-sm text-destructive">
          {t('Couldn\'t read the profile from WhatsApp: {message}', { message: error.message })}
        </p>
      ) : (
        <output className="text-body-sm text-muted-foreground">{t('Reading it from WhatsApp…')}</output>
      )}
    </section>
  )
}

// Both texts are kept within WhatsApp's limits by the fields themselves
function ProfileForm({ profile }: { profile: Profile }) {
  const [about, setAbout] = useState(profile.about)
  const [description, setDescription] = useState(profile.description)
  const [photo, setPhoto] = useState<File | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const change = useChangeWhatsAppProfile()

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    change.mutate(
      { about, description, photo },
      {
        onSuccess: () => {
          setPhoto(null)
          if (fileInput.current) fileInput.current.value = ''
          toast.success(t('Saved. WhatsApp can take a few minutes to show it.'))
        },
        onError: (error) => toast.error(error.message),
      },
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col items-start gap-3">
      {profile.photo_url && <img src={profile.photo_url} alt={t('What clients see now')} className="size-20 rounded-full border" />}
      <div className="flex w-full flex-col gap-3">
        <FormField id="profile-photo" label={t('Photo')} hint={t('A JPEG or PNG. It is cropped to a square.')}>
          <Input
            ref={fileInput}
            id="profile-photo"
            type="file"
            accept="image/png,image/jpeg"
            aria-describedby="profile-photo-note"
            onChange={(event) => setPhoto(event.target.files?.[0] ?? null)}
          />
        </FormField>
        <FormField id="profile-about" label={t('About')} hint={t('A short line. Left empty, WhatsApp keeps the one it has.')}>
          <Input
            id="profile-about"
            value={about}
            maxLength={PROFILE_ABOUT_MAX_LENGTH}
            aria-describedby="profile-about-note"
            onChange={(event) => setAbout(event.target.value)}
          />
        </FormField>
        <FormField id="profile-description" label={t('Description')}>
          <Textarea
            id="profile-description"
            value={description}
            rows={3}
            maxLength={PROFILE_DESCRIPTION_MAX_LENGTH}
            onChange={(event) => setDescription(event.target.value)}
          />
        </FormField>
      </div>
      <Button type="submit" disabled={change.isPending}>
        {change.isPending ? t('Saving…') : t('Save')}
      </Button>
    </form>
  )
}
