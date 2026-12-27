import type { General } from '@/payload-types'

import { getCachedGlobal } from './getGlobals'
import { keepNumbersWhole } from './keepNumbersWhole'

export type KeyFigure = {
  value: string
  label: string
  /** The label as the phone's one-sentence version of the figures says it. */
  shortLabel: string
}

export type KeyFigures = {
  members: KeyFigure
  leaders: KeyFigure
  outings: KeyFigure
  kilometres: KeyFigure
  /** The year the outings and the kilometres were counted over. */
  year: string
}

const toKeyFigures = ({ figures }: General): KeyFigures => {
  const figure = ({ value, ...labels }: KeyFigure): KeyFigure => ({
    ...labels,
    value: keepNumbersWhole(value),
  })
  const countedOverTheYear = (counted: KeyFigure): KeyFigure => ({
    ...figure(counted),
    label: `${counted.label} en ${figures.year}`,
  })

  return {
    members: figure(figures.members),
    leaders: figure(figures.leaders),
    outings: countedOverTheYear(figures.outings),
    kilometres: countedOverTheYear(figures.kilometres),
    year: figures.year,
  }
}

/**
 * The club in numbers, from « Page d’accueil » in the admin. The home page and
 * `/about` both read them here, so the two pages cannot disagree.
 */
export const getKeyFigures = async () => toKeyFigures(await getCachedGlobal('general', 1)())
