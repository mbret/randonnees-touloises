import type { Metadata } from 'next'

import { redirect } from 'next/navigation'
import React from 'react'

import { summarise } from '@/collections/Posts/hooks/fillMeta'
import { EventView } from '@/components/events/EventView'
import { eventName, getEventPages, queryEventById } from '@/components/events/getEvents'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import { getImageURL } from '@/seo/imageUrl'
import { servedAt } from '@/seo/servedAt'
import { absoluteUrl } from '@/seo/absoluteUrl'
import { eventIdFrom, eventPath, EVENTS_BASE } from '@/utilities/eventPath'

type Args = {
  params: Promise<{
    slug?: string
  }>
}

const queryEvent = async (slug: string) => {
  const id = eventIdFrom(slug)

  return id === null ? null : queryEventById(id)
}

export async function generateStaticParams() {
  const pages = await getEventPages()

  return pages.map(({ path }) => ({ slug: path.slice(EVENTS_BASE.length + 1) }))
}

export default async function EventPage({ params: paramsPromise }: Args) {
  const { slug = '' } = await paramsPromise
  const event = await queryEvent(slug)

  if (!event) return <PayloadRedirects url={`${EVENTS_BASE}/${slug}`} />

  const path = eventPath({ id: event.id, name: eventName(event) })

  // The id found it, so a link shared before a rename still leads here.
  if (path !== `${EVENTS_BASE}/${slug}`) redirect(path)

  return <EventView event={event} />
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = '' } = await paramsPromise
  const event = await queryEvent(slug)

  if (!event) return {}

  const name = eventName(event)
  const description = summarise(event.pageContent)

  return {
    description,
    ...servedAt(absoluteUrl(eventPath({ id: event.id, name })), {
      description,
      images: [{ url: getImageURL(event.heroImage) }],
    }),
    ...(name ? { title: name } : {}),
  }
}
