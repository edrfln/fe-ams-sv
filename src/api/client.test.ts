import { expect, test, vi } from 'vitest'
import { request } from './client'

function stubFetch(response: Response | Error) {
  const mock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => {
    if (response instanceof Error) throw response
    return response
  })
  vi.stubGlobal('fetch', mock)
  return mock
}

test('returns the body and asks for English messages', async () => {
  const mock = stubFetch(new Response('[]'))
  expect((await request('/article/10/0')).body).toEqual([])
  expect(new Headers(mock.mock.calls[0][1].headers).get('Accept-Language')).toBe('en')
})

test('turns an API error into an ApiError', async () => {
  const body = { code: 'validation_failed', error: 'Some fields need your attention', fields: { title: 'Too short' } }
  stubFetch(new Response(JSON.stringify(body), { status: 422 }))
  await expect(request('/article/')).rejects.toMatchObject({
    status: 422,
    code: 'validation_failed',
    message: 'Some fields need your attention',
    fields: { title: 'Too short' },
  })
})

test('handles an error that is not JSON', async () => {
  stubFetch(new Response('<h1>Bad gateway</h1>', { status: 502 }))
  await expect(request('/article/1')).rejects.toMatchObject({ status: 502, code: 'unknown_error' })
})

test('handles an unreachable server', async () => {
  stubFetch(new TypeError('Failed to fetch'))
  await expect(request('/article/1')).rejects.toMatchObject({ status: 0, code: 'network_error' })
})
