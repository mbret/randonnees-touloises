import configPromise from '@payload-config'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Event } from '@/payload-types'

import { outingName } from '@/components/agenda/groupEvents'
import { eventPath } from '@/utilities/eventPath'
import { hasRichText } from '@/utilities/hasRichText'

/** What an event is called, once its category has been read with it. */
export const eventName = ({ outingCategory, title }: Pick<Event, 'outingCategory' | 'title'>) =>
  outingName(title, typeof outingCategory === 'object' ? outingCategory?.title : undefined)

export const queryEventById = cache(async (id: number) => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayload({ config: configPromise })

  const { docs } = await payload.find({
    collection: 'events',
    draft,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: { id: { equals: id } },
  })
  const event = docs[0]

  return event && hasRichText(event.pageContent) ? event : null
})

/** The address of every published event that has a page. */
export const getEventPages = async () => {
  const payload = await getPayload({ config: configPromise })

  const { docs } = await payload.find({
    collection: 'events',
    depth: 1,
    draft: false,
    overrideAccess: false,
    pagination: false,
    select: { outingCategory: true, pageContent: true, title: true, updatedAt: true },
    where: { pageContent: { exists: true } },
  })

  return docs
    .filter((event) => hasRichText(event.pageContent))
    .map((event) => ({
      path: eventPath({ id: event.id, name: eventName(event) }),
      updatedAt: event.updatedAt,
    }))
}
