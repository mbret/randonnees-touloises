import React from 'react'

import { NARROW_RANGES, type Ranges, WIDE_RANGES } from '@/components/common/mountainRanges'

/**
 * The footer's mountains again, at the foot of the hero: a near range in the
 * page's cream and a far one in the club's brown, against the photograph.
 *
 * The same drawings, stretched to the screen the same way, so the two borders
 * of the page spread alike at every width. Mirrored, because the same outline
 * twice on one page reads as a stamp.
 *
 * Cropped to 48 of their 64 units: what is left out is the solid ground, which
 * the page provides here. A phone draws those 48 units in 32px, where the
 * hero's last button sits 40px above the edge.
 */
const mask = (path: string, width: number) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 48" preserveAspectRatio="none"><path d="${path}" transform="matrix(-1 0 0 1 ${width} 0)"/></svg>`

  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

const masks = (range: keyof Omit<Ranges, 'width'>) =>
  ({
    '--narrow': mask(NARROW_RANGES[range], NARROW_RANGES.width),
    '--wide': mask(WIDE_RANGES[range], WIDE_RANGES.width),
  }) as React.CSSProperties

const RANGE = 'absolute inset-0 mask-(image:--narrow) mask-size-[100%_100%] md:mask-(image:--wide)'

/**
 * Stands on the top edge of the nearest positioned ancestor, one pixel into it:
 * a browser zoomed to 110% rounds the two edges apart, and the photograph would
 * show between them as a dark hairline.
 *
 * Each range is a mask over a filled box rather than a drawn shape, so that
 * what is laid on the near one is cut to its crest. That is what `children` are
 * for: the rules between the figures run up to the terrain at every width,
 * without knowing how high it is where they meet it.
 */
export function Relief({ children }: { children?: React.ReactNode }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-[calc(100%-1px)] h-8 md:h-12"
    >
      <div className={`${RANGE} bg-(--relief-far)`} style={masks('far')} />
      <div className={`${RANGE} bg-background`} style={masks('near')}>
        {children}
      </div>
    </div>
  )
}
