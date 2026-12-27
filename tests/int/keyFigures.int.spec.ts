import { beforeEach, describe, expect, it, vi } from 'vitest'

const figure = (value: string, label: string) => ({ value, label, shortLabel: label })

vi.mock('@/utilities/getGlobals', () => ({
  getCachedGlobal: () => async () => ({
    figures: {
      members: figure('1 260', 'Adhérents'),
      leaders: figure('20', 'Animateurs'),
      outings: figure('342', 'Randonnées'),
      kilometres: figure('59 000', 'Kilomètres parcourus'),
      year: '2026',
    },
  }),
}))

const { getKeyFigures } = await import('@/utilities/getKeyFigures')

describe('getKeyFigures', () => {
  let figures: Awaited<ReturnType<typeof getKeyFigures>>

  beforeEach(async () => {
    figures = await getKeyFigures()
  })

  /* U+202F is the space that never breaks across two lines. */
  it('keeps a figure typed with an ordinary space on one line', () => {
    expect(figures.members.value).toBe('1\u202f260')
    expect(figures.kilometres.value).toBe('59\u202f000')
  })

  it('adds the year to the two figures counted over it, and to no other', () => {
    expect(figures.outings.label).toBe('Randonnées en 2026')
    expect(figures.kilometres.label).toBe('Kilomètres parcourus en 2026')
    expect(figures.members.label).toBe('Adhérents')
  })
})
