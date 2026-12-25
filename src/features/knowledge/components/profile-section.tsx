import { PencilIcon } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { toast } from 'sonner'

import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Textarea } from '@/shared/components/ui/textarea'
import { t } from '@/shared/i18n'

import { useChangeProfile } from '../api/knowledge-mutations'
import {
  PROFILE_FIELDS,
  PROFILE_LABELS,
  PROFILE_LINE_FIELDS,
  profileMaxLength,
  type BusinessProfile,
} from '../model/knowledge'
import { profileChanges, profileDraftOf, type ProfileDraft } from '../model/profile-form'
import { DocumentSection } from './document-section'

interface ProfileSectionProps {
  profile: BusinessProfile
  canManage: boolean
}

// What the agent always knows about the business. Read like a document; a member who manages the agent edits all of it
// at once and only what changed is sent (an emptied field clears it)
export function ProfileSection({ profile, canManage }: ProfileSectionProps) {
  const [draft, setDraft] = useState<ProfileDraft>()
  const change = useChangeProfile()
  const filled = PROFILE_FIELDS.filter((field) => profile[field])

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft) return
    const changes = profileChanges(profile, draft)
    if (Object.keys(changes).length === 0) return setDraft(undefined)
    change.mutate(changes, {
      onSuccess: () => setDraft(undefined),
      onError: (error) => toast.error(error.message),
    })
  }

  return (
    <DocumentSection
      title={t('The business')}
      description={t('Who you are and where to find you, as the agent tells clients.')}
      action={
        canManage &&
        !draft && (
          <Button type="button" variant="outline" size="sm" onClick={() => setDraft(profileDraftOf(profile))}>
            <PencilIcon aria-hidden="true" />
            {t('Edit')}
          </Button>
        )
      }
    >
      {draft ? (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          {PROFILE_FIELDS.map((field) => (
            <div key={field} className="flex flex-col gap-1.5">
              <Label htmlFor={`profile-${field}`}>{PROFILE_LABELS[field]}</Label>
              {PROFILE_LINE_FIELDS.includes(field) ? (
                <Input
                  id={`profile-${field}`}
                  value={draft[field]}
                  maxLength={profileMaxLength(field)}
                  onChange={(event) => setDraft({ ...draft, [field]: event.target.value })}
                />
              ) : (
                <Textarea
                  id={`profile-${field}`}
                  value={draft[field]}
                  rows={3}
                  maxLength={profileMaxLength(field)}
                  onChange={(event) => setDraft({ ...draft, [field]: event.target.value })}
                />
              )}
            </div>
          ))}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" disabled={change.isPending} onClick={() => setDraft(undefined)}>
              {t('Cancel')}
            </Button>
            <Button type="submit" disabled={change.isPending}>
              {change.isPending ? t('Saving…') : t('Save')}
            </Button>
          </div>
        </form>
      ) : filled.length === 0 ? (
        <p className="text-body-sm text-muted-foreground">{t('Nothing yet.')}</p>
      ) : (
        <dl className="grid gap-x-4 gap-y-3 text-body-sm sm:grid-cols-[10rem_1fr]">
          {filled.map((field) => (
            <div key={field} className="contents">
              <dt className="text-muted-foreground">{PROFILE_LABELS[field]}</dt>
              <dd className="whitespace-pre-wrap">{profile[field]}</dd>
            </div>
          ))}
        </dl>
      )}
    </DocumentSection>
  )
}
