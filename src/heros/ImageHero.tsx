import React from 'react'

import type { Media as MediaType } from '@/payload-types'

import { Media } from '@/components/Media'
import { getCachedMedias } from '@/metadata/getMedias'

/**
 * The head of a post or of an event's page, around the heading it is given.
 *
 * With an image it is the full-bleed treatment: the picture behind, a gradient
 * up from the bottom and the title in white over it. Without one there is
 * nothing to put behind the title, so the hero collapses to a plain header
 * rather than reserving a screenful of empty gradient — which is the normal
 * case here, since most programme entries carry no picture at all.
 */
export const ImageHero = async ({
  children,
  image,
}: {
  children: React.ReactNode
  image?: MediaType | null | number
}) => {
  const medias = await getCachedMedias()()
  const placeholderMedia = medias?.find((m) => m.filename === 'post_placeholder')
  const media = (typeof image === 'object' ? image : null) ?? placeholderMedia
  const heading = (
    <div className="col-start-1 col-span-1 md:col-start-2 md:col-span-2">{children}</div>
  )

  if (!media) {
    /* The breathing room under the header, which only this treatment wants.
       The full-bleed one below runs the photograph straight up to the bar. */
    return <header className="container pt-16">{heading}</header>
  }

  return (
    <div className="relative flex items-end">
      <div className="container relative z-10 pb-8 text-white">{heading}</div>
      {/* `rem` rather than `vh`, capped by it. Sized to the window, the hero
          grew while the title it frames did not — 84% of `HomeHero` on a
          phone, 169% on a tall monitor. The cap is because `md` is a width
          breakpoint: a phone held sideways is 844x390, wide enough for `md`
          and too short for a 416px floor. */}
      <div className="min-h-[min(20rem,50vh)] select-none md:min-h-[min(26rem,60vh)] lg:min-h-[min(30rem,60vh)]">
        <Media fill priority imgClassName="-z-10 object-cover" resource={media} />
        <div className="bg-linear-to-t pointer-events-none absolute bottom-0 left-0 h-[90%] w-full from-black to-transparent" />
      </div>
    </div>
  )
}
