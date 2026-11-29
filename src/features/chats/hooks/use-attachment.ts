import { useRef, useState } from 'react'

import { useAddAttachment } from '../api/chat-mutations'
import { attachmentProblem } from '../model/attachment'

// The file a member is about to send in a chat, why it or the last one chosen can't go, and sending
// it. While it's being sent it stays as it is
export function useAttachment(chatId: string) {
  const upload = useAddAttachment(chatId)
  const [file, setFile] = useState<File | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [percent, setPercent] = useState(0)
  // Checking a file takes a moment (an image is decoded): whatever happens meanwhile wins over it
  const latest = useRef(0)

  function replace(next: File | null) {
    latest.current += 1
    setFile(next)
    setProblem(null)
    upload.reset()
  }

  return {
    file,
    progress: upload.isPending ? percent : null, // of the upload, in percent; null: not being sent
    error: problem ?? upload.error?.message ?? null,
    // One that can't be sent leaves what's attached
    async choose(files: File[]) {
      if (upload.isPending || files.length === 0) return
      const turn = ++latest.current
      const found = await attachmentProblem(files)
      if (turn !== latest.current) return
      if (found) setProblem(found)
      else replace(files[0])
    },
    remove: () => replace(null),
    send(caption: string, onSent: () => void) {
      if (!file) return
      latest.current += 1
      setPercent(0)
      upload.mutate(
        { file, caption, onProgress: setPercent },
        {
          onSuccess: () => {
            replace(null)
            onSent()
          },
        },
      )
    },
  }
}

export type Attachment = ReturnType<typeof useAttachment>
