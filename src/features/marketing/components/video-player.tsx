import { useRef, useState } from 'react'
import { PlayIcon, Volume2Icon } from 'lucide-react'

import { t } from '@/shared/i18n'

interface VideoPlayerProps {
  videoUrl: string
  ariaLabel: string
}

/** A square video that loops muted. Pressing it starts it over with sound, and pressing again mutes it */
export function VideoPlayer({ videoUrl, ariaLabel }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isMuted, setIsMuted] = useState(true)

  function handleToggleSound() {
    const video = videoRef.current
    if (!video) return

    if (isMuted) {
      video.currentTime = 0
      void video.play()
    }
    video.muted = !isMuted
    setIsMuted(!isMuted)
  }

  const ActionIcon = isMuted ? PlayIcon : Volume2Icon

  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-border bg-muted shadow-md">
      <video
        ref={videoRef}
        src={videoUrl}
        aria-label={ariaLabel}
        autoPlay
        loop
        muted
        playsInline
        className="size-full object-cover"
      />

      <button
        type="button"
        onClick={handleToggleSound}
        aria-label={isMuted ? t('Play video with sound') : t('Mute video')}
        className="group absolute inset-0 flex items-center justify-center focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset"
      >
        <span className="flex size-16 items-center justify-center rounded-2xl border border-border bg-background/80 text-foreground shadow-md backdrop-blur-lg transition-transform duration-300 group-hover:scale-110">
          <ActionIcon aria-hidden="true" className={isMuted ? 'size-7 fill-current' : 'size-7'} />
        </span>
      </button>
    </div>
  )
}
