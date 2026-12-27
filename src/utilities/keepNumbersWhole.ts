/**
 * Swaps the ordinary spaces an editor types around a number for the ones that
 * never break: U+202F, which French sets thousands with, inside « 59 000 », and
 * a no-break space before the number in « depuis 1987 ».
 */
export const keepNumbersWhole = (text: string) =>
  text.replace(/(\d) (?=\d)/g, '$1\u202f').replace(/ (?=\d)/g, '\u00a0')
