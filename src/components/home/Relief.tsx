import React from 'react'

/**
 * The top edge of the key figures, rising into the hero's photograph: a near
 * range in the page's cream and a far one in the club's brown. It is the
 * footer's skyline with the tones reversed, a pale ground against a dark sky.
 *
 * The drawing keeps one scale and is cropped around its centre, where the
 * footer's `Skyline` stretches to the width of the screen. A peak is as steep
 * at 3440px as at 1440px, and the lower summits stay in the middle, under the
 * hero's buttons. Past the drawing's own width it stretches.
 *
 * The deepest col stops short of the drawing's foot, so the ground is unbroken
 * all along the edge.
 */
const FAR =
  'M0,0 L96,38 L126,26 L162,2 L246,32 L326,5 L435,29 L542,5 L643,32 L736,14 L785,21 L845,29 L964,1 L1051,37 L1107,29 L1176,8 L1273,31 L1328,25 L1396,22 L1439,27 L1492,32 L1560,19 L1590,24 L1663,34 L1760,16 L1828,28 L1875,33 L1985,15 L2020,22 L2081,34 L2158,22 L2185,26 L2260,36 L2357,17 L2400,25 L2456,36 L2543,21 L2573,25 L2610,36 L2727,20 L2855,30 L2945,1 L3072,30 L3156,6 L3206,13 L3266,33 L3338,11 L3377,19 L3426,29 L3502,9 L3556,17 L3621,33 L3736,8 L3840,37 L3840,48 L0,48 Z'
const NEAR =
  'M0,10 L74,45 L110,37 L153,17 L199,30 L256,45 L282,36 L314,23 L417,45 L502,20 L541,31 L590,41 L651,20 L685,29 L727,43 L813,25 L902,43 L988,13 L1090,45 L1176,32 L1212,36 L1256,44 L1313,22 L1408,43 L1470,29 L1502,33 L1598,45 L1640,38 L1700,23 L1738,31 L1800,45 L1862,33 L1890,36 L1950,45 L2046,26 L2078,33 L2130,44 L2205,32 L2247,45 L2311,24 L2345,31 L2413,45 L2504,33 L2542,37 L2588,44 L2656,21 L2684,30 L2719,43 L2808,18 L2850,26 L2900,42 L2999,23 L3078,45 L3140,21 L3186,29 L3242,45 L3300,15 L3395,44 L3437,37 L3489,27 L3588,45 L3684,17 L3759,42 L3825,21 L3840,32 L3840,48 L0,48 Z'

const mask = (path: string): React.CSSProperties => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3840 48" preserveAspectRatio="none"><path d="${path}"/></svg>`

  return { maskImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")` }
}

const RANGE =
  'absolute inset-0 mask-center mask-no-repeat mask-size-[max(100%,2560px)_100%] sm:mask-size-[max(100%,3840px)_100%]'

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
      className="pointer-events-none absolute inset-x-0 bottom-[calc(100%-1px)] h-8 overflow-hidden sm:h-12"
    >
      <div className={`${RANGE} bg-(--relief-far)`} style={mask(FAR)} />
      <div className={`${RANGE} bg-background`} style={mask(NEAR)}>
        {children}
      </div>
    </div>
  )
}
