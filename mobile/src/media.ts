import type { SupabaseClient } from '@supabase/supabase-js'
import { randomUUID } from 'expo-crypto'
import * as DocumentPicker from 'expo-document-picker'
import { File } from 'expo-file-system'
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator'
import * as ImagePicker from 'expo-image-picker'
import { Platform } from 'react-native'
import type { Field } from '../../src/lib/editor'
import type { Kind } from '../../src/lib/rows'

export const bucket = 'content-media'
const longestSide = 1800
const limit = 5 * 1024 * 1024
type Upload = { data: ArrayBuffer; type: string; extension: string }

async function read(uri: string) {
  return Platform.OS === 'web'
    ? (await fetch(uri)).arrayBuffer()
    : new File(uri).arrayBuffer()
}

/** Shrinks a photo. Saving it again also drops hidden location data. */
async function preparePhoto(photo: ImagePicker.ImagePickerAsset) {
  const context = ImageManipulator.manipulate(photo.uri)
  if (Math.max(photo.width, photo.height) > longestSide)
    context.resize(
      photo.width >= photo.height
        ? { width: longestSide }
        : { height: longestSide },
    )
  const image = await context.renderAsync()
  const saved = await image.saveAsync({
    format: SaveFormat.WEBP,
    compress: 0.86,
  })
  return { data: await read(saved.uri), type: 'image/webp', extension: 'webp' }
}

/** Opens the phone's picker. Returns nothing if the owner cancels. */
export async function pick(field: Field): Promise<Upload[]> {
  if (field.type === 'file') {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/pdf',
    })
    if (result.canceled) return []
    const data = await read(result.assets[0].uri)
    return [{ data, type: 'application/pdf', extension: 'pdf' }]
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: field.type === 'images',
  })
  if (result.canceled) return []
  const uploads: Upload[] = []
  for (const photo of result.assets) uploads.push(await preparePhoto(photo))
  return uploads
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
