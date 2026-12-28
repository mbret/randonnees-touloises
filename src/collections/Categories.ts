import type { CollectionConfig } from 'payload'

import { publicAccess } from '@/access/publicAccess'
import { adminOnly } from '@/access/adminOnly'
import { slugField } from 'payload'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: {
    singular: 'Catégorie',
    plural: 'Catégories',
  },
  access: {
    // An account can lack the admin role, so a signed-in user is not enough.
    create: adminOnly,
    delete: adminOnly,
    read: publicAccess,
    update: adminOnly,
  },
  admin: {
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Nom',
      required: true,
    },
    slugField({
      position: undefined,
    }),
  ],
}
