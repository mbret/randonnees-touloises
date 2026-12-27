export const EVENTS_BASE = '/events'

/**
 * Every event page, by its route file: Next tags a cached page with its file's
 * path, `(frontend)` group included. An event's address holds its name, which
 * its category may supply, so one pattern covers a rename wherever it happens.
 */
export const EVENT_PAGES = '/(frontend)/events/[slug]'

const slugify = (name: string) =>
  name
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

/**
 * Where an event's page lives: `/events/42-galette-des-rois`.
 *
 * The id is what finds the event and the name is there for the reader. The
 * club repeats its names every year, so a name alone would clash, and a rename
 * would break the links already shared.
 */
export const eventPath = ({ id, name }: { id: number; name?: string }) =>
  `${EVENTS_BASE}/${[id, slugify(name ?? '')].filter(Boolean).join('-')}`

/** The id an address holds. Nine digits at most, which Postgres reads as an integer. */
export const eventIdFrom = (slug: string) => {
  const id = /^(\d{1,9})(?:-|$)/.exec(slug)?.[1]

  return id ? Number(id) : null
}
