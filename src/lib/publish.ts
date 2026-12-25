/** When the live site was built. Empty if it cannot be read. */
export async function builtAt(site: string): Promise<string> {
  try {
    const response = await fetch(`${site}/build.json?${Date.now()}`, {
      cache: 'no-store',
    })
    return response.ok ? String((await response.json()).builtAt ?? '') : ''
  } catch {
    return ''
  }
}

/** Asks the server to rebuild the site. Throws a readable error. */
export async function requestPublish(site: string, token = '') {
  let response: Response
  try {
    response = await fetch(`${site}/api/publish`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
  } catch {
    throw new Error('Publish service unavailable.')
  }
  const result = await response.json().catch(() => ({}))
  if (!response.ok || result.ok !== true)
    throw new Error(`Publishing failed: ${result.error ?? response.status}.`)
}

/** Resolves true once a newer build is live, or false after a few minutes. */
export async function waitForBuild(
  site: string,
  previous: string,
  { every = 5000, tries = 36 } = {},
) {
  for (let count = 0; count < tries; count++) {
    await new Promise((resolve) => setTimeout(resolve, every))
    const current = await builtAt(site)
    if (current && current !== previous) return true
  }
  return false
}
