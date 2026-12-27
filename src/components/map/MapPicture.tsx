import React from 'react'

import type { MapMosaic } from '@/utilities/mapTiles'

import { MapPinIcon } from 'lucide-react'
import { cn } from '@/components/ui'

/**
 * A mosaic's tiles and its pin, centred in the nearest positioned ancestor. The
 * ancestor is the window: it sets the size, hides the overflow, and carries the
 * link and the credit to OpenStreetMap.
 */
export function MapPicture({ mosaic, pinClassName }: { mosaic: MapMosaic; pinClassName?: string }) {
  return (
    <>
      {/*
       * Dimmed and desaturated in dark mode. The tiles are drawn for a white
       * page — nothing else about them changes with the theme — and at full
       * strength the map is the brightest thing on a dark page by some
       * distance. Inverting them, the other common trick, turns the greens grey
       * and the water pink; taking the brightness down leaves a map that still
       * looks like one.
       *
       * The pin is a sibling rather than a child of this layer, so it keeps the
       * club's orange at full strength in both themes.
       *
       * The mosaic's top-left corner is put at the centre of the window and then
       * pulled back by where the pin falls inside it, which lands the pin in the
       * middle. Inline styles because these are the coordinates of one place:
       * they change with every map, which is exactly what a stylesheet cannot
       * express.
       */}
      <div
        className="absolute top-1/2 left-1/2 grid dark:brightness-75 dark:saturate-75"
        style={{
          gridTemplateColumns: `repeat(${mosaic.columns}, ${mosaic.tileSize}px)`,
          height: mosaic.height,
          transform: `translate(${-mosaic.left}px, ${-mosaic.top}px)`,
          width: mosaic.width,
        }}
      >
        {mosaic.tiles.map((tile) => (
          /*
           * A plain `img`, not `next/image`, which has nothing to do here.
           *
           * Its work is resizing, re-encoding and picking a candidate per
           * viewport. A tile arrives 256 px square and is drawn 256 px square —
           * the window over the mosaic is what makes the map small, not any
           * scaling of these images — so there is one size, no `srcset` to
           * choose from, and nothing to resize. What is left is a re-encode of a
           * PNG that a tile server already cut for this purpose, at a
           * per-transformation price, into a second cache in front of the CDN
           * cache the `/map-tiles` route already gets. And `loading="lazy"`,
           * which is the part that actually matters on a page holding a month of
           * walks, is a plain attribute that needs no help.
           */
          // eslint-disable-next-line @next/next/no-img-element
          <img
            alt=""
            className="max-w-none"
            decoding="async"
            height={mosaic.tileSize}
            key={tile.url}
            loading="lazy"
            src={tile.url}
            style={{ height: mosaic.tileSize, width: mosaic.tileSize }}
            width={mosaic.tileSize}
          />
        ))}
      </div>

      {/*
       * Filled in the club's orange and outlined in white so it reads on a map's
       * greens and greys. Drawn, not fetched — it is the one thing in the window
       * that is not map.
       *
       * Its tip is the point. The translate lifts it by its own height, so the
       * pin stands on the location instead of covering it.
       */}
      <MapPinIcon
        aria-hidden="true"
        className={cn(
          'fill-brand-orange absolute top-1/2 left-1/2 size-5 -translate-x-1/2 -translate-y-full stroke-white drop-shadow-[0_1px_1px_rgb(0_0_0/0.45)]',
          pinClassName,
        )}
        strokeWidth={1.5}
      />
    </>
  )
}
