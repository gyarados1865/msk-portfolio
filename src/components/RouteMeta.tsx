import { useEffect } from 'react'
import { setPageMeta } from '../lib/seo'

export function RouteMeta({
  title,
  description,
  noindex = false,
}: {
  title: string
  description: string
  noindex?: boolean
}) {
  useEffect(
    () => setPageMeta(title, description, noindex),
    [description, noindex, title],
  )
  return null
}
