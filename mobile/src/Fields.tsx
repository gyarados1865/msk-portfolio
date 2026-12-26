import { useState } from 'react'
import {
  Image,
  Linking,
  Pressable,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native'
import { joinDate } from '../../src/lib/dates'
import { changePins, lines, type Field } from '../../src/lib/editor'
import { themed, useTheme } from './theme'
import { Button, Select, TextButton } from './ui'

type Props = {
  field: Field
  value: string
  busy: boolean
  suggestions?: string[]
  onChange: (value: string) => void
  onAddMedia: () => void
}
const months =
  'January February March April May June July August September October November December'.split(
    ' ',
  )
const two = (value: number) => String(value).padStart(2, '0')

export function FieldInput(props: Props) {
  const { mode, color, shared } = useTheme()
  const styles = sheet[mode]
  const { field, value, onChange } = props
  if (field.type === 'check')
    return (
      <View style={styles.check}>
        <Text style={[shared.body, styles.grow]}>{field.label}</Text>
        <Switch
          accessibilityLabel={field.label}
          value={value === 'yes'}
          onValueChange={(on) => onChange(on ? 'yes' : '')}
          trackColor={{ true: color.switchOn, false: color.switchOff }}
          thumbColor={value === 'yes' ? color.accent : '#eef1ea'}
        />
      </View>
    )
  return (
    <View>
      <Text style={shared.label}>
        {field.label}
        {field.required ? ' *' : ''}
      </Text>
      <Control {...props} />
      {(field.hint || (field.max ?? 0) >= 300) && (
        <Text style={shared.note}>
          {[
            field.hint,
            field.type === 'area' && field.max
              ? `${value.length}/${field.max}`
              : '',
          ]
            .filter(Boolean)
            .join(' ')}
        </Text>
      )}
    </View>
  )
}

function Control(props: Props) {
  const { mode, color, shared } = useTheme()
  const styles = sheet[mode]
  const { field, value, onChange } = props
  switch (field.type) {
    case 'image':
    case 'images':
    case 'file':
      return <Media {...props} />
    case 'tags':
      return <Tags {...props} />
    case 'pins':
      return <Pins {...props} />
    case 'month':
    case 'date':
      return <DateParts {...props} />
    case 'choice':
      return (
        <Select
          label={field.label}
          value={value}
          placeholder="Please select"
          // Keeps a value that was saved before this list existed.
          options={[...new Set([...(field.options ?? []), value])]
            .filter(Boolean)
            .map((option) => ({ value: option, label: option }))}
          onChange={onChange}
        />
      )
  }
  const multiline = field.type === 'area' || field.type === 'lines'
  const address = field.type === 'url' || field.type === 'email'
  return (
    <TextInput
      accessibilityLabel={field.label}
      style={[
        shared.input,
        multiline && styles.area,
        (field.max ?? 0) > 1000 && styles.tall,
      ]}
      value={value}
      onChangeText={onChange}
      maxLength={field.max}
      multiline={multiline}
      placeholder={
        field.placeholder ?? (field.type === 'url' ? 'https://' : undefined)
      }
      placeholderTextColor={color.muted}
      autoCapitalize={address ? 'none' : 'sentences'}
      autoCorrect={!address}
      keyboardType={
        field.type === 'email'
          ? 'email-address'
          : field.type === 'tel'
            ? 'phone-pad'
            : field.type === 'url'
              ? 'url'
              : 'default'
      }
    />
  )
}

function DateParts({ field, value, onChange }: Props) {
  const { mode } = useTheme()
  const styles = sheet[mode]
  const [year = '', month = '', day = ''] = value.split('-')
  const full = field.type === 'date'
  const thisYear = new Date().getFullYear()
  const years = Array.from({ length: 50 }, (_, index) =>
    String(thisYear + (full ? 10 : 1) - index),
  )
  if (year && !years.includes(year)) years.push(year)
  const days = new Date(Number(year) || 2000, Number(month) || 1, 0).getDate()
  function change(next: { year?: string; month?: string; day?: string }) {
    const parts = { year, month, day, ...next }
    onChange(joinDate(parts.year, parts.month, parts.day))
  }
  return (
    <View style={styles.dates}>
      <View style={styles.day}>
        <Select
          label={`${field.label} day`}
          value={day}
          placeholder="Day"
          options={[
            ...Array.from({ length: days }, (_, index) => ({
              value: two(index + 1),
              label: String(index + 1),
            })),
          ]}
          onChange={(next) => change({ day: next })}
        />
      </View>
      <View style={styles.month}>
        <Select
          label={`${field.label} month`}
          value={month}
          placeholder="Month"
          options={months.map((name, index) => ({
            value: two(index + 1),
            label: name.slice(0, 3),
          }))}
          onChange={(next) => change({ month: next })}
        />
      </View>
      <View style={styles.year}>
        <Select
          label={`${field.label} year`}
          value={year}
          placeholder="Year"
          options={years.map((item) => ({ value: item, label: item }))}
          onChange={(next) => change({ year: next })}
        />
      </View>
    </View>
  )
}

function Tags({ field, value, suggestions = [], onChange }: Props) {
  const { mode, color, shared } = useTheme()
  const styles = sheet[mode]
  const [text, setText] = useState('')
  const items = lines(value)
  const has = (name: string) =>
    items.some((item) => item.toLowerCase() === name.toLowerCase())
  function add(input: string) {
    const next = [...items]
    for (const name of input.split(',').map((item) => item.trim()))
      if (
        name &&
        !next.some((item) => item.toLowerCase() === name.toLowerCase())
      )
        next.push(name)
    if (next.length > items.length) onChange(next.join('\n'))
    setText('')
  }
  const query = text.trim().toLowerCase()
  const offered = query
    ? suggestions
        .filter((name) => name.toLowerCase().includes(query) && !has(name))
        .slice(0, 6)
    : []
  return (
    <View style={styles.gap}>
      {items.length > 0 && (
        <View style={styles.tags}>
          {items.map((item) => (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${item}`}
              style={styles.tag}
              onPress={() =>
                onChange(items.filter((other) => other !== item).join('\n'))
              }
            >
              <Text style={styles.tagText}>{item}</Text>
              <Text style={styles.remove}>×</Text>
            </Pressable>
          ))}
        </View>
      )}
      <View style={styles.entry}>
        <TextInput
          accessibilityLabel={field.label}
          style={[shared.input, styles.grow]}
          value={text}
          onChangeText={setText}
          onSubmitEditing={() => add(text)}
          // Text that was typed but not added is kept when leaving the field.
          onBlur={() => add(text)}
          submitBehavior="submit"
          placeholder="Type and add"
          placeholderTextColor={color.muted}
        />
        <Button
          title="Add"
          label={`Add to ${field.label}`}
          onPress={() => add(text)}
        />
      </View>
      {offered.length > 0 && (
        <View style={styles.tags}>
          {offered.map((name) => (
            <Pressable
              key={name}
              accessibilityRole="button"
              accessibilityLabel={`Add ${name}`}
              style={[styles.tag, styles.offered]}
              onPress={() => add(name)}
            >
              <Text style={styles.tagText}>+ {name}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  )
}

function Pins({ field, value, suggestions = [], onChange }: Props) {
  const { mode, color, shared } = useTheme()
  const styles = sheet[mode]
  const pinned = lines(value).filter((item) => suggestions.includes(item))
  const full = pinned.length >= (field.max ?? Infinity)
  return (
    <View style={styles.gap}>
      <Text style={shared.note}>
        {suggestions.length
          ? `${pinned.length} of ${field.max} pinned`
          : 'Add skills above first.'}
      </Text>
      <View style={styles.tags}>
        {suggestions.map((name) => {
          const on = pinned.includes(name)
          const disabled = full && !on
          return (
            <Pressable
              key={name}
              accessibilityRole="button"
              accessibilityLabel={`${on ? 'Unpin' : 'Pin'} ${name}`}
              accessibilityState={{ selected: on, disabled }}
              disabled={disabled}
              style={[
                styles.tag,
                on && { backgroundColor: color.accent },
                disabled && styles.off,
              ]}
              onPress={() => onChange(changePins(value, suggestions, name))}
            >
              <Text style={[styles.tagText, on && { color: color.onAccent }]}>
                {name}
              </Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

function Media({ field, value, busy, onChange, onAddMedia }: Props) {
  const { mode } = useTheme()
  const styles = sheet[mode]
  const file = field.type === 'file'
  const urls = lines(value)
  const add = file ? 'PDF' : field.type === 'images' ? 'pictures' : 'picture'
  return (
    <View style={styles.gap}>
      {urls.map((url, index) => (
        <View key={url} style={styles.media}>
          {file ? (
            <TextButton
              title="Open current PDF"
              onPress={() => Linking.openURL(url)}
            />
          ) : (
            <Image
              source={{ uri: url }}
              style={styles.picture}
              resizeMode="contain"
              accessibilityLabel={`${field.label} ${index + 1}`}
            />
          )}
          <TextButton
            title="Remove"
            label={`Remove ${field.label} ${index + 1}`}
            danger
            disabled={busy}
            onPress={() =>
              onChange(urls.filter((item) => item !== url).join('\n'))
            }
          />
        </View>
      ))}
      <Button
        title={
          urls.length && field.type !== 'images'
            ? `Replace ${add}`
            : `Add ${add}`
        }
        label={`Upload ${field.label.toLowerCase()}`}
        disabled={busy}
        onPress={onAddMedia}
      />
    </View>
  )
}

const sheet = themed((color) => ({
  grow: { flex: 1 },
  gap: { gap: 10 },
  check: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  area: { minHeight: 96, textAlignVertical: 'top' },
  tall: { minHeight: 180 },
  dates: { flexDirection: 'row', gap: 8 },
  day: { flex: 1 },
  month: { flex: 1.5 },
  year: { flex: 1.2 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 40,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: color.accentLine,
  },
  off: { opacity: 0.4 },
  offered: { borderStyle: 'dashed' },
  tagText: { color: color.text, fontSize: 15 },
  remove: { color: color.accentText, fontSize: 18 },
  entry: { flexDirection: 'row', gap: 8 },
  media: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  picture: {
    width: 110,
    height: 80,
    borderRadius: 6,
    backgroundColor: color.card,
  },
}))
