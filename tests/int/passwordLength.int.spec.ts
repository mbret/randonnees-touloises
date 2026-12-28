import { getPayload, Payload } from 'payload'
import config from '@/payload.config'

import { afterAll, beforeAll, describe, expect, it } from 'vitest'

let payload: Payload

const email = `password-length-${Date.now()}@example.net`

describe('password length of a new account', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
  })

  afterAll(async () => {
    await payload.delete({ collection: 'users', where: { email: { equals: email } } })
  })

  it('refuses 11 characters', async () => {
    await expect(
      payload.create({ collection: 'users', data: { email, password: 'x'.repeat(11) } }),
    ).rejects.toMatchObject({ data: { errors: [{ path: 'password' }] } })
  })

  it('accepts 12 characters', async () => {
    const created = await payload.create({
      collection: 'users',
      data: { email, password: 'x'.repeat(12) },
    })

    expect(created.email).toBe(email)
  })
})
