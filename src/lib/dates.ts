const months = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

/**
 * Returns YYYY-MM-DD, or '' if the value is not a date. Also reads month and
 * year text such as "July 2026", which records used before the date picker.
 */
export function toIsoDate(value: string): string {
  const text = value.trim()
  const named = /^([a-z]{3})[a-z]*\.?,?\s+(\d{4})$/i.exec(text)
  if (named) {
    const month = months.findIndex(
      (name) => name.toLowerCase() === named[1].toLowerCase(),
    )
    return month < 0
      ? ''
      : `${named[2]}-${String(month + 1).padStart(2, '0')}-01`
  }
  const iso = /^\d{4}-\d{2}$/.test(text) ? text + '-01' : text
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return ''
  const date = new Date(iso + 'T00:00:00Z')
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso)
    ? iso
    : ''
}

/** Like toIsoDate, but returns YYYY-MM if the value has no day. */
export function toPeriodDate(value: string): string {
  const iso = toIsoDate(value)
  return iso === value.trim() ? iso : iso.slice(0, 7)
}

export function formatMonth(value: string): string {
  const [year, month] = toIsoDate(value).split('-')
  return month ? `${months[Number(month) - 1]} ${year}` : value
}

export function formatDay(value: string): string {
  const day = toIsoDate(value).split('-')[2]
  return day ? `${Number(day)} ${formatMonth(value)}` : value
}

/** Shows the day only if one was chosen. */
export function formatDate(value: string): string {
  return toPeriodDate(value).length > 7 ? formatDay(value) : formatMonth(value)
}

/** Compares only the parts that both dates have. */
export function isBefore(first: string, second: string): boolean {
  const length = Math.min(first.length, second.length)
  return first.slice(0, length) < second.slice(0, length)
}

export function formatPeriod(start: string, end?: string): string {
  const from = formatDate(start)
  const to = end ? formatDate(end) : 'Present'
  return from === to ? from : `${from} — ${to}`
}

/**
 * Joins the parts of a date that is still being chosen. The day may be empty.
 * A day that the new month does not have becomes its last day.
 */
export function joinDate(year: string, month: string, day: string): string {
  if (!year && !month && !day) return ''
  if (!day) return `${year}-${month}`
  const last = new Date(Number(year) || 2000, Number(month) || 1, 0).getDate()
  const kept = String(Math.min(Number(day), last)).padStart(2, '0')
  return `${year}-${month}-${kept}`
}
