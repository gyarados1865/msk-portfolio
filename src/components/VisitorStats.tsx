import type { SupabaseClient } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { formatDate } from '../lib/dates'
import { summarize, visitDay, type Visit } from '../lib/visits'

const longest = 90
const pageSize = 1000

async function load(client: SupabaseClient) {
  const since = visitDay(Date.now() - (longest - 1) * 86_400_000)
  const all: Visit[] = []
  // The database returns at most 1000 rows at a time.
  for (;;) {
    const { data, error } = await client
      .from('site_visits')
      .select('day,path,source,views,visitors')
      .gte('day', since)
      .order('day')
      .order('path')
      .order('source')
      .range(all.length, all.length + pageSize - 1)
    if (error) throw error
    all.push(...(data as Visit[]))
    if (data.length < pageSize) return all
  }
}

/** "/projects/student-api" becomes "Projects / student api". */
function pageName(path: string) {
  if (path === '/') return 'Home'
  const name = path.slice(1).replace('/', ' / ').replaceAll('-', ' ')
  return name[0].toUpperCase() + name.slice(1)
}

export function VisitorStats({ client }: { client: SupabaseClient }) {
  const [visits, setVisits] = useState<Visit[]>()
  const [failed, setFailed] = useState(false)
  const [days, setDays] = useState(30)
  const [attempt, setAttempt] = useState(0)
  const [pointed, setPointed] = useState<number>()
  useEffect(() => {
    let current = true
    load(client).then(
      (data) => {
        if (!current) return
        setVisits(data)
        setFailed(false)
      },
      () => current && setFailed(true),
    )
    return () => {
      current = false
    }
  }, [client, attempt])

  const { views, visitors, daily, pages, sources } = summarize(
    visits ?? [],
    days,
  )
  const most = Math.max(1, ...daily.map((item) => item.views))
  const shown = pointed === undefined ? undefined : daily[pointed]
  return (
    <section aria-label="Visitors" className="visitor-stats">
      <div className="admin-section">
        <h2>Visitors</h2>
        <button
          className="text-button"
          onClick={() => setAttempt((count) => count + 1)}
        >
          Refresh
        </button>
      </div>
      {failed ? (
        <p role="alert">Could not load your visitor numbers.</p>
      ) : !visits ? (
        <p className="muted">Loading…</p>
      ) : (
        <>
          <div className="period" role="group" aria-label="Period">
            {[7, 30, longest].map((count) => (
              <button
                key={count}
                aria-pressed={days === count}
                onClick={() => {
                  setDays(count)
                  setPointed(undefined)
                }}
              >
                {count} days
              </button>
            ))}
          </div>
          <dl className="visit-totals">
            <div>
              <dt>Visitors</dt>
              <dd>{visitors.toLocaleString('en')}</dd>
            </div>
            <div>
              <dt>Page views</dt>
              <dd>{views.toLocaleString('en')}</dd>
            </div>
          </dl>
          {views === 0 ? (
            <p className="muted">No visits in this period yet.</p>
          ) : (
            <>
              <p className="chart-note">
                {shown
                  ? `${formatDate(shown.day)}: ${shown.views} page views, ${shown.visitors} visitors`
                  : `Page views per day. Busiest day: ${most}`}
              </p>
              <div
                className="visit-chart"
                aria-hidden="true"
                onPointerLeave={() => setPointed(undefined)}
              >
                {daily.map((item, index) => (
                  <div
                    key={item.day}
                    data-pointed={pointed === index || undefined}
                    onPointerEnter={() => setPointed(index)}
                    onPointerDown={() => setPointed(index)}
                  >
                    <span style={{ height: `${(item.views / most) * 100}%` }} />
                  </div>
                ))}
              </div>
              <div className="chart-ends" aria-hidden="true">
                <span>{formatDate(daily[0].day)}</span>
                <span>Today</span>
              </div>
              <div className="visit-lists">
                <Ranking
                  title="Page"
                  unit="Views"
                  items={pages}
                  name={pageName}
                />
                <Ranking title="Came from" unit="Visitors" items={sources} />
              </div>
              <details>
                <summary>Numbers for each day</summary>
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Day</th>
                      <th scope="col">Views</th>
                      <th scope="col">Visitors</th>
                    </tr>
                  </thead>
                  <tbody>
                    {daily
                      .filter((item) => item.views)
                      .reverse()
                      .map((item) => (
                        <tr key={item.day}>
                          <th scope="row">{formatDate(item.day)}</th>
                          <td>{item.views}</td>
                          <td>{item.visitors}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </details>
            </>
          )}
          <p className="muted">
            Someone who visits on two days counts as two visitors. Devices you
            have signed in on are not counted.
          </p>
        </>
      )}
    </section>
  )
}

function Ranking({
  title,
  unit,
  items,
  name = (value) => value,
}: {
  title: string
  unit: string
  items: [string, number][]
  name?: (value: string) => string
}) {
  return (
    <table>
      <thead>
        <tr>
          <th scope="col">{title}</th>
          <th scope="col">{unit}</th>
        </tr>
      </thead>
      <tbody>
        {items.slice(0, 8).map(([value, count]) => (
          <tr key={value}>
            <th scope="row">{name(value)}</th>
            <td>{count}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
