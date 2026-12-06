import { PROFILE_FIELDS, type BusinessProfile, type ProfileField } from './knowledge'

// What the profile form holds while it's typed: all text, '' for a field with nothing
export type ProfileDraft = Record<ProfileField, string>

export function profileDraftOf(profile: BusinessProfile): ProfileDraft {
  return Object.fromEntries(PROFILE_FIELDS.map((field) => [field, profile[field] ?? ''])) as ProfileDraft
}

// Only the fields that changed, as the backend takes them: a field emptied is sent as null, which clears it
export function profileChanges(profile: BusinessProfile, draft: ProfileDraft) {
  const changes: Partial<Record<ProfileField, string | null>> = {}
  for (const field of PROFILE_FIELDS) {
    const text = draft[field].trim()
    if (text !== (profile[field] ?? '')) changes[field] = text || null
  }
  return changes
}
