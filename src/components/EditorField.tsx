import { useId, useState } from 'react'
import { joinDate } from '../lib/dates'
import { changePins, lines, mediaPath, type Field } from '../lib/editor'
import { imageTypes } from '../lib/images'

const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

type Props = {
  field: Field
  value: string
  busy: boolean
  min?: string
  suggestions?: string[]
  onChange: (value: string) => void
  onUpload: (files: File[]) => void
}

export function EditorField(props: Props) {
  const { field, value, min, suggestions = [], onChange } = props
  const listId = useId()
  const className = field.half ? 'half' : undefined
  const label = field.label + (field.required ? ' *' : '')
  if (['image', 'images', 'file'].includes(field.type))
    return <MediaField {...props} />
  if (field.type === 'month') return <MonthField {...props} />
  if (field.type === 'tags') return <TagField {...props} />
  if (field.type === 'pins') return <PinField {...props} />
  if (field.type === 'check')
    return (
      <label className="check-field">
        <input
          type="checkbox"
          checked={value === 'yes'}
          onChange={(event) => onChange(event.target.checked ? 'yes' : '')}
        />
        {field.label}
      </label>
    )
  const shared = {
    value,
    maxLength: field.max,
    placeholder:
      field.placeholder ?? (field.type === 'url' ? 'https://' : undefined),
    onChange: (
      event: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => onChange(event.target.value),
  }
  const options = field.options ?? []
  return (
    <label className={className}>
      {label}
      {field.type === 'choice' ? (
        <select value={value} onChange={shared.onChange}>
          <option value="">Please select</option>
          {/* Keeps a value that was typed before this list existed. */}
          {[...new Set([...options, value])].filter(Boolean).map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      ) : field.type === 'area' || field.type === 'lines' ? (
        <textarea rows={(field.max ?? 0) > 1000 ? 7 : 3} {...shared} />
      ) : (
        <input
          type={field.type}
          min={min || undefined}
          list={field.suggest ? listId : undefined}
          onClick={(event) => {
            // The whole field opens the calendar, not only its small icon.
            if (field.type === 'date') event.currentTarget.showPicker?.()
          }}
          {...shared}
        />
      )}
      {field.suggest && <Suggestions id={listId} items={suggestions} />}
      {(field.hint || (field.max ?? 0) >= 300) && (
        <small className="field-note">
          <span>{field.hint}</span>
          {field.max && field.type === 'area' && (
            <span aria-hidden="true">
              {value.length}/{field.max.toLocaleString('en')}
            </span>
          )}
        </small>
      )}
    </label>
  )
}

function Suggestions({ id, items }: { id: string; items: string[] }) {
  return (
    <datalist id={id}>
      {items.map((item) => (
        <option key={item} value={item} />
      ))}
    </datalist>
  )
}

function MonthField({ field, value, onChange }: Props) {
  const [year = '', month = '', day = ''] = value.split('-')
  const days = new Date(Number(year) || 2000, Number(month) || 1, 0).getDate()
  const label = field.label + (field.required ? ' *' : '')
  const thisYear = new Date().getFullYear()
  const years = Array.from({ length: 50 }, (_, index) =>
    String(thisYear + 1 - index),
  )
  if (year && !years.includes(year)) years.push(year)
  const join = (nextYear: string, nextMonth: string, nextDay = day) =>
    onChange(joinDate(nextYear, nextMonth, nextDay))
  return (
    <fieldset className="half month-field">
      <legend>{label}</legend>
      <select
        aria-label={`${field.label} day`}
        value={day}
        onChange={(event) => join(year, month, event.target.value)}
      >
        <option value="">Day</option>
        {Array.from({ length: days }, (_, index) => (
          <option key={index} value={String(index + 1).padStart(2, '0')}>
            {index + 1}
          </option>
        ))}
      </select>
      <select
        aria-label={`${field.label} month`}
        value={month}
        onChange={(event) => join(year, event.target.value)}
      >
        <option value="">Month</option>
        {months.map((name, index) => (
          <option key={name} value={String(index + 1).padStart(2, '0')}>
            {name}
          </option>
        ))}
      </select>
      <select
        aria-label={`${field.label} year`}
        value={year}
        onChange={(event) => join(event.target.value, month)}
      >
        <option value="">Year</option>
        {years.map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>
      {field.hint && <small>{field.hint}</small>}
    </fieldset>
  )
}

function TagField({ field, value, suggestions = [], onChange }: Props) {
  const [text, setText] = useState('')
  const id = useId()
  const items = lines(value)
  function add() {
    const added = text
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
    const known = new Set(items.map((item) => item.toLowerCase()))
    const fresh = added.filter((item) => {
      const key = item.toLowerCase()
      if (known.has(key)) return false
      known.add(key)
      return true
    })
    if (fresh.length) onChange([...items, ...fresh].join('\n'))
    setText('')
  }
  return (
    <div className="tag-field">
      <label htmlFor={id}>{field.label}</label>
      {items.length > 0 && (
        <ul className="tag-list">
          {items.map((item) => (
            <li key={item}>
              {item}
              <button
                type="button"
                aria-label={`Remove ${item}`}
                onClick={() =>
                  onChange(items.filter((other) => other !== item).join('\n'))
                }
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="tag-entry">
        <input
          id={id}
          value={text}
          list={id + 'list'}
          placeholder="Type and press Enter"
          onChange={(event) => setText(event.target.value)}
          // Text that was typed but not added is kept when leaving the field.
          onBlur={add}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' && event.key !== ',') return
            event.preventDefault()
            add()
          }}
        />
        <button className="button button-quiet" type="button" onClick={add}>
          + Add
        </button>
      </div>
      <Suggestions
        id={id + 'list'}
        items={suggestions.filter((item) => !items.includes(item))}
      />
      {field.hint && <small>{field.hint}</small>}
    </div>
  )
}

function PinField({ field, value, suggestions = [], onChange }: Props) {
  const pinned = lines(value).filter((item) => suggestions.includes(item))
  const full = pinned.length >= (field.max ?? Infinity)
  return (
    <fieldset className="pin-field">
      <legend>
        {field.label} ({pinned.length} of {field.max})
      </legend>
      {suggestions.map((name) => (
        <button
          key={name}
          type="button"
          aria-pressed={pinned.includes(name)}
          disabled={full && !pinned.includes(name)}
          onClick={() => onChange(changePins(value, suggestions, name))}
        >
          {name}
        </button>
      ))}
      {!suggestions.length && <small>Add skills above first.</small>}
      {field.hint && <small>{field.hint}</small>}
    </fieldset>
  )
}

function MediaField({ field, value, busy, onChange, onUpload }: Props) {
  const file = field.type === 'file'
  const thing = file ? 'PDF' : 'picture'
  return (
    <fieldset>
      <legend>{field.label}</legend>
      {lines(value).map((url, index, all) => (
        <div className="media-row" key={url}>
          {file ? (
            <a
              className="arrow-link"
              href={url}
              target="_blank"
              rel="noreferrer"
            >
              Open current PDF
            </a>
          ) : (
            <img src={url} alt={`${field.label} ${index + 1}`} />
          )}
          <button
            className="text-button danger"
            type="button"
            disabled={busy}
            onClick={() =>
              onChange(all.filter((item) => item !== url).join('\n'))
            }
          >
            Remove {file ? 'PDF' : mediaPath(url) ? 'image' : 'link'}{' '}
            {index + 1}
          </button>
        </div>
      ))}
      <label
        className="drop-zone"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          if (!busy) onUpload([...event.dataTransfer.files])
        }}
      >
        <strong>
          {field.type === 'images'
            ? '+ Add pictures'
            : value
              ? `Replace ${thing}`
              : `+ Add a ${thing}`}
        </strong>
        <small>Choose from your device or drop here</small>
        <input
          className="sr-only"
          type="file"
          aria-label={`Upload ${field.label.toLowerCase()}`}
          accept={file ? 'application/pdf' : Object.keys(imageTypes).join(',')}
          multiple={field.type === 'images'}
          disabled={busy}
          onChange={(event) => {
            onUpload([...(event.target.files ?? [])])
            event.target.value = ''
          }}
        />
      </label>
      {field.hint && <small>{field.hint}</small>}
    </fieldset>
  )
}
