import { useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { EditorField } from './EditorField'
import {
  fieldsOf,
  findProblem,
  groups,
  kinds,
  lines,
  mediaPaths,
  slugify,
  toForm,
  toPayload,
  type Field,
} from '../lib/editor'
import { imageTypes, prepareImage, preparePdf } from '../lib/images'
import { parseRow, type Kind, type Row } from '../lib/rows'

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
  onSaved: (row: Row) => void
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

  function set(name: string, value: string) {
    setValues((current) => ({ ...current, [name]: value }))
  }
  async function removeMedia(paths: string[]) {
    if (!paths.length) return true
    return !(await client.storage.from(bucket).remove(paths)).error
  }

  async function upload(field: Field, chosen: File[]) {
    const files = field.type === 'images' ? chosen : chosen.slice(0, 1)
    if (!files.length) return
    setBusy(true)
    setMessage('Uploading…')
    let problem = ''
    for (const file of files) {
      let image: Blob
      try {
        image = await (field.type === 'file'
          ? preparePdf(file)
          : prepareImage(file))
      } catch (error) {
        problem = `${file.name}: ${(error as Error).message}`
        break
      }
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
    setMessage(problem || 'Added. Save to keep it.')
  }

  async function save(event: React.FormEvent) {
    event.preventDefault()
    const payload: Record<string, unknown> = {
      ...row?.payload,
      ...toPayload(kind, values),
      verified,
    }
    // Confirming a draft shows it. A record hidden earlier stays hidden.
    const shown = row?.payload.verified === true ? row.is_published : true
    const record = {
      kind,
      slug: slug.trim() || slugify(values[titleField] ?? ''),
      payload,
      is_published: verified && shown,
    }
    try {
      if (!record.slug) throw new Error('Add a name or a slug.')
      const problem = findProblem(kind, values, verified)
      if (problem) throw new Error(problem)
      if (verified) parseRow({ id: row?.id ?? '', ...record })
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
    const kept = mediaPaths(kind, payload)
    const previous = row ? mediaPaths(kind, row.payload) : []
    await removeMedia(
      [...new Set([...previous, ...uploads])].filter(
        (path) => !kept.includes(path),
      ),
    )
    onSaved(data as Row)
  }

  async function cancel() {
    setBusy(true)
    await removeMedia(uploads)
    onCancel()
  }

  // Skills and organizations already used elsewhere are offered while typing.
  const suggestions = {
    skills: collect(rows, (field) => field.suggest === 'skills'),
    organizations: collect(rows, (field) => field.name === 'organization'),
  }
  const render = (field: Field) =>
    field.unless && values[field.unless] ? null : (
      <EditorField
        key={field.name}
        field={field}
        value={values[field.name] ?? ''}
        busy={busy}
        min={field.after && values[field.after]}
        suggestions={field.suggest && suggestions[field.suggest]}
        onChange={(value) => set(field.name, value)}
        onUpload={(files) => upload(field, files)}
      />
    )

  return (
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
  )
}

function collect(rows: Row[], wanted: (field: Field) => boolean) {
  const found = rows.flatMap((row) =>
    groups[row.kind as Kind]
      ? fieldsOf(row.kind as Kind)
          .filter(wanted)
          .flatMap(({ name }) => row.payload[name] ?? [])
      : [],
  )
  return [
    ...new Set(found.filter((item) => typeof item === 'string' && item)),
  ].sort() as string[]
}
