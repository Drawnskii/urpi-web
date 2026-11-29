// A short two-note chime, made by the browser: there's no audio file to load

const NOTES_HZ = [880, 1175]
const NOTE_SECONDS = 0.18
const VOLUME = 0.15

let context: AudioContext | undefined

export function playChime() {
  // Browsers play nothing until the page is clicked or typed in, and a chime asked for before that
  // would sound late, at the first click
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return
  try {
    context ??= new AudioContext()
    void context.resume()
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
