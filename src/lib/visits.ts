export type Visit = {
  day: string
  path: string
  source: string
  views: number
  visitors: number
}

const sources: [RegExp, string][] = [
  [/(^|\.)google\./, 'Google'],
  [/(^|\.)(linkedin\.com|lnkd\.in)$|^com\.linkedin\./, 'LinkedIn'],
  [/(^|\.)github\.com$/, 'GitHub'],
  [/(^|\.)(whatsapp\.com|wa\.me)$|^com\.whatsapp$/, 'WhatsApp'],
  [/(^|\.)instagram\.com$|^com\.instagram\./, 'Instagram'],
  [/(^|\.)facebook\.com$|^com\.facebook\./, 'Facebook'],
]

/** Names the site a visitor came from. Only this name is stored. */
export function sourceName(referrer: string, ownHost: string) {
  let host: string
  try {
    host = new URL(referrer).hostname
  } catch {
    return 'Direct'
  }
  if (host === ownHost) return 'Direct'
  return sources.find(([pattern]) => pattern.test(host))?.[1] ?? 'Other'
}

/** The date in Pakistan (UTC+5), which the database also counts by. */
export function visitDay(now = Date.now()) {
  return new Date(now + 5 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

const ownerKey = 'owner-device'

/** The owner's own visits are not counted on a device they signed in on. */
export function markOwnerDevice() {
  try {
    localStorage.setItem(ownerKey, 'yes')
  } catch {
    // Storage can be blocked. Their visits are then counted.
  }
}

let lastPath = ''

/** Counts one page view. A failure must never affect the visitor. */
export function countVisit(pathname: string) {
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY
  const page = pathname.replace(/(.)\/+$/, '$1')
  if (!url || !key || page === '/admin' || page === lastPath) return
  if (location.hostname === 'localhost' || navigator.webdriver) return
  let first = false
  try {
    if (localStorage.getItem(ownerKey)) return
    const today = visitDay()
    first = localStorage.getItem('last-visit') !== today
    if (first) localStorage.setItem('last-visit', today)
  } catch {
    // Without storage the view still counts, but not as a new visitor.
  }
  lastPath = page
  fetch(`${url}/rest/v1/rpc/count_visit`, {
    method: 'POST',
    keepalive: true,
    headers: { apikey: key, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      page,
      came_from: sourceName(document.referrer, location.hostname),
      new_visitor: first,
    }),
  }).catch(() => undefined)
}

/** Totals for the last `days` days, ending today. Quiet days are zero. */
export function summarize(visits: Visit[], days: number, now = Date.now()) {
  const daily = Array.from({ length: days }, (_, index) => ({
    day: visitDay(now - (days - 1 - index) * 86_400_000),
    views: 0,
    visitors: 0,
  }))
  const byDay = new Map(daily.map((item) => [item.day, item]))
  const pages = new Map<string, number>()
  const from = new Map<string, number>()
  let views = 0
  let visitors = 0
  for (const visit of visits) {
    const day = byDay.get(visit.day)
    if (!day) continue
    day.views += visit.views
    day.visitors += visit.visitors
    views += visit.views
    visitors += visit.visitors
    pages.set(visit.path, (pages.get(visit.path) ?? 0) + visit.views)
    if (visit.visitors)
      from.set(visit.source, (from.get(visit.source) ?? 0) + visit.visitors)
  }
  const ranked = (map: Map<string, number>) =>
    [...map].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  return { views, visitors, daily, pages: ranked(pages), sources: ranked(from) }
}
