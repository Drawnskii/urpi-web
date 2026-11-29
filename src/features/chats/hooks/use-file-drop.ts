import { useRef, useState, type DragEvent } from 'react'

// The browser repeats dragover while files stay over an element, at most this far apart (HTML's drag
// and drop: every 350 ms, give or take 200)
const STILL_OVER_MS = 600

// Files dragged over the element itself: not text, and not over a dialog it opened, whose events
// bubble here in React
function carriesFiles(event: DragEvent<HTMLElement>) {
  return event.dataTransfer.types.includes('Files') && event.currentTarget.contains(event.target as Node)
}

function isOutside({ clientX, clientY, currentTarget }: DragEvent<HTMLElement>) {
  const { left, right, top, bottom } = currentTarget.getBoundingClientRect()
  return clientX < left || clientX >= right || clientY < top || clientY >= bottom
}

// An area files can be dropped on: spread handlers on it. onFiles null: it takes none for now, and
// the browser doesn't open a file dropped there either
export function useFileDrop(onFiles: ((files: File[]) => void) | null) {
  const [isOver, setIsOver] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  function end() {
    clearTimeout(timer.current)
    setIsOver(false)
  }

  // On dragenter and dragover. A drag cancelled, or leaving from an element replaced under it, tells
  // the area nothing: the files are gone once dragover stops coming
  function stay(event: DragEvent<HTMLElement>) {
    if (!carriesFiles(event)) return
    event.preventDefault()
    event.dataTransfer.dropEffect = onFiles ? 'copy' : 'none'
    clearTimeout(timer.current)
    setIsOver(true)
    timer.current = setTimeout(end, STILL_OVER_MS)
  }

  return {
    isOver: isOver && onFiles !== null,
    handlers: {
      onDragEnter: stay,
      onDragOver: stay,
      // At once when they leave the area: its children also fire this as the pointer moves among them
      onDragLeave(event: DragEvent<HTMLElement>) {
        if (isOutside(event)) end()
      },
      onDrop(event: DragEvent<HTMLElement>) {
        if (!carriesFiles(event)) return
        event.preventDefault()
        end()
        onFiles?.([...event.dataTransfer.files])
      },
    },
  }
}
