// @vitest-environment node

import type { PayloadRequest } from 'payload'

import { describe, expect, it } from 'vitest'

import { Events } from '@/collections/Events'

const allows = (operation: 'create' | 'delete' | 'readVersions' | 'update', roles?: string[]) => {
  const user = roles ? { collection: 'users', id: 1, roles } : null

  return Events.access?.[operation]?.({ req: { user } as unknown as PayloadRequest })
}

describe('who may change the events', () => {
  it.each(['create', 'update', 'delete', 'readVersions'] as const)(
    'keeps %s for the administrators',
    (operation) => {
      expect(allows(operation, ['admin'])).toBe(true)
      expect(allows(operation, ['customer'])).toBe(false)
      expect(allows(operation)).toBe(false)
    },
  )
})
