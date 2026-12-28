import type { CollectionConfig } from 'payload'

/**
 * The sign-in links that visitors asked for and nobody used yet, for a day. Only
 * `signInLink.ts` reads and writes them, through the Local API. An address here
 * is not always an adhérent's: only those get the e-mail.
 */
export const SignInLinks: CollectionConfig<'sign-in-links'> = {
  slug: 'sign-in-links',
  access: {
    create: () => false,
    delete: () => false,
    read: () => false,
    update: () => false,
  },
  admin: { hidden: true },
  fields: [
    { name: 'email', type: 'email', required: true },
    { name: 'interval', type: 'number', required: true },
    { name: 'tokenHash', type: 'text', index: true, required: true },
  ],
  indexes: [{ fields: ['email', 'interval'], unique: true }],
  lockDocuments: false,
}
