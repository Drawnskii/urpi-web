import { PaperclipIcon } from 'lucide-react'
import { useRef, type ChangeEvent } from 'react'

import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'

import { ATTACHMENT_ACCEPT } from '../model/attachment'

interface AttachButtonProps {
  disabled: boolean
  onChoose: (files: File[]) => void
}

// The paperclip: opens the system's file chooser on the types that can be sent
export function AttachButton({ disabled, onChoose }: AttachButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChoose([...(event.target.files ?? [])])
    event.target.value = '' // so choosing the same file again is a change
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="shrink-0"
        aria-label={t('Attach an image or a PDF')}
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
      >
        <PaperclipIcon aria-hidden="true" />
      </Button>
      <input ref={inputRef} type="file" accept={ATTACHMENT_ACCEPT} hidden onChange={handleChange} />
    </>
  )
}
