import React from 'react'

import { NARROW_RANGES, type Ranges, WIDE_RANGES } from '@/components/common/mountainRanges'

/**
 * The horizon the footer rises behind, and two of the club's own on the crest.
 *
 * The band between the page and the footer used to be a straight line, which is
 * the one shape that says nothing. A ridge says where the club spends its
 * Sundays, and it costs a kilobyte of path data: no image request, no script,
 * nothing to load before it draws.
 *
 * Angular rather than rounded. The soft version of this is the wave every
 * landing page grew in 2018 — it reads as a divider, a shape borrowed from a
 * template. Straight segments meeting at a point read as a skyline, which is
 * what the club walks along.
 *
 * Two ranges rather than one, because the far one is what makes it a landscape:
 * a single silhouette is a torn edge, and the moment a paler range shows behind
 * it the eye reads distance. The colours are the footer's own ground and one
 * step up from it — see `--plaque-ground` and `--plaque-ridge` in globals.css,
 * and `--plaque-sky` there for the band the peaks rise out of.
 */

/**
 * The paint, and it is a `style` rather than a `fill` attribute on purpose:
 * `fill="var(--x)"` does not resolve. A presentation attribute is a *fallback*
 * for the CSS property and browsers do not run custom-property substitution on
 * one — the value is dropped and the shape renders as if nothing were set. The
 * same string in a CSS declaration works, which is the form below.
 *
 * The names exist only while `.plaque` is in force, which is only on a light
 * page. The fallbacks are the page's own colour, so on a dark page every layer
 * collapses into the sky rather than rendering as black paths — the band is
 * hidden outright there, and this is what keeps the mistake quiet if it ever
 * is not.
 *
 * `--plaque-sky` is the exception to that. It lands on the footer like the
 * rest, but from a rule that asks what the *page* ends on rather than one that
 * dresses the footer — see beside `.plaque` in globals.css. The sky is not the
 * footer's colour to choose: it is the last thing on the page carrying on for
 * another 64px, and a page that ends on a full-bleed band ends on something
 * other than `--background`. Painting the page's own ground there regardless
 * put a strip of paler cream between the home page's programme band and the
 * peaks — six to eight units per channel, which is little enough to read as a
 * rendering fault and plenty to see.
 *
 * It is laid *over* `SKY` rather than replacing it, and that is what makes the
 * join exact rather than nearly right. The band it has to match is a wash —
 * `--band`, forty percent of `--muted` on the page — so the sky is that same
 * value on the same page colour, composited by the same code path.
 * Resolving the two to one opaque colour instead lands a unit off in the red
 * channel, which nobody would see; being a unit off for a reason nobody could
 * name is the part worth avoiding. An opaque value works here too, since it
 * simply covers the rectangle beneath, so a band that is a colour rather than a
 * wash needs nothing added.
 *
 * Defaulting to `transparent` leaves every other page exactly as it was: the
 * page's own ground, which is what those pages end on.
 */
const GROUND = { fill: 'var(--plaque-ground, var(--background))' }
const RIDGE = { fill: 'var(--plaque-ridge, var(--background))' }
const SKY = { fill: 'var(--background)' }
const SKY_WASH = { fill: 'var(--plaque-sky, transparent)' }

/**
 * One range. The two rectangles underneath are whatever the page ends on — the
 * page's own ground, and over it whatever the last section lays on top of it.
 * The footer's background is painted across its whole box, so without them the
 * sky above the peaks would be footer brown and there would be no skyline at
 * all.
 */
function Range({ className, far, near, width }: { className: string } & Ranges) {
  return (
    <svg className={className} preserveAspectRatio="none" viewBox={`0 0 ${width} 64`}>
      <rect height="100%" style={SKY} width="100%" />
      <rect height="100%" style={SKY_WASH} width="100%" />
      <path d={far} style={RIDGE} />
      <path d={near} style={GROUND} />
    </svg>
  )
}

/**
 * A walker: head, pack, body, two legs mid-stride, an arm and a pole. Drawn
 * once and placed twice, the second a little behind — the club walks in groups
 * and a single figure on a summit is a different sport.
 *
 * Feet sit on y=29.5 rather than the foot of the box, so the soles land on the
 * crest at 30 rather than a half pixel under it.
 */
function Walker({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 29.5) scale(1.55)`}>
      <circle cx="0" cy="-12.6" r="1.9" />
      <path d="M-4.8,-11.4 q-1.7,.3 -1.6,2.1 l.4,3.1 q.2,1.4 1.7,1.4 l1.7,0 l0,-6.6 z" />
      <path d="M-1.7,-10.8 L1.5,-10.8 L2.5,-5.2 L-2.1,-5.2 Z" />
      <path d="M-1.9,-5.2 L-4,.3 L-2.1,.3 L.1,-3.9 Z" />
      <path d="M.6,-5.2 L3,.3 L4.8,.3 L2.5,-5.2 Z" />
      <path d="M1.2,-9.9 L4.3,-6.5 L3.5,-5.7 L.4,-9 Z" />
      <rect height="7.4" width=".6" x="3.9" y="-6.9" />
    </g>
  )
}

/**
 * `aria-hidden` because it is scenery: there is nothing here a reader needs
 * read to them, and the footer's own contents say everything this illustrates.
 *
 * `dark:hidden` because the skyline is the same idea as `.plaque` itself — a
 * light page needs a base to end on, a dark page already is one. On a dark page
 * the footer is the page, and a horizon between a thing and itself is nonsense.
 */
export function Skyline() {
  return (
    <div aria-hidden className="relative h-16 dark:hidden">
      <Range {...NARROW_RANGES} className="block h-16 w-full md:hidden" />
      <Range {...WIDE_RANGES} className="hidden h-16 w-full md:block" />

      {/* Their own drawing rather than two more paths in the range above, which
          is stretched: people stretched three times sideways stop being people.
          At 57.7% they stand in the middle of the flat crest both ranges carry
          there, and 46px of figures fit inside it down to a 320px screen. */}
      <svg
        className="absolute top-0 left-[57.7%] h-[30px] w-auto -translate-x-1/2"
        style={GROUND}
        viewBox="0 0 46 30"
      >
        <Walker x={12} />
        <Walker x={34} />
      </svg>
    </div>
  )
}
