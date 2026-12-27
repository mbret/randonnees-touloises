import type { AgendaEvent } from './groupEvents'

type Figures = Pick<AgendaEvent, 'distance' | 'elevationGain'>

const formatDistance = (distance: number) =>
  distance.toLocaleString('fr-FR', { maximumFractionDigits: 1, minimumFractionDigits: 1 })

/** '11,9 Km - 261 D+', or the half of it that is known. */
export const formatOutingFigures = ({ distance, elevationGain }: Figures): string =>
  [
    distance === undefined ? undefined : `${formatDistance(distance)} Km`,
    elevationGain === undefined ? undefined : `${elevationGain} D+`,
  ]
    .filter(Boolean)
    .join(' - ')

/**
 * The event's details with its figures on a line of their own, second from the
 * top: under « Animateur : … » and above whatever else the editor wrote, which
 * is where the club has always announced them. Bold, like the animateur's name.
 */
export const withOutingFigures = (
  content: AgendaEvent['content'],
  figures: Figures,
): AgendaEvent['content'] => {
  const text = formatOutingFigures(figures)

  if (!text) return content

  const line = {
    type: 'paragraph',
    children: [{ type: 'text', detail: 0, format: 1, mode: 'normal', style: '', text, version: 1 }],
    direction: null,
    format: '',
    indent: 0,
    textFormat: 1,
    version: 1,
  }
  const [first, ...rest] = content?.root.children ?? []

  return {
    ...content,
    root: {
      type: 'root',
      direction: null,
      format: '',
      indent: 0,
      version: 1,
      ...content?.root,
      children: first ? [first, line, ...rest] : [line],
    },
  }
}
