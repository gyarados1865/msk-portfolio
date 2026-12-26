import { useEffect, useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { ContentEditor } from '../components/ContentEditor'
import { VisitorStats } from '../components/VisitorStats'
import { RouteMeta } from '../components/RouteMeta'
import { SectionHeading } from '../components/SectionHeading'
import { kinds, mediaPaths, rowState, rowTitle } from '../lib/editor'
import { maxProjects, togglePin } from '../lib/pins'
import { builtAt, requestPublish, waitForBuild } from '../lib/publish'
import { markOwnerDevice } from '../lib/visits'
import type { Kind, Row } from '../lib/rows'
import {
  openedFromPasswordEmail,
  supabase,
  supabaseConfigured,
} from '../lib/supabase'

export default function AdminPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [settingPassword, setSettingPassword] = useState(
    openedFromPasswordEmail,
  )
  const [session, setSession] = useState(false)
  const [owner, setOwner] = useState(false)
  const [rows, setRows] = useState<Row[]>([])
  const [editing, setEditing] = useState<{
    kind: Kind
    row: Row | null
  } | null>(null)
  const [deleting, setDeleting] = useState<Row | null>(null)
  const [publishing, setPublishing] = useState(false)
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (!supabase) return
    const client = supabase
    let version = 0
    let userId = ''
    const { data: listener } = client.auth.onAuthStateChange(
      (_event, nextSession) => {
        // Token refreshes must not discard a form that is being edited.
        if (nextSession && nextSession.user.id === userId) return
        userId = nextSession?.user.id ?? ''
        const current = ++version
        setSession(Boolean(nextSession))
        setOwner(false)
        setRows([])
        setEditing(null)
        setDeleting(null)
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
            .order('slug')
          if (current !== version) return
          if (error) {
            setStatus('Could not load content.')
            return
          }
          setRows(data as Row[])
          setOwner(true)
          markOwnerDevice()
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
  async function sendPasswordEmail() {
    if (!supabase) return
    if (!email) {
      setStatus('Enter your email first.')
      return
    }
    setStatus('Sending…')
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/admin',
    })
    setStatus(
      error
        ? error.message
        : 'If this is the owner account, a password link is on its way.',
    )
  }
  async function savePassword(event: React.FormEvent) {
    event.preventDefault()
    if (!supabase) return
    setStatus('Saving…')
    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      setStatus(error.message)
      return
    }
    setPassword('')
    setSettingPassword(false)
    setStatus('Password saved.')
  }
  async function signOut() {
    await supabase?.auth.signOut()
    setSettingPassword(false)
    setStatus('Signed out.')
  }
  async function toggle(row: Row) {
    if (!supabase) return
    const { error } = await supabase
      .from('content_items')
      .update({ is_published: !row.is_published })
      .eq('id', row.id)
      .select('id')
      .single()
    if (error) {
      setStatus(error.message)
      return
    }
    setRows((current) =>
      current.map((item) =>
        item.id === row.id
          ? { ...item, is_published: !row.is_published }
          : item,
      ),
    )
    setStatus('Saved. Publish to update the website.')
  }
  async function pin(row: Row) {
    if (!supabase) return
    const client = supabase
    const result = await togglePin(row, {
      load: () =>
        client
          .from('content_items')
          .select('id,kind,slug,payload,is_published')
          .eq('kind', 'project'),
      save: (id, payload) =>
        client
          .from('content_items')
          .update({ payload })
          .eq('id', id)
          .select('id,kind,slug,payload,is_published')
          .single(),
    })
    const saved = result.row
    if (saved)
      setRows((current) =>
        current.map((item) => (item.id === saved.id ? saved : item)),
      )
    setStatus(result.note)
  }
  async function remove(row: Row) {
    if (!supabase) return
    setDeleting(null)
    setStatus('Deleting…')
    const { error } = await supabase
      .from('content_items')
      .delete()
      .eq('id', row.id)
      .select('id')
      .single()
    if (error) {
      setStatus(error.message)
      return
    }
    setRows((current) => current.filter((item) => item.id !== row.id))
    const paths = mediaPaths(row.kind as Kind, row.payload)
    const media = paths.length
      ? await supabase.storage.from('content-media').remove(paths)
      : { error: null }
    setStatus(
      media.error
        ? 'Deleted, but its images could not be removed from storage.'
        : 'Deleted. Publish to update the website.',
    )
  }
  function open(kind: Kind, row: Row | null) {
    setStatus('')
    setEditing({ kind, row })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  async function publish() {
    if (!supabase) return
    setPublishing(true)
    setStatus('Publishing…')
    const site = window.location.origin
    const { data } = await supabase.auth.getSession()
    const before = await builtAt(site)
    try {
      await requestPublish(site, data.session?.access_token)
      setStatus('Updating your website. This takes about a minute…')
      setStatus(
        (await waitForBuild(site, before))
          ? 'Your website is updated. Refresh it to see the changes.'
          : 'This is taking longer than usual. Check the website in a few minutes.',
      )
    } catch (error) {
      setStatus((error as Error).message)
    }
    setPublishing(false)
  }

  return (
    <div className="page-container page-top admin-page">
      <RouteMeta
        title="Owner login — Muhammad Sibtain Khan"
        description="Owner administration."
        noindex
      />
      <SectionHeading eyebrow="Owner login" title="Manage content." />
      {!supabaseConfigured ? (
        <div className="admin-notice">
          <h2>The editor is not connected</h2>
          <p>Supabase settings are missing from this deployment.</p>
        </div>
      ) : settingPassword && session ? (
        <form className="admin-form" onSubmit={savePassword}>
          <label>
            New password
            <input
              type="password"
              autoComplete="new-password"
              minLength={12}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <small>At least 12 characters.</small>
          </label>
          <button className="button button-primary">Save password</button>
          <p role="status">{status}</p>
        </form>
      ) : !session ? (
        <form className="admin-form" onSubmit={signIn}>
          <label>
            Email
            <input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          <button className="button button-primary" type="submit">
            Sign in
          </button>
          <button
            className="text-button"
            type="button"
            onClick={sendPasswordEmail}
          >
            Set or reset password
          </button>
          <p role="status">{status}</p>
        </form>
      ) : !owner ? (
        <div>
          <p role="status">{status}</p>
          <button className="button button-quiet" onClick={signOut}>
            Sign out
          </button>
        </div>
      ) : editing && supabase ? (
        <ContentEditor
          client={supabase}
          kind={editing.kind}
          row={editing.row}
          rows={rows}
          onCancel={() => setEditing(null)}
          onSaved={(saved, message) => {
            setRows((current) => [
              ...current.map(
                (item) => saved.find(({ id }) => id === item.id) ?? item,
              ),
              ...saved.filter(
                ({ id }) => !current.some((item) => item.id === id),
              ),
            ])
            setEditing(null)
            setStatus(message)
          }}
        />
      ) : (
        <div className="admin-editor">
          {deleting && (
            <ConfirmDialog
              title={`Delete ${rowTitle(deleting)}?`}
              action="Delete"
              onConfirm={() => remove(deleting)}
              onCancel={() => setDeleting(null)}
            >
              This also deletes its images and cannot be undone.
            </ConfirmDialog>
          )}
          <div className="button-row">
            <button
              className="button button-primary"
              onClick={publish}
              disabled={publishing}
            >
              Publish
            </button>
            <button className="button button-quiet" onClick={signOut}>
              Sign out
            </button>
          </div>
          <p role="status">{status}</p>
          <p className="muted">
            Changes appear on the website after you publish.
          </p>
          {supabase && <VisitorStats client={supabase} />}
          {kinds.map(({ value, label, add, single }) => (
            <section key={value} aria-label={label}>
              <div className="admin-section">
                <h2>{label}</h2>
                {(!single || !rows.some((row) => row.kind === value)) && (
                  <button
                    className="button button-quiet"
                    onClick={() => open(value, null)}
                  >
                    {single ? `Set up ${label.toLowerCase()}` : `+ ${add}`}
                  </button>
                )}
              </div>
              {value === 'project' && (
                <p className="muted">
                  Pin up to {maxProjects} projects to the home page. Your newest
                  projects fill any free places.
                </p>
              )}
              {rows
                .filter((row) => row.kind === value)
                .map((row) => (
                  <div className="admin-row" key={row.id}>
                    <span>
                      <strong>{rowTitle(row)}</strong>
                      <small>{rowState(row)}</small>
                    </span>
                    <span className="row-actions">
                      {value === 'project' &&
                        (row.payload.pinned === true ||
                          row.payload.verified === true) && (
                          <button
                            className="text-button"
                            aria-label={`${row.payload.pinned ? 'Unpin' : 'Pin'} ${rowTitle(row)}`}
                            onClick={() => pin(row)}
                          >
                            {row.payload.pinned ? 'Unpin' : 'Pin'}
                          </button>
                        )}
                      {(row.is_published || row.payload.verified === true) && (
                        <button
                          className="text-button"
                          aria-label={`${row.is_published ? 'Hide' : 'Show'} ${rowTitle(row)}`}
                          onClick={() => toggle(row)}
                        >
                          {row.is_published ? 'Hide' : 'Show'}
                        </button>
                      )}
                      <button
                        className="text-button"
                        aria-label={`Edit ${rowTitle(row)}`}
                        onClick={() => open(value, row)}
                      >
                        Edit
                      </button>
                      <button
                        className="text-button danger"
                        aria-label={`Delete ${rowTitle(row)}`}
                        onClick={() => setDeleting(row)}
                      >
                        Delete
                      </button>
                    </span>
                  </div>
                ))}
              {!rows.some((row) => row.kind === value) && (
                <p className="muted">Nothing here yet.</p>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
