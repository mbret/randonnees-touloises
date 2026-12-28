import { beforeEach, describe, expect, it, vi } from 'vitest'

const revalidatePath = vi.fn()

vi.mock('next/cache', () => ({
  revalidatePath: (...args: unknown[]) => revalidatePath(...args),
  revalidateTag: vi.fn(),
}))

const { revalidateAdherentPages, revalidateAdherentPagesDelete } =
  await import('@/collections/Adherents/hooks/revalidateAdherentPages')

type Doc = { [k: string]: unknown }

/** The pages the database would say carry a trombinoscope or profile cards. */
const find = vi.fn(async () => ({ docs: [{ slug: 'trombinoscope' }, { slug: 'board' }] }))

const request = (context: object = {}) => ({
  context,
  payload: { find, logger: { info: () => {} } },
})

/* The hooks want a full Payload request; these tests give them the fields they
 * actually read. */
/* eslint-disable @typescript-eslint/no-explicit-any */
const change = (
  doc: Doc,
  previousDoc: Doc | undefined,
  { context = {}, operation = 'update' }: { context?: object; operation?: string } = {},
) =>
  (revalidateAdherentPages as any)({
    collection: {},
    doc,
    operation,
    previousDoc: previousDoc ?? {},
    req: request(context),
  } as any)

const remove = (doc: Doc, context: object = {}) =>
  (revalidateAdherentPagesDelete as any)({ collection: {}, doc, req: request(context) } as any)
/* eslint-enable @typescript-eslint/no-explicit-any */

const fiche = (overrides: Doc = {}): Doc => ({
  address: '12 rue de la Gare',
  boardRole: null,
  firstName: 'Brigitte',
  id: 12,
  lastName: 'MARTIN',
  phone: '06 12 34 56 78',
  photo: 7,
  publicationConsent: { email: false, phone: false, photo: true },
  ...overrides,
})

beforeEach(() => {
  revalidatePath.mockClear()
  find.mockClear()
})

describe('a new adhérent', () => {
  it('refreshes the pages when they arrive ready for the trombinoscope', async () => {
    await change(fiche(), undefined, { operation: 'create' })

    expect(revalidatePath).toHaveBeenCalledWith('/trombinoscope')
    expect(revalidatePath).toHaveBeenCalledWith('/board')
  })

  /** The animation team lists them by name, portrait or not. */
  it('refreshes the pages when they arrive ticked as an animateur', async () => {
    await change(
      fiche({ isAnimateur: true, photo: null, publicationConsent: { photo: false } }),
      undefined,
      { operation: 'create' },
    )

    expect(revalidatePath).toHaveBeenCalledWith('/animation-team')
  })

  /**
   * What the CSV import creates: a person with neither a portrait nor a
   * permission, whom no page can show yet.
   */
  it('refreshes nothing when no page can show them', async () => {
    await change(fiche({ photo: null, publicationConsent: { photo: false } }), undefined, {
      operation: 'create',
    })
    await change(fiche({ publicationConsent: { photo: false } }), undefined, {
      operation: 'create',
    })

    expect(find).not.toHaveBeenCalled()
    expect(revalidatePath).not.toHaveBeenCalled()
  })
})

