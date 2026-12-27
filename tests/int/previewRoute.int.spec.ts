// @vitest-environment node

import { NextRequest } from 'next/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const auth = vi.fn()
const draft = { disable: vi.fn(), enable: vi.fn() }
const redirect = vi.fn()

vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: async () => ({ auth, logger: { error: vi.fn() } }) }))
vi.mock('next/headers', () => ({ draftMode: async () => draft }))
vi.mock('next/navigation', () => ({ redirect }))

const { GET } = await import('@/app/(frontend)/next/preview/route')

const SECRET = 'test-preview-secret'

/** The link that the admin panel opens for a preview, as the given user. */
const preview = (roles?: string[], secret = SECRET) => {
  auth.mockResolvedValue({ user: roles ? { id: 1, roles } : null })

  return GET(
    new NextRequest(
      `http://localhost:3000/next/preview?collection=pages&slug=a-page&path=/a-page&previewSecret=${secret}`,
    ),
  )
}

beforeEach(() => {
  vi.stubEnv('PREVIEW_SECRET', SECRET)
})

afterEach(() => {
  vi.clearAllMocks()
  vi.unstubAllEnvs()
})

describe('the preview link', () => {
  it('opens the draft for an administrator', async () => {
    await preview(['admin'])

    expect(draft.enable).toHaveBeenCalledOnce()
    expect(redirect).toHaveBeenCalledWith('/a-page')
  })

  it.each([
    ['a visitor', undefined],
    ['an account that is not an administrator', ['customer']],
  ])('refuses %s who has the secret', async (_, roles) => {
    const response = await preview(roles)

    expect(response.status).toBe(403)
    expect(draft.enable).not.toHaveBeenCalled()
  })

  it('refuses an administrator who has a wrong secret', async () => {
    const response = await preview(['admin'], 'wrong-secret')

    expect(response.status).toBe(403)
    expect(draft.enable).not.toHaveBeenCalled()
  })
})
