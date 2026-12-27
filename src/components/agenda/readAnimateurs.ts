import type { Payload } from 'payload'

import type { Adherent, Event } from '@/payload-types'

type Person = Pick<Adherent, 'firstName' | 'id' | 'lastName'>

const BOARD = 'Conseil d’Administration'

const collator = new Intl.Collator('fr', { sensitivity: 'base' })

const firstNameOf = ({ firstName }: Person) => firstName?.trim() ?? ''

/** « Pascal », or « Daniel D. » when another animateur has the same first name. */
const printedName = (person: Person, people: Person[]): string => {
  const firstName = firstNameOf(person)
  const lastName = person.lastName.trim()

  if (!firstName) return lastName

  const isShared = people.some(
    (other) => other.id !== person.id && collator.compare(firstNameOf(other), firstName) === 0,
  )

  return isShared ? `${firstName} ${lastName.charAt(0)}.` : firstName
}

/**
 * Who leads each of these events, as the site prints it.
 *
 * Read with the access check overridden because the fiches are closed to
 * visitors, so only pass events the visitor may see, and return names alone.
 */
export const readAnimateurs = async (
  payload: Payload,
  events: Pick<Event, 'id'>[],
  { draft = false }: { draft?: boolean } = {},
): Promise<Map<number, string[]>> => {
  if (!events.length) return new Map()

  const { docs: leaders } = await payload.find({
    collection: 'events',
    depth: 0,
    draft,
    overrideAccess: true,
    pagination: false,
    select: { animateurs: true, ledByBoard: true },
    where: { id: { in: events.map(({ id }) => id) } },
  })

  const idsOf = ({ animateurs }: Pick<Event, 'animateurs'>) =>
    (animateurs ?? []).map((animateur) =>
      typeof animateur === 'object' ? animateur.id : animateur,
    )
  const ids = [...new Set(leaders.flatMap(idsOf))]

  // Every animateur, not only those named here, to tell which first names are shared.
  const { docs: people } = ids.length
    ? await payload.find({
        collection: 'adherents',
        depth: 0,
        overrideAccess: true,
        pagination: false,
        select: { firstName: true, lastName: true },
        where: { or: [{ isAnimateur: { equals: true } }, { id: { in: ids } }] },
      })
    : { docs: [] }

  const names = new Map(people.map((person) => [person.id, printedName(person, people)]))

  return new Map(
    leaders.map((event) => [
      event.id,
      [...idsOf(event).flatMap((id) => names.get(id) ?? []), ...(event.ledByBoard ? [BOARD] : [])],
    ]),
  )
}
