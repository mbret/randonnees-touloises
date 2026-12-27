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
