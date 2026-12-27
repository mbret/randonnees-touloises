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
 * height, from the terrain's crest down to the bottom rule. Its padding steps with
 * the figures rather than staying put: below `lg` the number drops to `text-3xl`
 * and a cell built for the larger one is then mostly air, which reads as a gap
 * in the page rather than as a smaller band. The figures are one
 * claim made four ways, and boxing each separately would break a single
 * sentence into four.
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
    <section aria-label="Le club en chiffres" className="border-border relative border-b">
      <Relief>
        <div className="divide-border container hidden h-full grid-cols-4 divide-x sm:grid">
          <span />
          <span />
          <span />
          <span />
        </div>
      </Relief>

      <p className="text-muted-foreground container py-3.5 text-sm leading-relaxed sm:hidden">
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
          <p className="px-4 py-6 first:pl-0 last:pr-0 lg:px-6 lg:py-10" key={index}>
            <Figure>
              <span className="block text-3xl leading-none lg:text-4xl">{value}</span>
            </Figure>
            <span className="text-muted-foreground mt-2 block text-sm leading-snug text-balance lg:mt-3">
              {label}
            </span>
          </p>
        ))}
      </div>
    </section>
  )
}
