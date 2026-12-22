import { expect, it, vi } from 'vitest'
import handler from '../api/publish'

it.each([
  ['different-user', 403, 1],
  ['owner', 200, 2],
] as const)(
  'only queues deploys for a verified owner session (%s)',
  async (id, status, calls) => {
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() }
    const request = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ id }) })
      .mockResolvedValueOnce({ ok: true })
    vi.stubEnv('SUPABASE_URL', 'https://test.invalid')
    vi.stubEnv('SUPABASE_ANON_KEY', 'public-test-key')
    vi.stubEnv('SUPABASE_OWNER_ID', 'owner')
    vi.stubEnv('VERCEL_DEPLOY_HOOK_URL', 'https://hook.invalid')
    vi.stubGlobal('fetch', request)
    try {
      await handler(
        { method: 'POST', headers: { authorization: 'Bearer test' } },
        res,
      )
      expect(res.status).toHaveBeenCalledWith(status)
      expect(request).toHaveBeenCalledTimes(calls)
      expect(request.mock.calls[0][0]).toBe('https://test.invalid/auth/v1/user')
    } finally {
      vi.unstubAllGlobals()
      vi.unstubAllEnvs()
    }
  },
)

it.each([undefined, 'invalid', ['Bearer invalid']])(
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
