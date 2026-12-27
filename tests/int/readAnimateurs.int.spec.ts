import type { Payload } from 'payload'

import { describe, expect, it, vi } from 'vitest'

import { readAnimateurs } from '@/components/agenda/readAnimateurs'

type Doc = Record<string, unknown>

const PEOPLE = [
  { id: 1, firstName: 'Pascal', lastName: 'BRET' },
  { id: 2, firstName: 'Daniel', lastName: 'DETHOREY' },
  { id: 3, firstName: 'daniel ', lastName: 'BERTEAUX' },
  { id: 4, firstName: null, lastName: 'MARTIN' },
]

const read = async (...events: Doc[]) => {
  const find = vi.fn(async ({ collection }: { collection: string }) => ({
    docs: collection === 'events' ? events : PEOPLE,
  }))
  const names = await readAnimateurs(
    { find } as unknown as Payload,
    events.map(({ id }) => ({ id: id as number })),
  )

  return { find, names: Object.fromEntries(names) }
}

describe('who leads an event, as the site prints it', () => {
  it('is a first name, with an initial when another animateur shares it', async () => {
    const { names } = await read({ id: 10, animateurs: [1] }, { id: 11, animateurs: [2, 3] })

    expect(names).toEqual({ 10: ['Pascal'], 11: ['Daniel D.', 'daniel B.'] })
  })

  it('is the surname on a fiche with no first name', async () => {
    const { names } = await read({ id: 10, animateurs: [4] })

    expect(names).toEqual({ 10: ['MARTIN'] })
  })

  it('names the conseil after the animateurs, or alone', async () => {
    const { names } = await read(
      { id: 10, animateurs: [1], ledByBoard: true },
      { id: 11, animateurs: [], ledByBoard: true },
    )

    expect(names).toEqual({
      10: ['Pascal', 'Conseil d’Administration'],
      11: ['Conseil d’Administration'],
    })
  })

  it('leaves out a fiche deleted since', async () => {
    const { names } = await read({ id: 10, animateurs: [99] })

    expect(names).toEqual({ 10: [] })
  })

  it('reads no more of a fiche than its name', async () => {
    const { find } = await read({ id: 10, animateurs: [1] })

    expect(find).toHaveBeenLastCalledWith(
      expect.objectContaining({
        collection: 'adherents',
        depth: 0,
        select: { firstName: true, lastName: true },
      }),
    )
  })
})
