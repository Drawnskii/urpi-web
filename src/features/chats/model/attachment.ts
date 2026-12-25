import { t } from '@/shared/i18n'

const MB = 1024 * 1024

// What a member may send, and WhatsApp's size limit for each (backend: media_files.py)
const SIZE_LIMITS: Record<string, number> = {
  'image/jpeg': 5 * MB,
  'image/png': 5 * MB,
  'application/pdf': 100 * MB,
}

export const ATTACHMENT_ACCEPT = Object.keys(SIZE_LIMITS).join(',')

// Copied from the backend (message_payloads.py: CAPTION_MAX_LENGTH, SHORT_TEXT_MAX_LENGTH;
// media_files.py: MAX_IMAGE_SIDE)
export const CAPTION_MAX_LENGTH = 1024
const FILE_NAME_MAX_LENGTH = 255
const MAX_IMAGE_SIDE = 4096

const PNG_SIGNATURE = '137,80,78,71,13,10,26,10'
const PNG_RGB_TYPES = [2, 6] // truecolour, with or without alpha

// Whether a PNG's header says other than 8 bits per channel, RGB or RGBA: a palette (what image
// optimizers save), grayscale or 16 bits. A file that isn't a PNG inside is left to the decoder
async function isOtherColourPng(file: File) {
  const header = new Uint8Array(await file.slice(0, 26).arrayBuffer())
  if (header.slice(0, 8).join() !== PNG_SIGNATURE) return false
  const [depth, colourType] = header.slice(24)
  return depth !== 8 || !PNG_RGB_TYPES.includes(colourType)
}

// An image's width and height, which only decoding it tells. Rejects for one that can't be read
async function decodedSize(file: File) {
  const bitmap = await createImageBitmap(file)
  const size = { width: bitmap.width, height: bitmap.height }
  bitmap.close()
  return size
}

// Why the files someone chose can't be sent; null when they can. The backend checks it all again,
// and a JPEG's colours too
export async function attachmentProblem(files: File[], readImageSize = decodedSize): Promise<string | null> {
  if (files.length > 1) return t('Attach one file at a time.')
  const [file] = files
  const limit = SIZE_LIMITS[file.type]
  if (limit === undefined) return t('Only a JPEG or PNG image, or a PDF, can be sent.')
  if (file.size === 0) return t('That file is empty.')
  if (file.size > limit) return t('That file is over {limit} MB, WhatsApp’s limit for it.', { limit: limit / MB })
  if (file.name.length > FILE_NAME_MAX_LENGTH) return t('That file\'s name is too long.')
  if (!file.type.startsWith('image/')) return null
  if (file.type === 'image/png' && (await isOtherColourPng(file))) {
    return t('WhatsApp can\'t take this PNG\'s colour format. Save it as a JPEG, or as an RGB PNG with 8 bits per channel.')
  }
  const size = await readImageSize(file).catch(() => null)
  if (!size) return t('That image can\'t be read.')
  return Math.max(size.width, size.height) > MAX_IMAGE_SIDE
    ? t('That image is over {MAX_IMAGE_SIDE} pixels on a side.', { MAX_IMAGE_SIDE })
    : null
}
