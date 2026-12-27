import type { CollectionConfig, FilterOptions, PayloadRequest, Where } from 'payload'

import type { Event } from '@/payload-types'

import {
  BlocksFeature,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { authenticated } from '../../access/authenticated'
import { Banner } from '../../blocks/Banner/config'
import { Code } from '../../blocks/Code/config'
import { MediaBlock } from '../../blocks/MediaBlock/config'
import { richTextLinkHint } from '@/fields/defaultLexical'
import { generatePreviewPath } from '@/utilities/generatePreviewPath'
import { hasRichText } from '@/utilities/hasRichText'
import { adminOnlyFieldAccess } from '@/access/adminOnlyFieldAccess'
import { checkRole } from '@/access/utilities'
import { revalidateEvent, revalidateEventDelete } from './hooks/revalidateEvent'

const richTextEditor = lexicalEditor({
  features: ({ rootFeatures }) => [
    ...rootFeatures,
    HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
    BlocksFeature({ blocks: [Banner, Code, MediaBlock] }),
    FixedToolbarFeature(),
    InlineToolbarFeature(),
    HorizontalRuleFeature(),
  ],
})

/** An event has a page to preview once it is saved and its « Contenu » is filled. */
const previewPath = (data: Record<string, unknown>, req: PayloadRequest) =>
  data?.id && hasRichText(data.pageContent)
    ? generatePreviewPath({ slug: String(data.id), collection: 'events', req })
    : null

/**
 * The animateurs, plus whoever the event already names: Payload checks this on
 * save, and an old event must stay editable once its animateur has stopped.
 */
const animateurOptions: FilterOptions<Event> = ({ data }): Where => {
  const animateurs: Where = { isAnimateur: { equals: true } }

  return data?.animateurs?.length
    ? { or: [animateurs, { id: { in: data.animateurs } }] }
    : animateurs
}

/** Wall-clock time as the programme announces it, e.g. `08:30`. */
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/

const validateTime = (value: unknown) =>
  !value || (typeof value === 'string' && timePattern.test(value))
    ? true
    : 'Indiquez une heure au format HH:MM, par exemple 08:30.'

/**
 * The title is optional because the outing category now carries what it used to
 * say — an event titled « Petite » next to a category reading « Petite » is the
 * same word typed twice, and the one an editor forgets to update is the one the
 * site shows. What is not allowed is an entry that names itself in neither
 * place: that renders as a card with a time and nothing else.
 *
 * Only checked on publish. Payload skips field validation on drafts, so a
 * half-filled event still saves and still autosaves.
 */
const requireTitleOrCategory = (
  value: unknown,
  { data }: { data?: { outingCategory?: unknown } },
) =>
  value || data?.outingCategory
    ? true
    : 'Donnez un intitulé, ou choisissez une catégorie de sortie.'

/**
 * Anything the club puts on a date: the weekly randonnées, a sortie à la
 * journée, an assemblée générale.
 *
 * Most events are a card in the agenda and nothing more. Filling the « Contenu »
 * tab gives one a page of its own, which its card then links to. That tab alone
 * decides it, so any event can have a page, whatever its category.
 */
export const Events: CollectionConfig<'events'> = {
  slug: 'events',
  labels: {
    singular: 'Événement',
    plural: 'Événements',
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: ({ req: { user } }) => {
      if (user && checkRole(['admin'], user)) {
        return true
      }

      return {
        _status: {
          equals: 'published',
        },
      }
    },
    update: authenticated,
  },
  defaultPopulate: {
    title: true,
    date: true,
    startTime: true,
    endTime: true,
    distance: true,
    elevationGain: true,
    membersOnly: true,
    content: true,
    startLocation: true,
  },
  defaultSort: 'date',
  admin: {
    defaultColumns: ['date', 'outingCategory', 'title', 'startTime'],
    livePreview: {
      url: ({ data, req }) => previewPath(data, req),
    },
    preview: (data, { req }) => previewPath(data, req),
    useAsTitle: 'title',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Informations',
          fields: [
            {
              name: 'title',
              type: 'text',
              label: 'Intitulé',
              validate: requireTitleOrCategory,
              hooks: {
                /**
                 * Clearing the field in the admin submits an empty string, not `null`,
                 * and an empty string is a value: it survives `??`, it is not caught by
                 * `exists: false`, and it reads as « this event has a title » to
                 * anything that does not think to trim it. One did, and a « Grande »
                 * whose intitulé had been cleared by hand went on the home page with no
                 * name at all.
                 *
                 * So the absence is stored as an absence. Rows written before this keep
                 * their empty string until they are next saved, which is why the agenda
                 * also treats one as no title rather than relying on this alone.
                 */
                beforeValidate: [
                  ({ value }) => (typeof value === 'string' && !value.trim() ? null : value),
                ],
              },
              admin: {
                description:
                  'Le nom de l’événement quand la catégorie ne suffit pas : « Assemblée générale », « Journée interclubs santé ».',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'startTime',
                  type: 'text',
                  label: 'Heure de début',
                  validate: validateTime,
                  admin: {
                    placeholder: '09:00',
                    width: '50%',
                  },
                },
                {
                  name: 'endTime',
                  type: 'text',
                  label: 'Heure de fin',
                  validate: validateTime,
                  admin: {
                    placeholder: '11:30',
                    width: '50%',
                  },
                },
              ],
            },
            {
              name: 'animateurs',
              type: 'relationship',
              label: 'Animateurs',
              relationTo: 'adherents',
              hasMany: true,
              // The site prints these names with the fiches' own access check
              // overridden, and any account can write events: without this, one could
              // read back the name behind a guessed fiche id.
              access: {
                create: adminOnlyFieldAccess,
                read: adminOnlyFieldAccess,
                update: adminOnlyFieldAccess,
              },
              admin: {
                description:
                  'Les adhérents dont la fiche est cochée « Animateur ou animatrice ». La carte affiche leur prénom.',
              },
              filterOptions: animateurOptions,
            },
            {
              name: 'ledByBoard',
              type: 'checkbox',
              label: 'Animé par le conseil d’administration',
              admin: {
                description: 'Affiche « Conseil d’Administration » comme animateur.',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'distance',
                  type: 'number',
                  label: 'Distance (km)',
                  min: 0,
                  admin: {
                    placeholder: '11,9',
                    step: 0.1,
                    width: '50%',
                  },
                },
                {
                  name: 'elevationGain',
                  type: 'number',
                  label: 'Dénivelé positif (m)',
                  min: 0,
                  admin: {
                    placeholder: '261',
                    width: '50%',
                  },
                },
              ],
            },
            {
              name: 'membersOnly',
              type: 'checkbox',
              label: 'Réservé aux adhérent(e)s',
              admin: {
                description:
                  'Affiche l’étiquette « Réservé aux adhérent(e)s » à côté du nom de l’événement.',
              },
            },
            {
              name: 'content',
              type: 'richText',
              label: 'Détails',
              admin: {
                description: 'Le texte affiché sur la carte, dans l’agenda.',
              },
              editor: richTextEditor,
            },
          ],
        },
        {
          label: 'Contenu',
          description:
            'Facultatif. Une fois le contenu rempli, l’événement a sa propre page et sa carte y mène.',
          fields: [
            {
              name: 'heroImage',
              type: 'upload',
              label: 'Image principale',
              relationTo: 'media',
            },
            {
              name: 'pageContent',
              type: 'richText',
              label: 'Contenu de la page',
              admin: {
                description: richTextLinkHint,
              },
              editor: richTextEditor,
            },
          ],
        },
      ],
    },
    {
      name: 'date',
      type: 'date',
      required: true,
      index: true,
      label: 'Date',
      admin: {
        date: {
          pickerAppearance: 'dayOnly',
        },
        position: 'sidebar',
      },
    },
    /**
     * Which of the club's walks this is. Optional, because an event is not
     * always an outing — an assemblée générale has no category, and neither has
     * an event created before this field existed.
     */
    {
      name: 'outingCategory',
      type: 'relationship',
      label: 'Catégorie de sortie',
      relationTo: 'outingCategories',
      admin: {
        description: 'Choisissez la catégorie, ou créez-la si le club en propose une nouvelle.',
        position: 'sidebar',
      },
    },
    /**
     * Where the walk starts, as a document rather than as a line of the body
     * text and a Google Maps short link pasted beside it. The same places come
     * round constantly, so this is a pick from a list far more often than it is
     * a new entry — and the pin behind it belongs to the place, not to this
     * one outing, so correcting it corrects every event that meets there.
     *
     * The body text is left exactly as it is for now: nothing renders this
     * yet, so removing the line would take the meeting point off the site.
     */
    {
      name: 'startLocation',
      type: 'relationship',
      label: 'Lieu de départ',
      relationTo: 'locations',
      admin: {
        description: 'Cherchez un lieu déjà utilisé, ou créez-le s’il est nouveau.',
        position: 'sidebar',
      },
    },
    {
      // Superseded by `outingCategory` above, which is what typing an event
      // turned out to need: one kind per outing, with a logo, in a list of its
      // own rather than in the general-purpose taxonomy the shop also uses.
      // Left in place only so that dropping it is a migration of its own, once
      // production is confirmed to hold no event that uses it.
      name: 'categories',
      type: 'relationship',
      label: 'Catégories',
      admin: {
        position: 'sidebar',
      },
      hasMany: true,
      relationTo: 'categories',
    },
  ],
  hooks: {
    afterChange: [revalidateEvent],
    afterDelete: [revalidateEventDelete],
  },
  versions: {
    drafts: {
      schedulePublish: true,
    },
    maxPerDoc: 10,
  },
}
