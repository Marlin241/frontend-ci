import { describe, expect, it, vi } from 'vitest'
import { api } from './api.js'

describe('api', () => {
  it('remonte le message du backend', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ detail: 'Quota atteint' }), { status: 409 }),
    ))
    await expect(api('/api/tickets')).rejects.toThrow('Quota atteint')
  })

  it('envoie le corps en JSON', async () => {
    const fetch = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }))
    vi.stubGlobal('fetch', fetch)
    await api('/api/tickets', { method: 'POST', corps: { livre_id: 1 } })
    expect(fetch.mock.calls[0][1].body).toBe('{"livre_id":1}')
  })
})
