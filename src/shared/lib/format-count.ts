// "1,204": a count, in the viewer's locale
export function formatCount(count: number) {
  return new Intl.NumberFormat().format(count)
}
