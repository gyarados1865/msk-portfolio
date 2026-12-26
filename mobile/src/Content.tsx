import type { SupabaseClient } from '@supabase/supabase-js'
import { useState } from 'react'
import { RefreshControl, ScrollView, Text, View } from 'react-native'
import { kinds, mediaPaths, rowState, rowTitle } from '../../src/lib/editor'
import { maxProjects, togglePin } from '../../src/lib/pins'
import type { Kind, Row } from '../../src/lib/rows'
import { removeMedia } from './media'
import { themed, useTheme } from './theme'
import { Button, Confirm, TextButton } from './ui'

export function Content({
  client,
  rows,
  setRows,
  status,
  setStatus,
  publishing,
  onPublish,
  onReload,
  onEdit,
  onSignOut,
}: {
  client: SupabaseClient
  rows: Row[]
  setRows: React.Dispatch<React.SetStateAction<Row[]>>
  status: string
  setStatus: (status: string) => void
  publishing: boolean
  onPublish: () => void
  onReload: () => Promise<void>
  onEdit: (kind: Kind, row: Row | null) => void
  onSignOut: () => void
}) {
  const { mode, color, shared } = useTheme()
  const styles = sheet[mode]
  const [deleting, setDeleting] = useState<Row | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  async function toggle(row: Row) {
    const is_published = !row.is_published
    const { error } = await client
      .from('content_items')
      .update({ is_published })
      .eq('id', row.id)
      .select('id')
      .single()
    if (error) return setStatus(error.message)
    setRows((current) =>
      current.map((item) =>
        item.id === row.id ? { ...item, is_published } : item,
      ),
    )
    setStatus('Saved. Publish to update the website.')
  }
  async function pin(row: Row) {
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
    setDeleting(null)
    setStatus('Deleting…')
    const { error } = await client
      .from('content_items')
      .delete()
      .eq('id', row.id)
      .select('id')
      .single()
    if (error) return setStatus(error.message)
    setRows((current) => current.filter((item) => item.id !== row.id))
    const cleaned = await removeMedia(
      client,
      mediaPaths(row.kind as Kind, row.payload),
    )
    setStatus(
      cleaned
        ? 'Deleted. Publish to update the website.'
        : 'Deleted, but its images could not be removed from storage.',
    )
  }

  return (
    <View style={styles.grow}>
      <ScrollView
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            tintColor={color.accentText}
            onRefresh={async () => {
              setRefreshing(true)
              await onReload()
              setRefreshing(false)
            }}
          />
        }
      >
        {kinds.map(({ value, label, add, single }) => {
          const items = rows.filter((row) => row.kind === value)
          return (
            <View key={value}>
              <View style={styles.title}>
                <Text style={shared.subheading} accessibilityRole="header">
                  {label}
                </Text>
                {(!single || !items.length) && (
                  <TextButton
                    title={single ? 'Set up' : '+ Add'}
                    label={single ? `Set up ${label}` : add}
                    onPress={() => onEdit(value, null)}
                  />
                )}
              </View>
              {value === 'project' && items.length > 0 && (
                <Text style={styles.tip}>
                  Pin up to {maxProjects} projects to the home page. Your newest
                  projects fill any free places.
                </Text>
              )}
              {items.map((row) => (
                <View key={row.id} style={styles.row}>
                  <Text style={shared.body}>{rowTitle(row)}</Text>
                  <Text
                    style={[
                      shared.note,
                      row.is_published && { color: color.accentText },
                    ]}
                  >
                    {rowState(row)}
                  </Text>
                  <View style={styles.actions}>
                    {value === 'project' &&
                      (row.payload.pinned === true ||
                        row.payload.verified === true) && (
                        <TextButton
                          title={row.payload.pinned ? 'Unpin' : 'Pin'}
                          label={`${row.payload.pinned ? 'Unpin' : 'Pin'} ${rowTitle(row)}`}
                          onPress={() => pin(row)}
                        />
                      )}
                    <TextButton
                      title="Edit"
                      label={`Edit ${rowTitle(row)}`}
                      onPress={() => onEdit(value, row)}
                    />
                    {(row.is_published || row.payload.verified === true) && (
                      <TextButton
                        title={row.is_published ? 'Hide' : 'Show'}
                        label={`${row.is_published ? 'Hide' : 'Show'} ${rowTitle(row)}`}
                        onPress={() => toggle(row)}
                      />
                    )}
                    <TextButton
                      title="Delete"
                      label={`Delete ${rowTitle(row)}`}
                      danger
                      onPress={() => setDeleting(row)}
                    />
                  </View>
                </View>
              ))}
              {!items.length && (
                <Text style={shared.note}>Nothing here yet.</Text>
              )}
            </View>
          )
        })}
        <TextButton title="Sign out" onPress={onSignOut} />
      </ScrollView>
      <View style={styles.bar}>
        {status !== '' && (
          <Text style={styles.status} accessibilityLiveRegion="polite">
            {status}
          </Text>
        )}
        <Button
          title={publishing ? 'Publishing…' : 'Publish to website'}
          kind="primary"
          disabled={publishing}
          onPress={onPublish}
        />
      </View>
      {deleting && (
        <Confirm
          title={`Delete ${rowTitle(deleting)}?`}
          message="This also deletes its images and cannot be undone."
          action="Delete"
          onConfirm={() => remove(deleting)}
          onCancel={() => setDeleting(null)}
        />
      )}
    </View>
  )
}

const sheet = themed((color) => ({
  grow: { flex: 1 },
  list: { padding: 20, gap: 26 },
  title: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  row: {
    backgroundColor: color.card,
    borderColor: color.line,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 4,
    marginTop: 10,
  },
  tip: { color: color.muted, fontSize: 14, lineHeight: 20, marginTop: 10 },
  actions: { flexDirection: 'row', gap: 24 },
  bar: {
    borderTopWidth: 1,
    borderTopColor: color.line,
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 10,
  },
  status: { color: color.text, fontSize: 15, lineHeight: 21 },
}))
