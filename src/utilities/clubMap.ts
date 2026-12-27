import type { Coordinates } from './mapLink'

import { mapMosaic } from './mapTiles'

/** The Maison des Associations, 2 cours Raymond Poincaré: OpenStreetMap way 722788024. */
export const CLUB_COORDINATES: Coordinates = { latitude: 48.67506, longitude: 5.88686 }

/** Close enough to read the names of the streets round the building. */
const CLUB_ZOOM = 16

/** Four columns, to fill a window up to 768 px wide: the contact page's column on a tablet. */
export const CLUB_MOSAIC = mapMosaic(CLUB_COORDINATES, CLUB_ZOOM, 4)
