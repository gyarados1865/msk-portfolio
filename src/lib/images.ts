export const imageTypes: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/avif': 'avif',
}
const longestSide = 1800
const uploadLimit = 5 * 1024 * 1024
const inputLimit = 25 * 1024 * 1024

/**
 * Shrinks a picture for the web. Redrawing it also drops hidden camera data,
 * such as the location where a photo was taken.
 */
export async function prepareImage(file: File): Promise<Blob> {
  if (!imageTypes[file.type] || file.size > inputLimit)
    throw new Error('use a PNG, JPEG, WebP or AVIF picture up to 25 MB.')
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error('this picture could not be read.')
  }
  const scale = Math.min(1, longestSide / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/webp', 0.86),
  )
  if (!blob || blob.size > uploadLimit)
    throw new Error('this picture is too large. Try a smaller one.')
  return blob
}

export async function preparePdf(file: File): Promise<Blob> {
  if (file.type !== 'application/pdf' || file.size > uploadLimit)
    throw new Error('use a PDF up to 5 MB.')
  return file
}
