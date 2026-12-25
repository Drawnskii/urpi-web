import { useId, useState } from 'react'
import { toast } from 'sonner'

import { fieldErrorsFrom, isApiError } from '@/shared/api'
import { DialogView } from '@/shared/components/dialog-view'
import { Checkbox } from '@/shared/components/ui/checkbox'
import { Dialog, DialogContent } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Textarea } from '@/shared/components/ui/textarea'
import { t } from '@/shared/i18n'

import { useAddText, useUploadFile } from '../api/knowledge-mutations'
import { checkSource, emptySource, titleOf, type SourceDraft, type SourceErrors } from '../model/source-form'
import { SOURCE_TEXT_MAX_LENGTH, SOURCE_TITLE_MAX_LENGTH, UPLOAD_ACCEPT, UPLOAD_MAX_MB } from '../model/knowledge'

interface SourceDialogProps {
  kind: 'FILE' | 'TEXT'
  onClose: () => void
}

const COPY = {
  FILE: {
    title: t('Upload a file'),
    description: t('A price list, a menu, a timetable, a brochure: a PDF, a photo, a Word or Excel file. Up to {UPLOAD_MAX_MB} MB. Urpi reads it and fills in what it finds.', { UPLOAD_MAX_MB }),
  },
  TEXT: {
    title: t('Write about your business'),
    description: t('Tell Urpi in your own words: prices, hours, rules, what changed. Urpi reads it and fills in what it finds.'),
  },
}

// Teaches the agent from a file or a text. Urpi reads it in the background: the first import is applied by itself, a
// later one is proposed for the owner to review
export function SourceDialog({ kind, onClose }: SourceDialogProps) {
  const [draft, setDraft] = useState<SourceDraft>(emptySource)
  const [errors, setErrors] = useState<SourceErrors>({})
  const [formError, setFormError] = useState<string>()
  const upload = useUploadFile()
  const write = useAddText()
  const id = useId()
  const isPending = upload.isPending || write.isPending
  const set = (values: Partial<SourceDraft>) => setDraft({ ...draft, ...values })

  function handleSubmit() {
    const found = checkSource(draft, kind)
    setErrors(found)
    setFormError(undefined)
    if (Object.keys(found).length > 0) return

    const options = {
      onSuccess: () => {
        toast.success(t('Urpi is reading it'))
        onClose()
      },
      onError: (error: Error) => {
        if (isApiError(error) && error.isConflict) setFormError(t('Urpi already has this one'))
        else if (isApiError(error) && error.isUnprocessable && error.issues.length > 0) setErrors(fieldErrorsFrom(error))
        else setFormError(error.message)
      },
    }
    const common = { title: draft.title.trim(), replacesCatalog: draft.replacesCatalog }
    if (kind === 'FILE' && draft.file) upload.mutate({ ...common, file: draft.file }, options)
    else write.mutate({ ...common, text: draft.text }, options)
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent>
        <DialogView
          title={COPY[kind].title}
          description={COPY[kind].description}
          onCancel={onClose}
          error={formError}
          submit={{ label: kind === 'FILE' ? t('Upload') : t('Send'), pendingLabel: t('Sending…'), isPending, onSubmit: handleSubmit }}
        >
          <div className="flex flex-col gap-3">
            {kind === 'FILE' ? (
              <div className="flex flex-col gap-1">
                <Label htmlFor={`${id}-file`}>{t('File')}</Label>
                <Input
                  id={`${id}-file`}
                  type="file"
                  accept={UPLOAD_ACCEPT}
                  onChange={(event) => {
                    const file = event.target.files?.[0]
                    // The title is the file's name until the member writes their own
                    set({ file, title: draft.title || (file ? titleOf(file.name) : '') })
                  }}
                  aria-invalid={Boolean(errors.file)}
                  aria-describedby={errors.file ? `${id}-file-error` : undefined}
                />
                {errors.file && (
                  <p id={`${id}-file-error`} role="alert" className="text-body-sm text-destructive">
                    {errors.file}
                  </p>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-1">
                <Label htmlFor={`${id}-text`}>{t('What to tell Urpi')}</Label>
                <Textarea
                  id={`${id}-text`}
                  rows={8}
                  value={draft.text}
                  maxLength={SOURCE_TEXT_MAX_LENGTH}
                  placeholder={t('Since December the chocolate cake costs $20 and we no longer make alfajores.')}
                  onChange={(event) => set({ text: event.target.value })}
                  aria-invalid={Boolean(errors.text)}
                  aria-describedby={errors.text ? `${id}-text-error` : undefined}
                />
                {errors.text && (
                  <p id={`${id}-text-error`} role="alert" className="text-body-sm text-destructive">
                    {errors.text}
                  </p>
                )}
              </div>
            )}
            <div className="flex flex-col gap-1">
              <Label htmlFor={`${id}-title`}>{t('Title')}</Label>
              <Input
                id={`${id}-title`}
                value={draft.title}
                maxLength={SOURCE_TITLE_MAX_LENGTH}
                placeholder={t('Price list, December')}
                onChange={(event) => set({ title: event.target.value })}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? `${id}-title-error` : undefined}
              />
              {errors.title && (
                <p id={`${id}-title-error`} role="alert" className="text-body-sm text-destructive">
                  {errors.title}
                </p>
              )}
            </div>
            <div className="flex items-start gap-2">
              <Checkbox
                id={`${id}-replaces`}
                checked={draft.replacesCatalog}
                onCheckedChange={(checked) => set({ replacesCatalog: checked === true })}
              />
              <div className="flex flex-col gap-0.5">
                <Label htmlFor={`${id}-replaces`}>{t('This is my whole price list')}</Label>
                <p className="text-body-sm text-muted-foreground">
                  {t('Products and services it leaves out may be proposed for removal. Leave it off for a single change.')}
                </p>
              </div>
            </div>
          </div>
        </DialogView>
      </DialogContent>
    </Dialog>
  )
}
