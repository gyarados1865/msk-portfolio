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

export function formatMonth(value: string): string {
  const [year, month] = toIsoDate(value).split('-')
  return month ? `${months[Number(month) - 1]} ${year}` : value
}

export function formatDay(value: string): string {
  const day = toIsoDate(value).split('-')[2]
  return day ? `${Number(day)} ${formatMonth(value)}` : value
}

export function formatPeriod(start: string, end?: string): string {
  const from = formatMonth(start)
  const to = end ? formatMonth(end) : 'Present'
  return from === to ? from : `${from} — ${to}`
}
