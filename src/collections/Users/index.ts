import type { CollectionConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { adminOrSelf } from '@/access/adminOrSelf'
import { checkRole } from '@/access/utilities'
import { roleField } from '@/fields/role'
import { getServerSideURL } from '@/utilities/getURL'
import {
  noteAuthorPagesBeforeDelete,
  revalidateAuthorPages,
  revalidateAuthorPagesDelete,
} from './hooks/revalidateAuthorPages'
import { expireSignedInCookie, setSignedInCookie } from './hooks/signedInCookie'
import { validatePasswordLength } from './password'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: {
    singular: 'Utilisateur',
    plural: 'Utilisateurs',
  },
  access: {
    admin: ({ req: { user } }) => checkRole(['admin'], user),
    // Accounts are for the administration. A member has none, see `src/members`.
    create: adminOnly,
    delete: adminOnly,
    read: adminOrSelf,
    // Payload's default lets any signed-in user unlock an account.
    unlock: adminOnly,
    update: adminOrSelf,
  },
  admin: {
    group: 'Utilisateurs',
    defaultColumns: ['name', 'email'],
    useAsTitle: 'name',
  },
  auth: {
    // A local run is on http, where a browser can refuse a Secure cookie.
    cookies: { secure: getServerSideURL().startsWith('https:') },
  },
  hooks: {
    afterChange: [revalidateAuthorPages],
    afterDelete: [revalidateAuthorPagesDelete],
    afterLogin: [setSignedInCookie],
    afterLogout: [expireSignedInCookie],
    afterRefresh: [setSignedInCookie],
    beforeDelete: [noteAuthorPagesBeforeDelete],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Nom',
    },
    roleField,
    /* Payload validates this override at creation, update and reset. Virtual: it gets no column. */
    {
      name: 'password',
      type: 'text',
      label: 'Mot de passe',
      hidden: true,
      validate: validatePasswordLength,
      virtual: true,
    },
    {
      name: 'orders',
      type: 'join',
      label: 'Commandes',
      collection: 'orders',
      on: 'customer',
      admin: {
        allowCreate: false,
        defaultColumns: ['id', 'createdAt', 'total', 'currency', 'items'],
      },
    },
    {
      name: 'cart',
      type: 'join',
      label: 'Panier',
      collection: 'carts',
      on: 'customer',
      admin: {
        allowCreate: false,
        defaultColumns: ['id', 'createdAt', 'total', 'currency', 'items'],
      },
    },
    {
      name: 'addresses',
      type: 'join',
      label: 'Adresses',
      collection: 'addresses',
      on: 'customer',
      admin: {
        allowCreate: false,
        defaultColumns: ['id'],
      },
    },
  ],
  timestamps: true,
}
