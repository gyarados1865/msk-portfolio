export const imageTypes: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/avif': 'avif',
}
const uploadLimit = 5 * 1024 * 1024
const inputLimit = 25 * 1024 * 1024

/** Reads a chosen picture so that it can be edited. */
export async function openImage(file: File): Promise<ImageBitmap> {
  if (!imageTypes[file.type] || file.size > inputLimit)
    throw new Error('use a PNG, JPEG, WebP or AVIF picture up to 25 MB.')
  try {
    return await createImageBitmap(file)
  } catch {
    throw new Error('this picture could not be read.')
  }
}

/**
 * Turns the edited picture into an upload. The picture was redrawn, so hidden
 * camera data, such as the location where a photo was taken, is gone.
 */
export async function exportImage(canvas: HTMLCanvasElement): Promise<Blob> {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/webp', 0.86),
  )
  if (!blob || blob.size > uploadLimit)
    throw new Error('this picture is too large. Choose a smaller size.')
  return blob
}

export async function preparePdf(file: File): Promise<Blob> {
  if (file.type !== 'application/pdf' || file.size > uploadLimit)
    throw new Error('use a PDF up to 5 MB.')
  return file
}
