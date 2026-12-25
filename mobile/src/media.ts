import type { SupabaseClient } from '@supabase/supabase-js'
import { randomUUID } from 'expo-crypto'
import * as DocumentPicker from 'expo-document-picker'
import { File, Paths } from 'expo-file-system'
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator'
import * as ImagePicker from 'expo-image-picker'
import { Platform } from 'react-native'
import type { Kind } from '../../src/lib/rows'

export const bucket = 'content-media'
const editSide = 3000
const limit = 5 * 1024 * 1024
type Upload = { data: ArrayBuffer; type: string; extension: string }

async function read(uri: string) {
  return Platform.OS === 'web'
    ? (await fetch(uri)).arrayBuffer()
    : new File(uri).arrayBuffer()
}

/** Opens the phone's files. Returns nothing if the owner cancels. */
export async function pickPdf(): Promise<Upload | undefined> {
  const result = await DocumentPicker.getDocumentAsync({
    type: 'application/pdf',
  })
  if (result.canceled) return
  const data = await read(result.assets[0].uri)
  return { data, type: 'application/pdf', extension: 'pdf' }
}

/** Opens the phone's photos. The list is empty if the owner cancels. */
export async function pickPhotos(several: boolean) {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: several,
  })
  return result.canceled ? [] : result.assets
}

/** Makes a photo small enough to edit smoothly, as a data address. */
export async function openPhoto(photo: ImagePicker.ImagePickerAsset) {
  const context = ImageManipulator.manipulate(photo.uri)
  if (Math.max(photo.width, photo.height) > editSide)
    context.resize(
      photo.width >= photo.height ? { width: editSide } : { height: editSide },
    )
  const image = await context.renderAsync()
  const saved = await image.saveAsync({
    format: SaveFormat.WEBP,
    compress: 0.95,
    base64: true,
  })
  // Browsers return a whole data address here. Phones return only the text.
  const text = saved.base64 ?? ''
  return text.startsWith('data:') ? text : 'data:image/webp;base64,' + text
}

/** Turns the editor's result into an upload. */
export async function editedPhoto(image: string): Promise<Upload> {
  const text = image.slice(image.indexOf(',') + 1)
  const webp = { type: 'image/webp', extension: 'webp' }
  if (image.startsWith('data:image/webp'))
    return {
      ...webp,
      data: Uint8Array.from(atob(text), (part) => part.charCodeAt(0)).buffer,
    }
  // iPhones give a PNG, which is much larger.
  const file = new File(Paths.cache, randomUUID() + '.png')
  file.write(text, { encoding: 'base64' })
  try {
    const picture = await ImageManipulator.manipulate(file.uri).renderAsync()
    const saved = await picture.saveAsync({
      format: SaveFormat.WEBP,
      compress: 0.86,
    })
    return { ...webp, data: await read(saved.uri) }
  } finally {
    file.delete()
  }
}

export async function upload(client: SupabaseClient, kind: Kind, file: Upload) {
  if (file.data.byteLength > limit)
    throw new Error('This file is too large. The limit is 5 MB.')
  const path = `${kind}/${randomUUID()}.${file.extension}`
  const storage = client.storage.from(bucket)
  const { error } = await storage.upload(path, file.data, {
    contentType: file.type,
    cacheControl: '31536000',
  })
  if (error) throw new Error(error.message)
  return { path, url: storage.getPublicUrl(path).data.publicUrl }
}

export async function removeMedia(client: SupabaseClient, paths: string[]) {
  if (!paths.length) return true
  return !(await client.storage.from(bucket).remove(paths)).error
}
