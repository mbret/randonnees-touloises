import type { CollectionConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'

export const GlobalPages: CollectionConfig = {
  slug: 'globalPages',
  labels: {
    singular: 'Page du site',
    plural: 'Pages du site',
  },
  admin: {
    useAsTitle: 'name',
  },
  access: {
    // An account can lack the admin role, so a signed-in user is not enough.
    create: adminOnly,
    delete: adminOnly,
    read: () => true,
    update: adminOnly,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Nom',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      label: 'Identifiant d’URL',
      required: true,
    },
  ],
}
