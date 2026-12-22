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
  const [owner, setOwner] = useState(false)
  const [rows, setRows] = useState<ContentRow[]>([])
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (!supabase) return
    const client = supabase
    let version = 0
    const { data: listener } = client.auth.onAuthStateChange(
      (_event, nextSession) => {
        const current = ++version
        setSession(Boolean(nextSession))
        setOwner(false)
        setRows([])
        if (!nextSession) return
        setStatus('Checking access…')
        // Wait until the auth callback releases the Supabase session lock.
        window.setTimeout(async () => {
          if (current !== version) return
          const access = await client.rpc('is_owner')
          if (current !== version) return
          if (access.error || access.data !== true) {
            setStatus('Owner access required.')
            return
          }
          const { data, error } = await client
            .from('content_items')
            .select('id,kind,slug,payload,is_published')
            .order('kind')
          if (current !== version) return
          if (error) {
            setStatus('Could not load content.')
            return
          }
          setRows(data as ContentRow[])
          setOwner(true)
          setStatus('')
        }, 0)
      },
    )
    return () => {
      version++
      listener.subscription.unsubscribe()
    }
  }, [])

  async function signIn(event: React.FormEvent) {
    event.preventDefault()
    if (!supabase) return
    setStatus('Signing in…')
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) setStatus(error.message)
    else setPassword('')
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
      .select('id')
      .single()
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
    try {
      const response = await fetch('/api/publish', {
        method: 'POST',
        headers: data.session
          ? { Authorization: `Bearer ${data.session.access_token}` }
          : {},
      })
      const result = await response.json()
      setStatus(
        response.ok && result.ok === true
          ? 'Publish request accepted.'
          : 'Publish request failed.',
      )
    } catch {
      setStatus('Publish service unavailable.')
    }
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
      ) : !owner ? (
        <div>
          <p role="status">{status}</p>
          <button className="button button-quiet" onClick={signOut}>
            Sign out
          </button>
        </div>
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
            Only verified records marked for publication appear after a
            successful rebuild.
          </p>
          <div className="admin-table">
            {rows.length ? (
              rows.map((row) => (
                <div className="admin-row" key={row.id}>
                  <span>
                    <strong>{row.kind}</strong>
                    <small>{row.slug}</small>
                  </span>
                  <button
                    className="text-button"
                    disabled={
                      !row.is_published && row.payload?.verified !== true
                    }
                    onClick={() => toggle(row)}
                  >
                    {row.is_published
                      ? 'Hide'
                      : row.payload?.verified === true
                        ? 'Include'
                        : 'Unverified'}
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
