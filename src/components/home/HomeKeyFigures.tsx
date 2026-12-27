import React from 'react'

import { Figure } from '@/components/common/Figure'
import { getKeyFigures } from '@/utilities/getKeyFigures'

import { Relief } from './Relief'

/**
 * The club stated in four numbers, directly under the hero.
 *
 * Written twice on purpose, once for each thing it has to be, with only one of
 * the two ever rendered. The numbers come from `getKeyFigures` in both, so they
 * cannot drift, and `display: none` keeps the unused shape out of the
 * accessibility tree.
 *
 * From `sm` up it is a band: four cells divided by rules that run its full
 * height, from the hero's edge down to the terrain. Its padding steps with
 * the figures rather than staying put: below `lg` the number drops to `text-3xl`
 * and a cell built for the larger one is then mostly air, which reads as a gap
 * in the page rather than as a smaller band. The figures are one
 * claim made four ways, and boxing each separately would break a single
 * sentence into four. The bottom padding is the deeper one because the summits
 * of `Relief` rise into it.
 *
 * On a phone it becomes that sentence outright. Stacked as a band it cost 232px
 * of the first screen — 232px of scrolling before the agenda, which is what
 * most visitors came for. Said as a sentence it costs 77px. The last two are
 * joined rather than separated because they are the same season counted two
 * ways, which also lets the year be said once.
 */
export async function HomeKeyFigures() {
  const { members, leaders, outings, kilometres, year } = await getKeyFigures()

  return (
    <section aria-label="Le club en chiffres" className="relative">
      <p className="text-muted-foreground container pt-3.5 pb-5.5 text-sm leading-relaxed sm:hidden">
        <Figure>{members.value}</Figure> {members.shortLabel}{' '}
        <span aria-hidden className="text-border mx-1">
          ·
        </span>{' '}
        <Figure>{leaders.value}</Figure> {leaders.shortLabel}{' '}
        <span aria-hidden className="text-border mx-1">
          ·
        </span>{' '}
        <Figure>{outings.value}</Figure> {outings.shortLabel} &amp;{' '}
        <Figure>{kilometres.value}</Figure> {kilometres.shortLabel} en {year}
      </p>

      <div className="container hidden sm:grid sm:grid-cols-4 sm:divide-x sm:divide-border">
        {[members, leaders, outings, kilometres].map(({ label, value }, index) => (
          <p className="px-4 pt-6 pb-14 first:pl-0 last:pr-0 lg:px-6 lg:pt-10 lg:pb-13" key={index}>
            <Figure>
              <span className="block text-3xl leading-none lg:text-4xl">{value}</span>
            </Figure>
            <span className="text-muted-foreground mt-2 block text-sm leading-snug text-balance lg:mt-3">
              {label}
            </span>
          </p>
        ))}
      </div>

      <Relief />
    </section>
  )
}
