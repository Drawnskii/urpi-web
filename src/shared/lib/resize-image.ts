import { t } from '@/shared/i18n'

// A picture shrunk in the browser before it's sent: it fits in size × size (never enlarged); square keeps the
// middle. Rejects for a file that isn't an image
export async function resizeImage(
  file: File,
  { size, type, square = false }: { size: number; type: 'image/png' | 'image/jpeg'; square?: boolean },
) {
  const image = await createImageBitmap(file)
  const width = square ? Math.min(image.width, image.height) : image.width
  const height = square ? width : image.height
  const scale = Math.min(1, size / Math.max(width, height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  const context = canvas.getContext('2d')
  if (!context) throw new Error(t("This browser can't resize the image"))
  if (type === 'image/jpeg') {
    context.fillStyle = 'white' // JPEG has no transparency: what was see-through would turn black
    context.fillRect(0, 0, canvas.width, canvas.height)
  }
  const [left, top] = [(image.width - width) / 2, (image.height - height) / 2]
  context.drawImage(image, left, top, width, height, 0, 0, canvas.width, canvas.height)
  image.close()
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.9))
  if (!blob) throw new Error(t("Couldn't read the image"))
  return new File([blob], type === 'image/png' ? 'image.png' : 'image.jpg', { type })
}
