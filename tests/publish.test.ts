import { expect, it, vi } from 'vitest'
import handler from '../api/publish'

it.each([
  ['non-owner', 200, false, 403, 1],
  ['owner', 200, true, 200, 2],
  ['expired session', 401, null, 401, 1],
  ['unavailable database', 500, null, 502, 1],
] as const)(
  'only queues deploys for a verified owner session (%s)',
  async (_name, databaseStatus, isOwner, status, calls) => {
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() }
    const request = vi
      .fn()
      .mockResolvedValueOnce({
        ok: databaseStatus === 200,
        status: databaseStatus,
        json: async () => isOwner,
      })
      .mockResolvedValueOnce({ ok: true })
    vi.stubEnv('SUPABASE_URL', 'https://test.invalid')
    vi.stubEnv('SUPABASE_ANON_KEY', 'public-test-key')
    vi.stubEnv('VERCEL_DEPLOY_HOOK_URL', 'https://hook.invalid')
    vi.stubGlobal('fetch', request)
    try {
      await handler(
        { method: 'POST', headers: { authorization: 'Bearer a.b.c' } },
        res,
      )
      expect(res.status).toHaveBeenCalledWith(status)
      expect(request).toHaveBeenCalledTimes(calls)
      expect(request.mock.calls[0][0]).toBe(
        'https://test.invalid/rest/v1/rpc/is_owner',
      )
    } finally {
      vi.unstubAllGlobals()
      vi.unstubAllEnvs()
    }
  },
)

it.each([
  [
    'slow answer',
    Object.assign(new Error(), { name: 'TimeoutError' }),
    200,
    { ok: true },
  ],
  ['no connection', new TypeError('offline'), 502, expect.anything()],
  [
    'refusal',
    { ok: false, status: 429 },
    502,
    { error: 'Vercel refused the rebuild (429)' },
  ],
])('handles a deploy hook with a %s', async (_name, answer, status, body) => {
  const res = { status: vi.fn().mockReturnThis(), json: vi.fn() }
  const request = vi
    .fn()
    .mockResolvedValueOnce({ ok: true, status: 200, json: async () => true })
  if (answer instanceof Error) request.mockRejectedValueOnce(answer)
  else request.mockResolvedValueOnce(answer)
  vi.stubEnv('SUPABASE_URL', 'https://test.invalid')
  vi.stubEnv('SUPABASE_ANON_KEY', 'public-test-key')
  vi.stubEnv('VERCEL_DEPLOY_HOOK_URL', 'https://hook.invalid')
  vi.stubGlobal('fetch', request)
  try {
    await handler(
      { method: 'POST', headers: { authorization: 'Bearer a.b.c' } },
      res,
    )
    expect(res.status).toHaveBeenCalledWith(status)
    expect(res.json).toHaveBeenCalledWith(body)
  } finally {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  }
})

it('reports an unreachable database without queueing a deploy', async () => {
  const res = { status: vi.fn().mockReturnThis(), json: vi.fn() }
  const request = vi.fn().mockRejectedValue(new Error('offline'))
  vi.stubEnv('SUPABASE_URL', 'https://test.invalid')
  vi.stubEnv('SUPABASE_ANON_KEY', 'public-test-key')
  vi.stubEnv('VERCEL_DEPLOY_HOOK_URL', 'https://hook.invalid')
  vi.stubGlobal('fetch', request)
  try {
    await handler(
      { method: 'POST', headers: { authorization: 'Bearer a.b.c' } },
      res,
    )
    expect(res.status).toHaveBeenCalledWith(502)
    expect(request).toHaveBeenCalledOnce()
  } finally {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  }
})

it.each([
  undefined,
  'invalid',
  ['Bearer invalid'],
  'Bearer not-a-token',
  `Bearer a.b.${'c'.repeat(5000)}`,
])(
  'rejects malformed authorization before any outbound requests',
  async (authorization) => {
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() }
    const request = vi.fn()
    vi.stubGlobal('fetch', request)
    try {
      await handler({ method: 'POST', headers: { authorization } }, res)
      expect(res.status).toHaveBeenCalledWith(401)
      expect(request).not.toHaveBeenCalled()
    } finally {
      vi.unstubAllGlobals()
    }
  },
)
