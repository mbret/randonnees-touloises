import type { Block } from 'payload'

export const MediaBlock: Block = {
  slug: 'mediaBlock',
  admin: {
    images: {
      thumbnail: {
        alt: 'Une image ou une vidéo sur toute la largeur, ou un lien vers un document.',
        url: '/blocks/media.svg',
      },
    },
  },
  interfaceName: 'MediaBlock',
  labels: {
    singular: 'Média',
    plural: 'Médias',
  },
  fields: [
    {
      name: 'media',
      type: 'upload',
      label: 'Fichier',
      admin: {
        description:
          'Une image ou une vidéo s’affiche telle quelle. Un document (PDF…) devient un lien qui l’ouvre.',
      },
      relationTo: 'media',
      required: true,
    },
  ],
}
