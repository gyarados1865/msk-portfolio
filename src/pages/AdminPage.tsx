import { useEffect, useState } from 'react'
import { RouteMeta } from '../components/RouteMeta'
import { SectionHeading } from '../components/SectionHeading'
import { supabase, supabaseConfigured } from '../lib/supabase'

type ContentRow = {
  id: string
  kind: string
  slug: string
  payload: Record<string, unknown>
  is_published: boolean
}

export function AdminPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [session, setSession] = useState(false)
  const [rows, setRows] = useState<ContentRow[]>([])
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (!supabase) return
    supabase.auth
      .getSession()
      .then(({ data }) => setSession(Boolean(data.session)))
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => setSession(Boolean(nextSession)),
    )
    return () => listener.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    if (!supabase || !session) return
    supabase
      .from('content_items')
      .select('id,kind,slug,payload,is_published')
      .order('kind')
      .then(({ data, error }) => {
        if (error) setStatus(error.message)
        else setRows((data as ContentRow[]) || [])
      })
  }, [session])

  async function signIn(event: React.FormEvent) {
    event.preventDefault()
    if (!supabase) return
    setStatus('Signing in…')
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    setStatus(error ? error.message : 'Signed in.')
  }
  async function signOut() {
    await supabase?.auth.signOut()
    setRows([])
    setStatus('Signed out.')
  }
  async function toggle(row: ContentRow) {
    if (!supabase) return
    const { error } = await supabase
      .from('content_items')
      .update({ is_published: !row.is_published })
      .eq('id', row.id)
    if (error) setStatus(error.message)
    else
      setRows((current) =>
        current.map((item) =>
          item.id === row.id
            ? { ...item, is_published: !row.is_published }
            : item,
        ),
      )
  }
  async function publish() {
    setStatus('Publishing…')
    const { data } = (await supabase?.auth.getSession()) || {
      data: { session: null },
    }
    const response = await fetch(
      import.meta.env.VITE_VERCEL_PUBLISH_ENDPOINT || '/api/publish',
      {
        method: 'POST',
        headers: data.session
          ? { Authorization: `Bearer ${data.session.access_token}` }
          : {},
      },
    )
    setStatus(
      response.ok ? 'Publish request accepted.' : 'Publish request failed.',
    )
  }

  return (
    <div className="page-container page-top admin-page">
      <RouteMeta
        title="Owner login — Muhammad Sibtain Khan"
        description="Owner administration."
        noindex
      />
      <SectionHeading
        eyebrow="Owner login"
        title="Private publishing tools."
        intro="This route is not linked from public navigation. Supabase must be configured before the editor can connect."
      />
      {!supabaseConfigured ? (
        <div className="admin-notice">
          <h2>Supabase is not configured</h2>
          <p>
            Add the public Supabase URL and anon key to the deployment
            environment. Never place a service-role key in the browser.
          </p>
        </div>
      ) : !session ? (
        <form className="admin-form" onSubmit={signIn}>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          <button className="button button-primary" type="submit">
            Sign in
          </button>
          {status && <p role="status">{status}</p>}
        </form>
      ) : (
        <div className="admin-editor">
          <div className="admin-toolbar">
            <span>Owner session active</span>
            <div className="button-row">
              <button className="button button-primary" onClick={publish}>
                Publish
              </button>
              <button className="button button-quiet" onClick={signOut}>
                Sign out
              </button>
            </div>
          </div>
          <p className="muted">
            Content records are stored as typed JSON payloads in Supabase.
            Add/edit/delete flows can be extended without exposing the
            service-role key.
          </p>
          <div className="admin-table">
            {rows.length ? (
              rows.map((row) => (
                <div className="admin-row" key={row.id}>
                  <span>
                    <strong>{row.kind}</strong>
                    <small>{row.slug}</small>
                  </span>
                  <button className="text-button" onClick={() => toggle(row)}>
                    {row.is_published ? 'Hide' : 'Publish'}
                  </button>
                </div>
              ))
            ) : (
              <p className="muted">No content records loaded yet.</p>
            )}
          </div>
          {status && <p role="status">{status}</p>}
        </div>
      )}
    </div>
  )
}
