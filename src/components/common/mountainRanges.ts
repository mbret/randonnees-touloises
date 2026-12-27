export type Ranges = {
  /** How many units wide the paths are drawn. */
  width: number
  far: string
  near: string
}

/**
 * The mountains of the home page and the footer: a far range and a near one,
 * 64 units tall, with solid ground under the deepest col.
 *
 * Two drawings of the same range, because one stretched across every screen is
 * not the same drawing.
 *
 * `preserveAspectRatio="none"` maps the viewBox width onto whatever width the
 * band has and leaves the height alone, which is what keeps the peaks at a
 * fixed number of pixels tall. It also means the *slopes* are whatever the
 * viewport makes them: the narrow drawing put on a 1400px screen is stretched
 * three and a half times, and a range that reads as the Vosges on a phone
 * flattens into rolling nothing on a laptop. The wide drawing carries more
 * peaks across a wider viewBox, so both land near 1:1 where they are used.
 *
 * The crest the footer's walkers stand on is deliberately flat, and sits at the same
 * fraction of the width in both — from 50.3% to 65.1%. That is what lets one
 * pair of figures, positioned in percent, stand on the ground in both drawings
 * and at every width between: a sloping crest would only line up at one.
 */
export const NARROW_RANGES: Ranges = {
  width: 390,
  far: 'M0,34 L40,22 L74,32 L118,10 L156,28 L196,16 L236,30 L280,12 L318,26 L352,18 L390,30 L390,64 L0,64 Z',
  near: 'M0,46 L34,34 L58,41 L96,20 L128,38 L156,30 L196,30 L254,30 L268,40 L300,25 L330,39 L356,30 L390,43 L390,64 L0,64 Z',
}

export const WIDE_RANGES: Ranges = {
  width: 1100,
  far: 'M0,32 L90,18 L170,30 L260,8 L340,26 L430,14 L520,26 L610,10 L700,26 L790,12 L880,28 L970,16 L1050,28 L1100,22 L1100,64 L0,64 Z',
  near: 'M0,44 L70,32 L130,42 L210,18 L285,38 L345,28 L420,44 L490,34 L553,30 L716,30 L760,42 L830,22 L900,38 L960,28 L1030,42 L1100,34 L1100,64 L0,64 Z',
}
