import React from 'react'

import { MapPicture } from '@/components/map/MapPicture'
import { CLUB_COORDINATES, CLUB_MOSAIC } from '@/utilities/clubMap'
import { mapUrl } from '@/utilities/mapLink'

/** Where the club is, under its address. The whole map opens Google Maps. */
export function ClubMap() {
  return (
    <div className="bg-muted relative h-60 overflow-hidden rounded-md border">
      <MapPicture mosaic={CLUB_MOSAIC} pinClassName="size-9" />

      <a
        aria-label="Voir la Maison des Associations sur Google Maps (nouvel onglet)"
        className="focus-visible:ring-ring absolute inset-0 rounded-md focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
        href={mapUrl(CLUB_COORDINATES)}
        rel="noopener noreferrer"
        target="_blank"
      />

      <a
        className="bg-background/75 text-muted-foreground hover:text-foreground absolute right-0 bottom-0 rounded-tl-sm px-1.5 text-[11px] leading-5"
        href="https://www.openstreetmap.org/copyright"
        rel="noopener noreferrer"
        target="_blank"
      >
        © OpenStreetMap
      </a>
    </div>
  )
}
