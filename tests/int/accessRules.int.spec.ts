// @vitest-environment node

import type { PayloadRequest } from 'payload'

import { afterEach, describe, expect, it, vi } from 'vitest'

import config from '@/payload.config'

const sanitizedConfig = await config
const { collections, globals, jobs } = sanitizedConfig

type Role = 'admin' | 'customer'
type Rule = (args: { req: PayloadRequest }) => unknown

const requestOf = (role?: Role, headers = new Headers()) =>
  ({
    headers,
    payload: { config: sanitizedConfig },
    user: role ? { collection: 'users', id: 1, roles: [role] } : null,
  }) as unknown as PayloadRequest

/** As Payload decides it: an operation that has no rule is open to any signed-in user. */
const resultOf = (access: object, operation: string, role?: Role) => {
  const rule = (access as Record<string, Rule | undefined>)[operation]

  return rule ? rule({ req: requestOf(role) }) : Boolean(role)
}

/** The operations that the role may do, on all the documents or on some of them. */
const allowedTo = async (access: object, operations: string[], role?: Role) => {
  const results = await Promise.all(
    operations.map((operation) => resultOf(access, operation, role)),
  )

  return operations.filter((_, index) => results[index])
}

/** Anyone can create an account, so each entry here is a decision, not a default. */
const CUSTOMER_WRITES: Record<string, string[]> = {
  addresses: ['create', 'delete', 'update'],
  adherents: ['update'],
  carts: ['create', 'delete', 'update'],
  'form-submissions': ['create'],
  // Payload sets the rules of its own collections, and the config cannot change them.
  'payload-locked-documents': ['create', 'delete', 'update'],
  'payload-migrations': ['create', 'delete', 'update'],
  'payload-preferences': ['create', 'delete', 'update'],
  users: ['create', 'update'],
}

const VISITOR_WRITES: Record<string, string[]> = {
  carts: ['create'],
  'form-submissions': ['create'],
  users: ['create'],
}

const EDITORIAL = [
  'categories',
  'events',
  'forms',
  'gallery',
  'globalPages',
  'locations',
  'media',
  'outingCategories',
  'pages',
  'posts',
  'redirects',
]

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('who may write', () => {
  it.each(collections.map((collection) => [collection.slug, collection] as const))(
    'keeps %s for the administrators, apart from the listed operations',
    async (slug, { access, auth, versions }) => {
      const operations = [
        'create',
        'delete',
        'update',
        ...(versions ? ['readVersions'] : []),
        ...(auth ? ['unlock'] : []),
      ]

      expect(await allowedTo(access, operations, 'customer')).toEqual(CUSTOMER_WRITES[slug] ?? [])
      expect(await allowedTo(access, operations)).toEqual(VISITOR_WRITES[slug] ?? [])
    },
  )

  it.each(globals.map((global) => [global.slug, global.access] as const))(
    'keeps the %s global for the administrators',
    async (_, access) => {
      expect(await resultOf(access, 'update', 'admin')).toBe(true)
      expect(await resultOf(access, 'update', 'customer')).toBe(false)
      expect(await resultOf(access, 'update')).toBe(false)
    },
  )

  it('lets an administrator write the editorial content', async () => {
    const editorial = collections.filter(({ slug }) => EDITORIAL.includes(slug))

    expect(editorial.map(({ slug }) => slug).sort()).toEqual(EDITORIAL)
    for (const { access, versions } of editorial) {
      const operations = ['create', 'delete', 'update', ...(versions ? ['readVersions'] : [])]

      expect(await allowedTo(access, operations, 'admin')).toEqual(operations)
    }
  })
})

describe('who may read', () => {
  const withDrafts = collections.filter(({ versions }) => versions?.drafts)

  it.each(withDrafts.map(({ access, slug }) => [slug, access] as const))(
    'shows the drafts of %s to the administrators only',
    async (_, access) => {
      const published = { _status: { equals: 'published' } }

      expect(await resultOf(access, 'read', 'admin')).toBe(true)
      expect(await resultOf(access, 'read', 'customer')).toEqual(published)
      expect(await resultOf(access, 'read')).toEqual(published)
    },
  )

  it('shows the form submissions to the administrators only', async () => {
    const { access } = collections.find(({ slug }) => slug === 'form-submissions')!

    expect(await resultOf(access, 'read', 'admin')).toBe(true)
    expect(await resultOf(access, 'read', 'customer')).toBe(false)
    expect(await resultOf(access, 'read')).toBe(false)
  })

  it('shows the e-mail settings of a form to the administrators only', async () => {
    const { fields } = collections.find(({ slug }) => slug === 'forms')!
    const emails = fields.find((field) => 'name' in field && field.name === 'emails')
    const { access } = emails as { access: object }

    expect(await resultOf(access, 'read', 'admin')).toBe(true)
    expect(await resultOf(access, 'read', 'customer')).toBe(false)
    expect(await resultOf(access, 'read')).toBe(false)
  })
})

describe('who may run the jobs', () => {
  const runs = (role?: Role, headers?: Headers) => jobs.access?.run?.({ req: requestOf(role, headers) })

  it('runs them for an administrator and for the cron of Vercel only', () => {
    vi.stubEnv('CRON_SECRET', 'test-cron-secret')

    expect(runs('admin')).toBe(true)
    expect(runs(undefined, new Headers({ authorization: 'Bearer test-cron-secret' }))).toBe(true)
    expect(runs('customer')).toBe(false)
    expect(runs()).toBe(false)
  })
})
