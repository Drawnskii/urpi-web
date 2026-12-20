// The times of day a list offers, "HH:MM": every step minutes, the end of the day, and the chosen one when it falls
// between two (a time the business already has, like 09:10, is kept)
export function timeOptions(chosen: string, step = 30) {
  const options = Array.from({ length: (24 * 60) / step }, (_, index) => {
    const minutes = index * step
    return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
  })
  options.push('23:59')
  return options.includes(chosen) ? options : [...options, chosen].sort()
}