describe('an edited fiche', () => {
  it('refreshes the pages when « Portrait » is ticked', async () => {
    await change(fiche(), fiche({ publicationConsent: { photo: false } }))

    expect(revalidatePath).toHaveBeenCalledWith('/trombinoscope')
  })

  /** The change that must not wait for a deploy. */
  it('refreshes them when the permission is withdrawn', async () => {
    await change(fiche({ publicationConsent: { photo: false } }), fiche())

    expect(revalidatePath).toHaveBeenCalledWith('/trombinoscope')
  })

  it('refreshes them when the portrait is replaced or removed', async () => {
    await change(fiche({ photo: 8 }), fiche())
    await change(fiche({ photo: null }), fiche())

    expect(revalidatePath).toHaveBeenCalledTimes(6)
  })

  it('refreshes them when a name the cards print is corrected', async () => {
    await change(fiche({ firstName: 'Brigite' }), fiche())

    expect(revalidatePath).toHaveBeenCalledWith('/trombinoscope')
  })

  /** What the profile cards print beyond the trombinoscope. */
  it('refreshes them for the surname, the function and the telephone', async () => {
    await change(fiche({ lastName: 'MARTIN-DURAND' }), fiche())
    await change(fiche({ boardRole: 'Trésorière' }), fiche())
    await change(fiche({ phone: '07 00 00 00 00' }), fiche())
    await change(fiche({ publicationConsent: { phone: true, photo: true } }), fiche())

    expect(find).toHaveBeenCalledTimes(4)
  })

  /** Ticking the box is what puts someone on the animation team, or takes them off. */
  it('refreshes them when « Animateur ou animatrice » is ticked or unticked', async () => {
    await change(fiche({ isAnimateur: true }), fiche())
    await change(fiche(), fiche({ isAnimateur: true }))

    expect(revalidatePath.mock.calls.filter(([path]) => path === '/animation-team')).toHaveLength(2)
  })

  it('leaves the pages alone for what no card draws', async () => {
    await change(fiche({ address: '3 place de la République', licence: '0123456A' }), fiche())

    expect(find).not.toHaveBeenCalled()
    expect(revalidatePath).not.toHaveBeenCalled()
  })

  /** One side populated, the other an id: the same portrait either way. */
  it('reads a populated portrait and its id as the same portrait', async () => {
    await change(fiche({ photo: { id: 7, url: '/media/brigitte.jpg' } }), fiche({ photo: 7 }))

    expect(revalidatePath).not.toHaveBeenCalled()
  })

  it('declines when the caller asked for no revalidation', async () => {
    await change(fiche({ publicationConsent: { photo: false } }), fiche(), {
      context: { disableRevalidate: true },
    })

    expect(find).not.toHaveBeenCalled()
    expect(revalidatePath).not.toHaveBeenCalled()
  })
})

describe('the agenda and the events’ own pages', () => {
  const EVENTS = [['/'], ['/(frontend)/events/[slug]', 'page']]
  const eventPages = () =>
    revalidatePath.mock.calls.filter(([path]) => path === '/' || path.includes('/events/'))

  /** A second « Daniel » turns the first into « Daniel D. », so any animateur counts. */
  it('are refreshed when who is an animateur, or their name, changes', async () => {
    await change(fiche({ isAnimateur: true }), fiche())
    expect(eventPages()).toEqual(EVENTS)

    revalidatePath.mockClear()
    await change(
      fiche({ firstName: 'Gérald', isAnimateur: true }),
      fiche({ firstName: 'Gerald', isAnimateur: true }),
    )
    expect(eventPages()).toEqual(EVENTS)

    revalidatePath.mockClear()
    await change(fiche({ isAnimateur: true }), undefined, { operation: 'create' })
    expect(eventPages()).toEqual(EVENTS)

    revalidatePath.mockClear()
    await remove(fiche())
    expect(eventPages()).toEqual(EVENTS)
  })

  it('are left alone for what they do not print', async () => {
    await change(fiche({ phone: '07 00 00 00 00', photo: 8 }), fiche())
    await change(fiche(), undefined, { operation: 'create' })

    expect(eventPages()).toEqual([])
  })
})

describe('a deleted adhérent', () => {
  it('refreshes every page that could have shown them', async () => {
    await remove(fiche())

    expect(revalidatePath).toHaveBeenCalledWith('/trombinoscope')
    expect(revalidatePath).toHaveBeenCalledWith('/board')
  })

  it('declines when the caller asked for no revalidation', async () => {
    await remove(fiche(), { disableRevalidate: true })

    expect(revalidatePath).not.toHaveBeenCalled()
  })
})

describe('which pages', () => {
  /**
   * Found by the blocks they carry, as one equality per block: on Postgres an
   * `in` over both block types matches no page at all.
   */
  it('asks for the pages carrying either block, inside the write’s transaction', async () => {
    await remove(fiche())

    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'pages',
        req: expect.anything(),
        where: {
          or: [
            { 'layout.blockType': { equals: 'profileCards' } },
            { 'layout.blockType': { equals: 'trombinoscope' } },
          ],
        },
      }),
    )
  })

  it('skips a page that has no slug to be revalidated at', async () => {
    find.mockResolvedValueOnce({ docs: [{ slug: '' }, { slug: 'board' }] })

    await change(fiche({ photo: 8 }), fiche())

    expect(revalidatePath.mock.calls).toEqual([['/board'], ['/animation-team']])
  })

  /**
   * A route file rather than a page, so no block finds it — but it draws its
   * portraits from the fiches all the same, and a withdrawn permission must
   * leave it as promptly as it leaves the others.
   */
  it('refreshes the animation team, whatever the pages carry', async () => {
    find.mockResolvedValueOnce({ docs: [] })

    await change(fiche({ publicationConsent: { photo: false } }), fiche())

    expect(revalidatePath.mock.calls).toEqual([['/animation-team']])
  })
})
