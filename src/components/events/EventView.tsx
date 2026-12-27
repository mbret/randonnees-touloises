import configPromise from '@payload-config'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import React from 'react'

import type { Event } from '@/payload-types'

import { Animateurs } from '@/components/agenda/Animateurs'
import { MembersOnlyPill } from '@/components/agenda/MembersOnlyPill'
import { formatOutingFigures } from '@/components/agenda/outingFigures'
import { readAnimateurs } from '@/components/agenda/readAnimateurs'
import { StartLocation } from '@/components/agenda/StartLocation'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PostViewClient } from '@/components/posts/PostViewClient'
import { formatSchedule } from '@/components/programs/formatSchedule'
import RichText from '@/components/RichText'
import { ImageHero } from '@/heros/ImageHero'
import { hasRichText } from '@/utilities/hasRichText'
import { dayInFrance } from '@/utilities/parisDay'
import { eventName } from './getEvents'

/** An event's own page: what its card says, then what the « Contenu » tab holds. */
export async function EventView({ event }: { event: Event }) {
  const { isEnabled: draft } = await draftMode()
  const { content, date, endTime, heroImage, membersOnly, pageContent, startTime } = event
  const startLocation = typeof event.startLocation === 'object' ? event.startLocation : null
  const payload = await getPayload({ config: configPromise })
  const animateurs = (await readAnimateurs(payload, [event], { draft })).get(event.id)
  const figures = formatOutingFigures({
    distance: event.distance ?? undefined,
    elevationGain: event.elevationGain ?? undefined,
  })
  const times = [startTime, endTime].filter(Boolean).join(' – ')

  return (
    <article className="pb-16">
      <PostViewClient />

      {draft && <LivePreviewListener />}

      <ImageHero image={heroImage}>
        <h1 className="mb-6 text-3xl md:text-5xl lg:text-6xl">{eventName(event)}</h1>
        <div className="flex flex-col gap-1 text-sm md:flex-row md:gap-8">
          <p>{formatSchedule(dayInFrance(date))}</p>
          {times && <p>{times}</p>}
        </div>
        {membersOnly && (
          <div className="mt-3">
            <MembersOnlyPill />
          </div>
        )}
      </ImageHero>

      <div className="container flex flex-col gap-8 pt-8">
        {(startLocation || animateurs?.length || figures || hasRichText(content)) && (
          <div className="flex flex-col gap-3 border-b pb-8">
            {startLocation && <StartLocation location={startLocation} />}
            {!!animateurs?.length && <Animateurs names={animateurs} />}
            {figures && <p className="font-semibold">{figures}</p>}
            {content && (
              <RichText className="w-full max-w-none" data={content} enableGutter={false} />
            )}
          </div>
        )}

        {pageContent && (
          <RichText className="w-full max-w-none" data={pageContent} enableGutter={false} />
        )}
      </div>
    </article>
  )
}
