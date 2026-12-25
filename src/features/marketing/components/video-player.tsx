import { useRef, useState } from 'react'
import { PauseIcon, PlayIcon, Volume2Icon } from 'lucide-react'

import { Button } from '@/shared/components/ui/button'
import { t } from '@/shared/i18n'

interface VideoPlayerProps {
  videoUrl: string
  ariaLabel: string
}

/** A square video that loops muted. Pressing it starts it over with sound, and pressing again mutes it; the
 *  button in its corner stops it, which whatever moves on its own must let the visitor do */
export function VideoPlayer({ videoUrl, ariaLabel }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isMuted, setIsMuted] = useState(true)
  const [isPlaying, setIsPlaying] = useState(false) // as the video says: a browser may refuse to start it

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

  function handleTogglePlay() {
    const video = videoRef.current
    if (!video) return

    if (video.paused) void video.play()
    else video.pause()
  }

  const ActionIcon = isMuted ? PlayIcon : Volume2Icon
  const PlaybackIcon = isPlaying ? PauseIcon : PlayIcon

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
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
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

      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={handleTogglePlay}
        aria-label={isPlaying ? t('Pause video') : t('Play video')}
        className="absolute right-3 bottom-3 size-12 rounded-xl border-border bg-background/80 shadow-md backdrop-blur-lg"
      >
        <PlaybackIcon aria-hidden="true" className="size-5 fill-current" />
      </Button>
    </div>
  )
}
