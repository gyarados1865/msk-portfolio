import { useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import {
  fields,
  kinds,
  lines,
  mediaPath,
  mediaPaths,
  slugify,
  toForm,
  toPayload,
  type Field,
} from '../lib/editor'
import { parseRow, type Kind, type Row } from '../lib/rows'

const bucket = 'content-media'
const extensions: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/avif': 'avif',
}

export function ContentEditor({
  client,
  row,
  onSaved,
  onCancel,
}: {
  client: SupabaseClient
  row: Row | null
  onSaved: (row: Row) => void
  onCancel: () => void
}) {
  const [kind, setKind] = useState((row?.kind as Kind) ?? 'project')
  const [values, setValues] = useState(() => toForm(kind, row?.payload ?? {}))
  const [slug, setSlug] = useState(row?.slug ?? '')
  const [verified, setVerified] = useState(row?.payload.verified === true)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [uploads, setUploads] = useState<string[]>([])
  const titleField = kinds.find((item) => item.value === kind)!.title

  function set(name: string, value: string) {
    setValues((current) => ({ ...current, [name]: value }))
  }
  async function removeMedia(paths: string[]) {
    if (!paths.length) return true
    return !(await client.storage.from(bucket).remove(paths)).error
  }

  async function upload(field: Field, input: HTMLInputElement) {
    const files = [...(input.files ?? [])]
    if (!files.length) return
    setBusy(true)
    setMessage('Uploading…')
    let problem = ''
    for (const file of files) {
      const extension = extensions[file.type]
      if (!extension || file.size > 5 * 1024 * 1024) {
        problem = `${file.name}: use a PNG, JPEG, WebP or AVIF image up to 5 MB.`
        break
      }
      const path = `${kind}/${crypto.randomUUID()}.${extension}`
      const storage = client.storage.from(bucket)
      const { error } = await storage.upload(path, file, {
        contentType: file.type,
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
    input.value = ''
    setBusy(false)
    setMessage(problem || 'Uploaded. Save the record to keep it.')
  }

  async function save(event: React.FormEvent) {
    event.preventDefault()
    const payload: Record<string, unknown> = {
      ...row?.payload,
      ...toPayload(kind, values),
      verified,
    }
    const record = {
      kind,
      slug: slug.trim() || slugify(values[titleField] ?? ''),
      payload,
      is_published: verified && (row?.is_published ?? false),
    }
    try {
      if (!record.slug) throw new Error('Add a name or a slug.')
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

  return (
    <form className="admin-form content-editor" onSubmit={save}>
      <h2>{row ? `Edit ${row.slug}` : 'Add a record'}</h2>
      {!row && (
        <label>
          Type
          <select
            value={kind}
            disabled={uploads.length > 0}
            onChange={(event) => {
              const next = event.target.value as Kind
              setKind(next)
              setValues(toForm(next, {}))
            }}
          >
            {kinds.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      )}
      {fields[kind].map((field) => (
        <EditorField
          key={kind + field.name}
          field={field}
          value={values[field.name] ?? ''}
          busy={busy}
          onChange={(value) => set(field.name, value)}
          onUpload={(input) => upload(field, input)}
        />
      ))}
      <label>
        Slug
        <input
          value={slug}
          placeholder={slugify(values[titleField] ?? '')}
          onChange={(event) => setSlug(event.target.value)}
        />
        <small>
          Used in the page address. Leave empty to use the name shown.
        </small>
      </label>
      <label className="check-field">
        <input
          type="checkbox"
          checked={verified}
          onChange={(event) => setVerified(event.target.checked)}
        />
        Everything here is true and can be public
      </label>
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
      <p role="status">{message}</p>
    </form>
  )
}

function EditorField({
  field,
  value,
  busy,
  onChange,
  onUpload,
}: {
  field: Field
  value: string
  busy: boolean
  onChange: (value: string) => void
  onUpload: (input: HTMLInputElement) => void
}) {
  const label = field.label + (field.required ? ' *' : '')
  if (field.type === 'image' || field.type === 'images')
    return (
      <fieldset>
        <legend>{label}</legend>
        {lines(value).map((url, index, all) => (
          <div className="media-row" key={url}>
            <img src={url} alt={`${field.label} ${index + 1}`} />
            <button
              className="text-button"
              type="button"
              disabled={busy}
              onClick={() =>
                onChange(all.filter((item) => item !== url).join('\n'))
              }
            >
              Remove {mediaPath(url) ? 'image' : 'link'} {index + 1}
            </button>
          </div>
        ))}
        <input
          type="file"
          aria-label={`Upload ${field.label.toLowerCase()}`}
          accept={Object.keys(extensions).join(',')}
          multiple={field.type === 'images'}
          disabled={busy}
          onChange={(event) => onUpload(event.target)}
        />
      </fieldset>
    )
  const shared = {
    value,
    onChange: (
      event: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => onChange(event.target.value),
  }
  return (
    <label>
      {label}
      {field.type === 'choice' ? (
        <select {...shared}>
          <option value="">Choose one</option>
          {field.options!.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      ) : field.type === 'area' || field.type === 'lines' ? (
        <textarea rows={4} {...shared} />
      ) : (
        <input
          type={field.type}
          placeholder={field.type === 'url' ? 'https://' : undefined}
          {...shared}
        />
      )}
      {field.hint && <small>{field.hint}</small>}
    </label>
  )
}
