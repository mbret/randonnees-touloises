// @vitest-environment node

import { SignJWT } from 'jose'
import { getPayload, type Payload } from 'payload'

import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { requestSignInLink, savePublicationConsent, signIn, signOut } from '@/members/actions'
import { getMemberEmail, MEMBER_COOKIE } from '@/members/session'
import { deleteOldSignInLinks } from '@/members/signInLink'
import config from '@/payload.config'
import type { Adherent } from '@/payload-types'

const { jar, pending } = vi.hoisted(() => ({
  jar: new Map<string, string>(),
  pending: [] as Promise<unknown>[],
}))

vi.mock('next/cache', () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }))
vi.mock('next/headers', () => ({
  cookies: async () => ({
    delete: (name: string) => jar.delete(name),
    get: (name: string) => (jar.has(name) ? { value: jar.get(name) } : undefined),
    set: (name: string, value: string) => jar.set(name, value),
  }),
}))
vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect ${path}`)
  },
}))
/* Outside a request `after` throws; here it runs the work and keeps it to await. */
vi.mock('next/server', () => ({
  after: (task: () => Promise<unknown>) => pending.push(task()),
}))

const run = Date.now()
const shared = `couple-${run}@example.net`
const other = `other-${run}@example.net`
const stranger = `stranger-${run}@example.net`
const unlicensed = `unlicensed-${run}@example.net`

let payload: Payload
let couple: Adherent[]
let neighbour: Adherent

const adherent = (firstName: string, email: string, licenceLetter?: string) =>
  payload.create({
    collection: 'adherents',
    data: {
      email,
      firstName,
      lastName: `TEST ${run}`,
      licence: licenceLetter && `${String(run).slice(-7)}${licenceLetter}`,
      status: 'active',
    },
  })

const sendEmail = vi.fn(async (_: { html: string; to: string }) => undefined)

const request = (email: string) => {
  const form = new FormData()
  form.set('email', email)

  return requestSignInLink(undefined, form)
}

/** Asks for a link and returns the token of the e-mail, when one was sent. */
const askForLink = async (email: string) => {
  sendEmail.mockClear()
  expect(await request(email)).toEqual({ email: email.trim().toLowerCase() })
  await Promise.all(pending.splice(0))

  return sendEmail.mock.calls[0]?.[0].html.match(/\/login\/link\?token=([0-9a-f]{64})"/)?.[1]
}

const linksTo = (email: string) => ({
  collection: 'sign-in-links' as const,
  where: { email: { equals: email } },
})

const makeLinkOlder = async (email: string, minutes: number) => {
  // The oldest first, so that no link takes the interval of another.
  const { docs } = await payload.find({ ...linksTo(email), pagination: false, sort: 'interval' })

  for (const { id, interval } of docs) {
    await payload.update({
      collection: 'sign-in-links',
      data: {
        createdAt: new Date(Date.now() - minutes * 60_000).toISOString(),
        interval: interval - Math.ceil(minutes / 5),
      },
      id,
    })
  }
}

const consentOf = async ({ id }: Adherent) =>
  (await payload.findByID({ collection: 'adherents', id })).publicationConsent

beforeAll(async () => {
  payload = await getPayload({ config: await config })
  payload.sendEmail = sendEmail as unknown as Payload['sendEmail']

  // An administrator can type the address in capitals.
  couple = [await adherent('Anne', shared.toUpperCase(), 'A'), await adherent('Marc', shared, 'B')]
  neighbour = await adherent('Paul', other, 'C')
  await adherent('Lise', unlicensed)
})

beforeEach(async () => {
  jar.clear()
  await payload.delete({
    collection: 'sign-in-links',
    where: { email: { in: [shared, other, stranger, unlicensed] } },
  })
})

afterAll(async () => {
  await payload.delete({ collection: 'adherents', where: { lastName: { equals: `TEST ${run}` } } })
  await payload.delete({
    collection: 'sign-in-links',
    where: { email: { in: [shared, other, stranger, unlicensed] } },
  })
})

describe('the sign-in link', () => {
  it('opens the member space once, for the address it was sent to', async () => {
    const token = await askForLink(` ${shared.toUpperCase()} `)

    expect(sendEmail).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ to: shared }))
    await expect(signIn(token!)).rejects.toThrow('redirect /account')
    expect(await getMemberEmail()).toBe(shared)

    jar.clear()
    expect(await signIn(token!)).toEqual({ error: expect.stringContaining('plus valable') })
    expect(await getMemberEmail()).toBeNull()
  })

  it.each([
    ['an address that no fiche carries', stranger],
    ['an adhérent without a licence', unlicensed],
  ])('is not sent to %s, with the same answer', async (_, email) => {
    expect(await askForLink(email)).toBeUndefined()
    expect(sendEmail).not.toHaveBeenCalled()
    // Stored all the same, so the address costs what an adhérent's does.
    expect((await payload.count(linksTo(email))).totalDocs).toBe(1)
  })

  it('is refused for what is not an address', async () => {
    expect(await request('claire')).toEqual({ email: 'claire', error: expect.any(String) })
    expect(pending).toEqual([])
  })

  it('opens one session when it is used several times at the same moment', async () => {
    const token = await askForLink(shared)
    const answers = await Promise.allSettled(Array.from({ length: 6 }, () => signIn(token!)))

    expect(answers.filter(({ status }) => status === 'rejected')).toHaveLength(1)
  })

  it('is sent once for requests made at the same moment, and again after five minutes', async () => {
    await Promise.all([askForLink(shared), askForLink(shared), askForLink(shared)])
    expect(sendEmail).toHaveBeenCalledOnce()

    expect(await askForLink(shared)).toBeUndefined()

    await makeLinkOlder(shared, 6)
    expect(await askForLink(shared)).toBeDefined()
  })

  it('still works after another one is sent', async () => {
    const token = await askForLink(shared)
    await makeLinkOlder(shared, 6)
    expect(await askForLink(shared)).toBeDefined()

    await expect(signIn(token!)).rejects.toThrow('redirect /account')
  })

  it('is sent ten times a day at most', async () => {
    for (let sent = 0; sent < 10; sent++) {
      expect(await askForLink(shared)).toBeDefined()
      await makeLinkOlder(shared, 6)
    }
    expect(await askForLink(shared)).toBeUndefined()

    await makeLinkOlder(shared, 25 * 60)
    expect(await askForLink(shared)).toBeDefined()
  })

  it('is deleted after a day', async () => {
    await askForLink(shared)
    await makeLinkOlder(shared, 25 * 60)
    await askForLink(shared)
    await deleteOldSignInLinks(payload)

    expect((await payload.count(linksTo(shared))).totalDocs).toBe(1)
  })

  it('no longer works after an hour', async () => {
    const token = await askForLink(shared)
    await makeLinkOlder(shared, 61)

    expect(await signIn(token!)).toEqual({ error: expect.stringContaining('plus valable') })
  })

  it('can be asked for again at once when the e-mail fails', async () => {
    sendEmail.mockRejectedValueOnce(new Error('SMTP'))
    sendEmail.mockClear()
    await askForLink(shared)

    expect(await askForLink(shared)).toBeDefined()
  })
})

describe('the session', () => {
  const signInAs = async (email: string) => {
    const token = await askForLink(email)
    await expect(signIn(token!)).rejects.toThrow('redirect /account')
  }

  it('changes what the site may publish, on the fiches of the address only', async () => {
    await signInAs(shared)
    const consent = { email: false, phone: true, photo: true }

    expect(await savePublicationConsent(couple[1].id, consent)).toEqual({ success: true })
    expect(await consentOf(couple[1])).toEqual(consent)

    expect(await savePublicationConsent(neighbour.id, consent)).toEqual({ success: false })
    expect(await consentOf(neighbour)).toMatchObject({ phone: false, photo: false })
  })

  it('changes nothing else, whatever the browser sends', async () => {
    await signInAs(shared)
    const forged = { licence: '0123456A', photo: 'yes', status: 'former' }

    await savePublicationConsent(couple[0].id, forged as never)

    expect(await payload.findByID({ collection: 'adherents', id: couple[0].id })).toMatchObject({
      licence: couple[0].licence,
      publicationConsent: { photo: false },
      status: 'active',
    })
  })

  it('loses a fiche as soon as its licence goes', async () => {
    await signInAs(other)
    await payload.update({ collection: 'adherents', data: { licence: '' }, id: neighbour.id })

    expect(await savePublicationConsent(neighbour.id, { photo: true })).toEqual({ success: false })
  })

  it('ends when the member signs out', async () => {
    await signInAs(shared)
    await expect(signOut()).rejects.toThrow('redirect /login')

    expect(await getMemberEmail()).toBeNull()
    expect(await savePublicationConsent(couple[0].id, { photo: true })).toEqual({ success: false })
  })

  it.each([
    ['signed with another key', 'another-secret', 'member-space'],
    ['made for something else', process.env.PAYLOAD_SECRET, 'something-else'],
  ])('refuses a cookie %s', async (_, secret, audience) => {
    const forged = await new SignJWT({ email: shared })
      .setProtectedHeader({ alg: 'HS256' })
      .setAudience(audience)
      .setExpirationTime('1h')
      .sign(new TextEncoder().encode(secret))
    jar.set(MEMBER_COOKIE, forged)

    expect(await getMemberEmail()).toBeNull()
  })
})
