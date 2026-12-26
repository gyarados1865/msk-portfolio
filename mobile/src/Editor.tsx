import type { SupabaseClient } from '@supabase/supabase-js'
import { useEffect, useRef, useState } from 'react'
import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native'
import {
  buildRecord,
  groups,
  kinds,
  lines,
  pinChoices,
  rowTitle,
  slugify,
  suggestionsFrom,
  toForm,
  unusedMedia,
  type Field,
} from '../../src/lib/editor'
import type { Kind, Row } from '../../src/lib/rows'
import { syncSkills } from '../../src/lib/skills'
import { FieldInput } from './Fields'
import {
  editedPhoto,
  openPhoto,
  pickPdf,
  pickPhotos,
  removeMedia,
  upload,
} from './media'
import { PictureEditor, type PictureEdit } from './PictureEditor'
import { themed, useTheme } from './theme'
import { Button, Confirm, TextButton } from './ui'

export function Editor({
  client,
  kind,
  row,
  rows,
  onSaved,
  onCancel,
}: {
  client: SupabaseClient
  kind: Kind
  row: Row | null
  rows: Row[]
  onSaved: (rows: Row[], message: string) => void
  onCancel: () => void
}) {
  const { mode, color, shared } = useTheme()
  const styles = sheet[mode]
  const details = kinds.find((item) => item.value === kind)!
  const [values, setValues] = useState(() => toForm(kind, row?.payload ?? {}))
  const [slug, setSlug] = useState(row?.slug ?? (details.single ? kind : ''))
  const [verified, setVerified] = useState(row?.payload.verified === true)
  const [uploads, setUploads] = useState<string[]>([])
  const [more, setMore] = useState(false)
  const [busy, setBusy] = useState(false)
  const [changed, setChanged] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [message, setMessage] = useState('')
  const [picture, setPicture] = useState<PictureEdit>()
  const suggestions = suggestionsFrom(rows)

  function set(name: string, value: string) {
    setChanged(true)
    setValues((current) => ({ ...current, [name]: value }))
  }
  async function leave() {
    setLeaving(false)
    setBusy(true)
    await removeMedia(client, uploads)
    onCancel()
  }
  function askToLeave() {
    if (busy) return
    if (changed) setLeaving(true)
    else void leave()
  }
  const back = useRef(askToLeave)
  useEffect(() => {
    back.current = askToLeave
  })
  useEffect(() => {
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      back.current()
      return true
    })
    return () => listener.remove()
  }, [])

  /** Lets the owner edit the picture. Returns nothing if it was skipped. */
  async function editPhoto(image: string, title: string) {
    try {
      return await new Promise<string | undefined>((finish, fail) =>
        setPicture({ image, title, finish, fail }),
      )
    } finally {
      setPicture(undefined)
    }
  }

  async function addMedia(field: Field) {
    setBusy(true)
    setMessage('')
    let added = 0
    try {
      const pdf = field.type === 'file'
      const chosen = pdf ? [await pickPdf()] : []
      const photos = pdf ? [] : await pickPhotos(field.type === 'images')
      for (const [index, item] of [...chosen, ...photos].entries()) {
        let file = item && 'data' in item ? item : undefined
        if (item && 'uri' in item) {
          setMessage('Opening picture…')
          const edited = await editPhoto(
            await openPhoto(item),
            photos.length > 1
              ? `Edit picture ${index + 1} of ${photos.length}`
              : 'Edit picture',
          )
          if (edited) file = await editedPhoto(edited)
        }
        if (!file) continue
        setMessage('Uploading…')
        const { path, url } = await upload(client, kind, file)
        added++
        setUploads((current) => [...current, path])
        setChanged(true)
        setValues((current) => ({
          ...current,
          [field.name]:
            field.type === 'images'
              ? [...lines(current[field.name] ?? ''), url].join('\n')
              : url,
        }))
      }
      setMessage(added ? 'Added. Save to keep it.' : '')
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'This could not be added.',
      )
    }
    setBusy(false)
  }

  async function save() {
    let record: ReturnType<typeof buildRecord>
    try {
      record = buildRecord(kind, row, { values, slug, verified })
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Check the fields.')
      return
    }
    setBusy(true)
    setMessage('Saving…')
    const table = client.from('content_items')
    const { data, error } = await (
      row ? table.update(record).eq('id', row.id) : table.insert(record)
    )
      .select('id,kind,slug,payload,is_published')
      .single()
    if (error) {
      setBusy(false)
      setMessage(
        error.code === '23505'
          ? 'Another record already uses this page address.'
          : error.message,
      )
      return
    }
    await removeMedia(client, unusedMedia(kind, row, record.payload, uploads))
    const columns = 'id,kind,slug,payload,is_published'
    const skills = await syncSkills(data as Row, {
      load: () =>
        client
          .from('content_items')
          .select(columns)
          .eq('kind', 'skills')
          .limit(1)
          .maybeSingle(),
      save: (id, change) => {
        const items = client.from('content_items')
        return (id ? items.update(change).eq('id', id) : items.insert(change))
          .select(columns)
          .single()
      },
    })
    onSaved(skills.row ? [data as Row, skills.row] : [data as Row], skills.note)
  }

  const render = (field: Field) =>
    field.unless && values[field.unless] ? null : (
      <FieldInput
        key={field.name}
        field={field}
        value={values[field.name] ?? ''}
        busy={busy}
        suggestions={
          field.type === 'pins'
            ? pinChoices(values)
            : field.suggest && suggestions[field.suggest]
        }
        onChange={(value) => set(field.name, value)}
        onAddMedia={() => addMedia(field)}
      />
    )
  const main = groups[kind].filter((group) => !group.more)
  const extra = groups[kind].filter((group) => group.more)

  return (
    <KeyboardAvoidingView
      style={styles.grow}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.form}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={shared.heading} accessibilityRole="header">
          {row
            ? `Edit ${rowTitle(row)}`
            : details.add || `Set up ${details.label.toLowerCase()}`}
        </Text>
        <Text style={shared.note}>* Required before it can be shown.</Text>
        {main.map((group, index) => (
          <View key={index} style={styles.group}>
            {group.title && (
              <Text style={shared.subheading}>{group.title}</Text>
            )}
            {group.fields.map(render)}
          </View>
        ))}
        {(extra.length > 0 || !details.single) && (
          <TextButton
            title={more ? 'Hide more options' : 'Show more options'}
            onPress={() => setMore(!more)}
          />
        )}
        {more &&
          extra.map((group, index) => (
            <View key={index} style={styles.group}>
              {group.fields.map(render)}
            </View>
          ))}
        {more && !details.single && (
          <View>
            <Text style={shared.label}>Page address</Text>
            <TextInput
              accessibilityLabel="Page address"
              style={shared.input}
              value={slug}
              onChangeText={(next) => {
                setChanged(true)
                setSlug(next)
              }}
              placeholder={slugify(values[details.title] ?? '')}
              placeholderTextColor={color.muted}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <Text style={shared.note}>
              The last part of the link. Leave empty to use the name.
            </Text>
          </View>
        )}
      </ScrollView>
      <View style={styles.bar}>
        <View style={styles.confirm}>
          <Text style={[shared.body, styles.grow]}>
            This is true and can be shown on my website
          </Text>
          <Switch
            accessibilityLabel="This is true and can be shown on my website"
            value={verified}
            onValueChange={(on) => {
              setChanged(true)
              setVerified(on)
            }}
            trackColor={{ true: color.switchOn, false: color.switchOff }}
            thumbColor={verified ? color.accent : '#eef1ea'}
          />
        </View>
        {message !== '' && (
          <Text style={shared.note} accessibilityLiveRegion="polite">
            {message}
          </Text>
        )}
        <View style={styles.buttons}>
          <Button title="Save" kind="primary" disabled={busy} onPress={save} />
          <Button title="Cancel" disabled={busy} onPress={askToLeave} />
        </View>
      </View>
      {picture && <PictureEditor key={picture.title} {...picture} />}
      {leaving && (
        <Confirm
          title="Discard your changes?"
          message="Anything you changed here will be lost."
          action="Discard"
          onConfirm={leave}
          onCancel={() => setLeaving(false)}
        />
      )}
    </KeyboardAvoidingView>
  )
}

const sheet = themed((color) => ({
  grow: { flex: 1 },
  form: { padding: 20, paddingBottom: 40, gap: 20 },
  group: { gap: 18 },
  bar: {
    borderTopWidth: 1,
    borderTopColor: color.strongLine,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  confirm: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  buttons: { flexDirection: 'row', gap: 10, marginTop: 10 },
}))
