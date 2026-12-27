import React from 'react'

/**
 * The two ranges that close the key figures: the footer's skyline in the
 * page's own light tones.
 *
 * The page is the same cream above and below, so there is no ground for the
 * terrain to belong to. The near range fades into the page instead of ending
 * on an edge.
 *
 * The drawing keeps one scale and is cropped around its centre, where the
 * footer's `Skyline` stretches to the width of the screen. A peak is as steep
 * at 3440px as at 1440px, and the lower summits stay under the figures, where
 * the labels need the room. Past the drawing's own width it stretches.
 */
const VIEW_BOX = '0 0 3840 96'
const FAR =
  'M0,0 L96,38 L126,26 L162,2 L246,32 L326,5 L435,29 L542,5 L643,32 L736,14 L785,21 L845,29 L964,1 L1051,37 L1107,29 L1176,8 L1273,31 L1328,25 L1396,22 L1439,27 L1492,32 L1560,19 L1590,24 L1663,34 L1760,16 L1828,28 L1875,33 L1985,15 L2020,22 L2081,34 L2158,22 L2185,26 L2260,36 L2357,17 L2400,25 L2456,36 L2543,21 L2573,25 L2610,36 L2727,20 L2855,30 L2945,1 L3072,30 L3156,6 L3206,13 L3266,33 L3338,11 L3377,19 L3426,29 L3502,9 L3556,17 L3621,33 L3736,8 L3840,37 L3840,96 L0,96 Z'
const NEAR =
  'M0,10 L74,47 L110,37 L153,17 L199,30 L256,47 L282,36 L314,23 L417,47 L502,20 L541,31 L590,41 L651,20 L685,29 L727,43 L813,25 L902,43 L988,13 L1090,45 L1176,32 L1212,36 L1256,44 L1313,22 L1408,43 L1470,29 L1502,33 L1598,46 L1640,38 L1700,23 L1738,31 L1800,45 L1862,33 L1890,36 L1950,45 L2046,26 L2078,33 L2130,44 L2205,32 L2247,46 L2311,24 L2345,31 L2413,46 L2504,33 L2542,37 L2588,44 L2656,21 L2684,30 L2719,43 L2808,18 L2850,26 L2900,42 L2999,23 L3078,46 L3140,21 L3186,29 L3242,47 L3300,15 L3395,44 L3437,37 L3489,27 L3588,47 L3684,17 L3759,42 L3825,21 L3840,32 L3840,96 L0,96 Z'

/** How much of the near range is left at each height, from its crest to its foot. */
const FADE = [
  { offset: 0.2, left: 100 },
  { offset: 0.42, left: 82 },
  { offset: 0.62, left: 42 },
  { offset: 0.8, left: 12 },
  { offset: 0.96, left: 0 },
]

/**
 * Laid over the bottom edge of the nearest positioned ancestor. The deepest col
 * sits above that edge, so whatever runs down to it ends behind a slope.
 *
 * The fade is opaque, a mix with the page rather than a transparency, so the
 * far range does not show through the near one.
 *
 * The colours are in `style` because a `fill` attribute does not resolve
 * `var()`.
 */
export function Relief() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 -bottom-10.5 h-16 overflow-hidden sm:-bottom-12 sm:h-24"
    >
      <svg
        className="absolute left-1/2 h-full w-[2560px] min-w-full -translate-x-1/2 sm:w-[3840px]"
        preserveAspectRatio="none"
        viewBox={VIEW_BOX}
      >
        <linearGradient
          gradientUnits="userSpaceOnUse"
          id="relief-near"
          x1="0"
          x2="0"
          y1="0"
          y2="96"
        >
          {FADE.map(({ left, offset }) => (
            <stop
              key={offset}
              offset={offset}
              style={{
                stopColor: `color-mix(in oklab, var(--relief-near) ${left}%, var(--background))`,
              }}
            />
          ))}
        </linearGradient>
        <path d={FAR} style={{ fill: 'var(--relief-far)' }} />
        <path d={NEAR} style={{ fill: 'url(#relief-near)' }} />
      </svg>
    </div>
  )
}
