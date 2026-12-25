// The browser tab's title has two things to say, each from its own part of the app: how many notifications are
// unread and which page is on screen. "(3) Chats · Urpi"
export function tabTitle(unread: number, page: string | undefined, app: string) {
  const name = page ? `${page} · ${app}` : app
  return unread > 0 ? `(${unread}) ${name}` : name
}

let app: string | undefined // the HTML's own title, read before the first change to it
const shown: { unread: number; page?: string } = { unread: 0 }

/** Changes one of the two, leaving the other as it was */
export function setTabTitle(change: Partial<typeof shown>) {
  app ??= document.title
  Object.assign(shown, change)
  document.title = tabTitle(shown.unread, shown.page, app)
}
