type RequestLike = {
  method?: string
  headers: Record<string, string | string[] | undefined>
}
type ResponseLike = {
  status: (code: number) => ResponseLike
  json: (body: unknown) => void
}

export default async function handler(req: RequestLike, res: ResponseLike) {
  if (req.method !== 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  const header = req.headers.authorization
  const token =
    typeof header === 'string' && /^Bearer\s+(\S+)$/i.exec(header)?.[1]
  if (!token) return res.status(401).json({ error: 'Owner session required' })
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const supabaseAnonKey =
    process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY
  const deployHook = process.env.VERCEL_DEPLOY_HOOK_URL
  if (!supabaseUrl || !supabaseAnonKey || !deployHook)
    return res.status(503).json({ error: 'Publish service is not configured' })
  // The database holds the only owner record. It also validates the token.
  const ownerResponse = await fetch(`${supabaseUrl}/rest/v1/rpc/is_owner`, {
    method: 'POST',
    headers: {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: '{}',
  })
  if (ownerResponse.status === 401)
    return res.status(401).json({ error: 'Owner session is invalid' })
  if (!ownerResponse.ok)
    return res.status(502).json({ error: 'Could not check owner access' })
  if ((await ownerResponse.json()) !== true)
    return res.status(403).json({ error: 'Owner access required' })
  const deployResponse = await fetch(deployHook, { method: 'POST' })
  if (!deployResponse.ok)
    return res.status(502).json({ error: 'Deploy hook failed' })
  return res.status(200).json({ ok: true })
}
