import { useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { EditorField } from './EditorField'
import { PictureEditor, type PictureEdit } from './PictureEditor'
import {
  buildRecord,
  groups,
  kinds,
  lines,
  pinChoices,
  slugify,
  suggestionsFrom,
  toForm,
  unusedMedia,
  type Field,
} from '../lib/editor'
import { exportImage, imageTypes, openImage, preparePdf } from '../lib/images'
import type { Kind, Row } from '../lib/rows'
import { syncSkills } from '../lib/skills'

const bucket = 'content-media'

export function ContentEditor({
  client,
  kind,
  row,
  rows = [],
  onSaved,
  onCancel,
}: {
  client: SupabaseClient
  kind: Kind
  row: Row | null
  rows?: Row[]
  onSaved: (rows: Row[], message: string) => void
  onCancel: () => void
}) {
  const {
    title: titleField,
    label,
    add,
    single,
  } = kinds.find((item) => item.value === kind)!
  const [values, setValues] = useState(() => toForm(kind, row?.payload ?? {}))
  const [slug, setSlug] = useState(row?.slug ?? (single ? kind : ''))
  const [verified, setVerified] = useState(row?.payload.verified === true)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [uploads, setUploads] = useState<string[]>([])
  const [picture, setPicture] = useState<PictureEdit>()

  function set(name: string, value: string) {
    setValues((current) => ({ ...current, [name]: value }))
  }
  async function removeMedia(paths: string[]) {
    if (!paths.length) return true
    return !(await client.storage.from(bucket).remove(paths)).error
  }

  /** Lets the owner edit the picture. Returns nothing if it was skipped. */
  async function editImage(file: File, title: string) {
    const opened = await openImage(file)
    try {
      const canvas = await new Promise<HTMLCanvasElement | undefined>(
        (finish) => setPicture({ picture: opened, title, finish }),
      )
      return canvas && (await exportImage(canvas))
    } finally {
      setPicture(undefined)
      opened.close()
    }
  }

  async function upload(field: Field, chosen: File[]) {
    const files = field.type === 'images' ? chosen : chosen.slice(0, 1)
    if (!files.length) return
    setBusy(true)
    setMessage('')
    let problem = ''
    let added = 0
    for (const [index, file] of files.entries()) {
      let image: Blob | undefined
      try {
        image = await (field.type === 'file'
          ? preparePdf(file)
          : editImage(
              file,
              files.length > 1
                ? `Edit picture ${index + 1} of ${files.length}`
                : 'Edit picture',
            ))
      } catch (error) {
        problem = `${file.name}: ${(error as Error).message}`
        break
      }
      if (!image) continue
      setMessage('Uploading…')
      const path = `${kind}/${crypto.randomUUID()}.${imageTypes[image.type] ?? 'pdf'}`
      const storage = client.storage.from(bucket)
      const { error } = await storage.upload(path, image, {
        contentType: image.type,
        cacheControl: '31536000',
      })
      if (error) {
        problem = `${file.name}: ${error.message}`
        break
      }
      const url = storage.getPublicUrl(path).data.publicUrl
      added++
      setUploads((current) => [...current, path])
      setValues((current) => ({
        ...current,
        [field.name]:
          field.type === 'images'
            ? [...lines(current[field.name] ?? ''), url].join('\n')
            : url,
      }))
    }
    setBusy(false)
    setMessage(problem || (added ? 'Added. Save to keep it.' : ''))
  }

  async function save(event: React.FormEvent) {
    event.preventDefault()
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
          ? 'Another record already uses this slug.'
          : error.message,
      )
      return
    }
    await removeMedia(unusedMedia(kind, row, record.payload, uploads))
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

  async function cancel() {
    setBusy(true)
    await removeMedia(uploads)
    onCancel()
  }

  const suggestions = suggestionsFrom(rows)
  const render = (field: Field) =>
    field.unless && values[field.unless] ? null : (
      <EditorField
        key={field.name}
        field={field}
        value={values[field.name] ?? ''}
        busy={busy}
        min={field.after && values[field.after]}
        suggestions={
          field.type === 'pins'
            ? pinChoices(values)
            : field.suggest && suggestions[field.suggest]
        }
        onChange={(value) => set(field.name, value)}
        onUpload={(files) => upload(field, files)}
      />
    )

  return (
    <>
      {picture && <PictureEditor {...picture} />}
      <form className="admin-form content-editor" onSubmit={save}>
        <h2 className="display-small">
          {row || single
            ? `Edit ${String(row?.payload[titleField] || label)}`
            : add}
        </h2>
        <p className="muted">* Required before it can be shown.</p>
        {groups[kind].map((group, index) =>
          group.more ? (
            <details key={index}>
              <summary>{group.title}</summary>
              <div className="field-grid">{group.fields.map(render)}</div>
            </details>
          ) : (
            <section key={index}>
              {group.title && <h3>{group.title}</h3>}
              <div className="field-grid">{group.fields.map(render)}</div>
            </section>
          ),
        )}
        {!single && (
          <details>
            <summary>Page address</summary>
            <label>
              Slug
              <input
                value={slug}
                placeholder={slugify(values[titleField] ?? '')}
                onChange={(event) => setSlug(event.target.value)}
              />
              <small>
                The last part of the link. Leave empty to use the name.
              </small>
            </label>
          </details>
        )}
        <div className="save-bar">
          <label className="check-field">
            <input
              type="checkbox"
              checked={verified}
              onChange={(event) => setVerified(event.target.checked)}
            />
            This is true and can be shown on my website
          </label>
          <p role="status">{message}</p>
          <div className="button-row">
            <button className="button button-primary" disabled={busy}>
              Save
            </button>
            <button
              className="button button-quiet"
              type="button"
              disabled={busy}
              onClick={cancel}
            >
              Cancel
            </button>
          </div>
        </div>
      </form>
    </>
  )
}
