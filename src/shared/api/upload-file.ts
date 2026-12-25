import { t } from '@/shared/i18n'

// PUTs a file to a signed URL of the bucket. Not our backend: no session, tenant or JSON, and exactly
// the headers the URL was signed with. XMLHttpRequest, since fetch doesn't say how much it has sent:
// onProgress gets the whole percentage as it goes. Rejects on any failure: an expired URL answers
// without CORS headers, so the browser can't say more
export function uploadFile(
  url: string,
  headers: Record<string, string>,
  file: File,
  onProgress?: (percent: number) => void,
) {
  return new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest() // sends no cookie to another origin
    const fail = () => reject(new Error(t("Couldn't upload the file. Try again.")))
    request.open('PUT', url)
    for (const [name, value] of Object.entries(headers)) request.setRequestHeader(name, value)
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(Math.floor((event.loaded / event.total) * 100))
    }
    request.onload = () => (request.status >= 200 && request.status < 300 ? resolve() : fail())
    request.onerror = fail
    request.onabort = fail
    request.send(file)
  })
}
