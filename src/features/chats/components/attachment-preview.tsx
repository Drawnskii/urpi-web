import { FileTextIcon, ImageIcon, XIcon } from 'lucide-react'
import { useCallback } from 'react'

import { Button } from '@/shared/components/ui/button'
import { Progress } from '@/shared/components/ui/progress'
import { t } from '@/shared/i18n'

import { fileSize } from '../model/message-media'
import { FileCard } from './file-card'

interface AttachmentPreviewProps {
  file: File
  progress: number | null // of the upload, in percent; null: not being sent
  onRemove: () => void
}

// The file about to be sent: a photo as it looks, its name and size, the way to take it back and,
// while it's sent, how much of it has gone
export function AttachmentPreview({ file, progress, onRemove }: AttachmentPreviewProps) {
  const isImage = file.type.startsWith('image/')
  const isSending = progress !== null

  return (
    <div className="flex flex-col gap-2 px-2 pt-1">
      {isImage && <LocalImage file={file} />}
      <FileCard
        icon={isImage ? ImageIcon : FileTextIcon}
        label={file.name}
        detail={isSending ? sendingDetail(progress) : fileSize(file.size)}
      >
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={t('Remove {name}', { name: file.name })}
          disabled={isSending}
          onClick={onRemove}
        >
          <XIcon aria-hidden="true" />
        </Button>
      </FileCard>
      {isSending && <Progress value={progress} aria-label={t('Uploading {name}', { name: file.name })} />}
    </div>
  )
}

// All of it uploaded, the message is still to be saved
function sendingDetail(progress: number) {
  return progress < 100 ? t('Uploading… {progress}%', { progress }) : t('Sending…')
}

// A file still only on this device, through a URL of its own that's given back when the image goes
function LocalImage({ file }: { file: File }) {
  const show = useCallback(
    (image: HTMLImageElement) => {
      const url = URL.createObjectURL(file)
      image.src = url
      return () => URL.revokeObjectURL(url)
    },
    [file],
  )

  return <img ref={show} alt="" className="max-h-40 w-fit max-w-full rounded-md object-contain" />
}
