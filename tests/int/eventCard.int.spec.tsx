import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import type { AgendaEvent } from '@/components/agenda/groupEvents'

/* The code block's copy icon comes from `@payloadcms/ui`, whose stylesheet
 * Node cannot import; no test here has a code block. */
vi.mock('@/blocks/Code/Component', () => ({ CodeBlock: () => null }))

const { EventCard } = await import('@/components/agenda/EventCard')

const details = (...lines: string[]): AgendaEvent['content'] => ({
  root: {
    type: 'root',
    children: lines.map((text) => ({
      type: 'paragraph',
      children: [
        { type: 'text', detail: 0, format: 0, mode: 'normal', style: '', text, version: 1 },
      ],
      direction: null,
      format: '',
      indent: 0,
      version: 1,
    })),
    direction: null,
    format: '',
    indent: 0,
    version: 1,
  },
})

const lines = (event: Partial<AgendaEvent>) => {
  const html = renderToStaticMarkup(<EventCard date="2027-01-04" {...event} />)

  return [...html.matchAll(/<p>(.*?)<\/p>/g)].map(([, line]) => line.replace(/<[^>]+>/g, ''))
}

describe('the distance and the dénivelé on the card', () => {
  it('prints them under the first line of the details', () => {
    expect(
      lines({
        content: details('Animateur : Isabelle', 'Repas tiré du sac'),
        distance: 11.9,
        elevationGain: 261,
      }),
    ).toEqual(['Animateur : Isabelle', '11,9 Km - 261 D+', 'Repas tiré du sac'])
  })

  it('prints them on an event with no details', () => {
    expect(lines({ distance: 10, elevationGain: 75 })).toEqual(['10,0 Km - 75 D+'])
  })

  it('prints the one that is known', () => {
    expect(lines({ distance: 10 })).toEqual(['10,0 Km'])
    expect(lines({ elevationGain: 0 })).toEqual(['0 D+'])
  })

  it('leaves the details alone when neither is known', () => {
    expect(lines({ content: details('Animateur : Isabelle') })).toEqual(['Animateur : Isabelle'])
  })
})

describe('the members-only tag', () => {
  const card = (membersOnly?: boolean) =>
    renderToStaticMarkup(
      <EventCard date="2027-01-14" membersOnly={membersOnly} title="Galette des Rois" />,
    )

  it('is printed on the events that carry it, and on no other', () => {
    expect(card(true)).toContain('Réservé aux adhérent(e)s')
    expect(card(false)).not.toContain('Réservé')
    expect(card()).not.toContain('Réservé')
  })
})

describe('the link to an event’s page', () => {
  const links = (event: Partial<AgendaEvent>) => {
    const html = renderToStaticMarkup(<EventCard date="2027-01-04" {...event} />)

    return [...html.matchAll(/<a [^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/g)].map(([, href, text]) => [
      href,
      text.replace(/<[^>]+>/g, ''),
    ])
  }

  it('says where it goes, naming the event for a screen reader', () => {
    expect(links({ href: '/events/42-galette-des-rois', title: 'Galette des Rois' })).toEqual([
      ['/events/42-galette-des-rois', 'Voir les détails : Galette des Rois'],
    ])
  })

  it('is not on an event with no page', () => {
    expect(links({ title: 'Grande' })).toEqual([])
  })
})
