// A short two-note chime, made by the browser: there's no audio file to load

const NOTES_HZ = [880, 1175]
const NOTE_SECONDS = 0.18
const VOLUME = 0.15

let context: AudioContext | undefined
let playingUntil = 0

// Browsers play nothing until the page is clicked or typed in, and a chime asked for before that
// would sound late, at the first click
export function canPlayChime() {
  return !navigator.userActivation || navigator.userActivation.hasBeenActive
}

export function playChime() {
  if (!canPlayChime()) return
  try {
    context ??= new AudioContext()
    void context.resume()
    // Several alerts at once make one chime
    if (context.currentTime < playingUntil) return
    playingUntil = context.currentTime + NOTES_HZ.length * NOTE_SECONDS
    for (const [index, frequency] of NOTES_HZ.entries()) {
      const start = context.currentTime + index * NOTE_SECONDS
      const note = context.createOscillator()
      const volume = context.createGain()
      note.frequency.value = frequency
      volume.gain.setValueAtTime(VOLUME, start)
      volume.gain.exponentialRampToValueAtTime(0.001, start + NOTE_SECONDS)
      note.connect(volume).connect(context.destination)
      note.start(start)
      note.stop(start + NOTE_SECONDS)
    }
  } catch {
    // no audio device: the notification still shows
  }
}
