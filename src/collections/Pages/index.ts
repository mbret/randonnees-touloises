import type { CollectionConfig } from 'payload'

import { adminOrPublishedStatus } from '@/access/adminOrPublishedStatus'
import { Archive } from '../../blocks/ArchiveBlock/config'
import { CallToAction } from '../../blocks/CallToAction/config'
import { Content } from '../../blocks/Content/config'
import { FormBlock } from '../../blocks/Form/config'
import { IconCards } from '../../blocks/IconCards/config'
import { MediaBlock } from '../../blocks/MediaBlock/config'
import { MediaLinks } from '../../blocks/MediaLinks/config'
import { MembershipTiers } from '../../blocks/MembershipTiers/config'
import { hero } from '@/heros/config'
import { slugField } from 'payload'
import { populatePublishedAt } from '../../hooks/populatePublishedAt'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import { revalidateDelete, revalidatePage } from './hooks/revalidatePage'
import { AUTOSAVE_INTERVAL } from '../autosaveInterval'

import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'
import { adminOnly } from '@/access/adminOnly'
import { ProfileCardsBlockConfig } from '@/blocks/ProfileCards/config'
import { TrombinoscopeBlockConfig } from '@/blocks/Trombinoscope/config'
import { navOrderDescription } from '@/navigation/Header/navOrderDescription'

export const Pages: CollectionConfig<'pages'> = {
  slug: 'pages',
  labels: {
    singular: 'Page',
    plural: 'Pages',
  },
  /**
   * An account can lack the admin role, so a signed-in user is not enough.
   *
   * The `profileCards` block also needs it. It reads the adhérents that a page
   * names with the access check off, so only an administrator may name them.
   */
  access: {
    create: adminOnly,
    delete: adminOnly,
    read: adminOrPublishedStatus,
    readVersions: adminOnly,
    update: adminOnly,
  },
  // This config controls what's populated by default when a page is referenced
  // https://payloadcms.com/docs/queries/select#defaultpopulate-collection-config-property
  // Type safe if the collection slug generic is passed to `CollectionConfig` - `CollectionConfig<'pages'>
  defaultPopulate: {
    title: true,
    slug: true,
  },
  admin: {
    defaultColumns: ['title', 'slug', 'updatedAt'],
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          collection: 'pages',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        collection: 'pages',
        req,
      }),
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Titre',
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          fields: [hero],
          label: 'En-tête',
        },
        {
          fields: [
            {
              name: 'layout',
              type: 'blocks',
              label: 'Blocs',
              blocks: [
                CallToAction,
                Content,
                MediaBlock,
                Archive,
                FormBlock,
                IconCards,
                MediaLinks,
                MembershipTiers,
                ProfileCardsBlockConfig,
                TrombinoscopeBlockConfig,
              ],
              required: true,
              admin: {
                initCollapsed: true,
              },
            },
          ],
          label: 'Contenu',
        },
        {
          name: 'meta',
          label: 'Référencement',
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({
              hasGenerateFn: true,
            }),
            MetaImageField({
              relationTo: 'media',
            }),

            MetaDescriptionField({}),
            PreviewField({
              // if the `generateUrl` function is configured
              hasGenerateFn: true,

              // field paths to match the target field for data
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    {
      name: 'publishedAt',
      type: 'date',
      label: 'Publié le',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'showInNav',
      type: 'checkbox',
      label: 'Afficher dans le menu',
      defaultValue: true,
      admin: {
        description:
          'Une page publiée entre dans le menu de navigation. Décochez pour la publier sans l’y ajouter.',
        position: 'sidebar',
      },
    },
    {
      name: 'navLabel',
      type: 'text',
      label: 'Libellé dans le menu',
      admin: {
        condition: (_, siblingData) => Boolean(siblingData?.showInNav),
        description: 'Par défaut, le titre de la page. Un libellé court tient mieux dans le menu.',
        position: 'sidebar',
      },
    },
    {
      name: 'navOrder',
      type: 'number',
      label: 'Ordre dans le menu',
      admin: {
        condition: (_, siblingData) => Boolean(siblingData?.showInNav),
        description: navOrderDescription('la page'),
        position: 'sidebar',
      },
    },
    slugField(),
  ],
  hooks: {
    afterChange: [revalidatePage],
    beforeChange: [populatePublishedAt],
    afterDelete: [revalidateDelete],
  },
  versions: {
    drafts: {
      autosave: {
        interval: AUTOSAVE_INTERVAL,
      },
      schedulePublish: true,
    },
    maxPerDoc: 50,
  },
}
