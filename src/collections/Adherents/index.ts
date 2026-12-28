import type { CollectionConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { adminOnlyFieldAccess } from '@/access/adminOnlyFieldAccess'

import { normaliseLicence, validateLicence } from './licence'
import { normalisePhone } from './phone'
import { ADHERENT_STATUSES } from './status'
import { fillFullName } from './hooks/fillFullName'
import {
  revalidateAdherentPages,
  revalidateAdherentPagesDelete,
} from './hooks/revalidateAdherentPages'
import { syncEndpoint } from './sync/endpoint'

/**
 * Everyone the club knows: the adhérents, which includes the conseil
 * d'administration and the animateurs rather than listing them apart.
 *
 * Deliberately *not* the `users` collection: couples share a mailbox and a few
 * people have none, while an auth collection needs one address per document.
 *
 * A member is not a user at all. The member space (`src/members`) trusts whoever
 * proves the mailbox, and reads every licensed fiche that carries its address
 * (`memberFiches`), through the Local API. So a couple shares one space.
 *
 * Read access is closed even though three pages publish parts of it. /board,
 * /animation-team and /trombinoscope are prerendered, so they read through the
 * Local API with `overrideAccess` and an explicit `select` and the data leaves
 * the server as HTML. Opening collection read instead would expose
 * `/api/adherents` — and with it the names of the people who have *not* agreed
 * to appear, which is exactly the list that must not be enumerable.
 */
export const Adherents: CollectionConfig<'adherents'> = {
  slug: 'adherents',
  labels: {
    singular: 'Adhérent',
    plural: 'Adhérents',
  },
  access: {
    create: adminOnly,
    delete: adminOnly,
    read: adminOnly,
    update: adminOnly,
  },
  admin: {
    components: {
      // The button that opens the CSV comparison, above the list it concerns,
      // and who the trombinoscope shows, with a way to the fiches it does not.
      beforeListTable: [
        '@/components/admin/AdherentsSyncLink#AdherentsSyncLink',
        '@/components/admin/TrombinoscopeStatus#TrombinoscopeStatus',
      ],
    },
    defaultColumns: ['fullName', 'status', 'licence', 'updatedAt'],
    group: 'Utilisateurs',
    // The derived name holds both halves, but the secretary looking for a
    // licence number or a first name should find the row by typing either.
    listSearchableFields: ['fullName', 'lastName', 'firstName', 'licence'],
    useAsTitle: 'fullName',
  },
  defaultSort: 'fullName',
  endpoints: [syncEndpoint],
  fields: [
    /**
     * Where the roster stands for this person, said outright rather than
     * inferred from which columns happen to be filled.
     *
     * The club's sheet answers "is this a current member?" three different ways
     * — a `Pointé` tick, a payment date, an FFR amount — and on the day it was
     * exported they disagreed by 190 people, because a season opens on 1
     * September and renewals arrive through the autumn. A member is not lapsed
     * because the secretary has not reached them yet, so the two states are
     * separate here.
     */
    {
      name: 'status',
      type: 'select',
      index: true,
      label: 'Situation',
      access: {
        create: adminOnlyFieldAccess,
        update: adminOnlyFieldAccess,
      },
      admin: {
        position: 'sidebar',
      },
      defaultValue: 'prospect',
      options: ADHERENT_STATUSES,
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'civility',
                  type: 'select',
                  label: 'Civilité',
                  access: {
                    create: adminOnlyFieldAccess,
                    update: adminOnlyFieldAccess,
                  },
                  admin: { width: '20%' },
                  options: [
                    { label: 'Mme', value: 'mme' },
                    { label: 'Mr', value: 'mr' },
                  ],
                },
                {
                  name: 'lastName',
                  type: 'text',
                  index: true,
                  label: 'Nom',
                  access: {
                    create: adminOnlyFieldAccess,
                    update: adminOnlyFieldAccess,
                  },
                  admin: { width: '40%' },
                  required: true,
                },
                {
                  name: 'firstName',
                  type: 'text',
                  label: 'Prénom',
                  access: {
                    create: adminOnlyFieldAccess,
                    update: adminOnlyFieldAccess,
                  },
                  admin: { width: '40%' },
                },
              ],
            },
            /**
             * Derived by `fillFullName`, never typed. Hidden rather than
             * read-only, for the reason `Locations.title` is: a greyed-out box
             * repeating the two fields above it is a question the editor has to
             * answer for no gain.
             */
            {
              name: 'fullName',
              type: 'text',
              index: true,
              admin: {
                hidden: true,
              },
            },
            {
              name: 'birthDate',
              type: 'date',
              label: 'Date de naissance',
              access: {
                create: adminOnlyFieldAccess,
                update: adminOnlyFieldAccess,
              },
              admin: {
                // Age is not stored: the sheet's column is a formula over this
                // date, and a stored copy would be wrong by the next birthday.
                description: 'L’âge n’est pas conservé, il se déduit de cette date.',
                date: { displayFormat: 'dd/MM/yyyy', pickerAppearance: 'dayOnly' },
              },
            },
            /**
             * ON HOLD. Family membership, as the sheet's `Rattaché(e)` column
             * records it: one adhérent pointing at the one whose adhesion covers
             * them. Hidden and unfilled until it is worth having.
             *
             * The sync cannot fill it as things stand. The column names the other
             * person in prose — « ANDERLINI Isabelle » — and turning that into a
             * relationship means matching on names, which is the one thing the
             * import deliberately does not do: matching on the licence is what
             * makes it safe, and 69 rows of household would buy back all the
             * ambiguity that was designed out. Sixty-one of them resolve cleanly
             * and eight do not, so it would need a human pass either way.
             *
             * Nothing reads it, so there is nothing to weigh that against yet.
             * Left in the schema, out of the way, for the day something does.
             */
            {
              name: 'household',
              type: 'relationship',
              label: 'Rattaché(e) à',
              relationTo: 'adherents',
              access: {
                create: adminOnlyFieldAccess,
                update: adminOnlyFieldAccess,
              },
              admin: {
                hidden: true,
              },
            },
          ],
          label: 'Identité',
        },
        {
          description:
            'Coordonnées privées. Rien n’est publié sur le site sans une autorisation cochée dans l’onglet « Publication ».',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'email',
                  type: 'email',
                  label: 'E-mail',
                  admin: {
                    description:
                      'Ouvre l’espace adhérent : qui lit cette boîte voit cette fiche. Un couple peut partager la même adresse.',
                    width: '50%',
                  },
                  hooks: {
                    // The address that a member types is compared in lower case.
                    beforeValidate: [
                      ({ value }) =>
                        typeof value === 'string' ? value.trim().toLowerCase() : value,
                    ],
                  },
                },
                {
                  name: 'phone',
                  type: 'text',
                  label: 'Téléphone',
                  admin: { width: '50%' },
                  hooks: {
                    beforeValidate: [({ value }) => normalisePhone(value)],
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'streetNumber',
                  type: 'text',
                  label: 'N°',
                  admin: { width: '15%' },
                },
                {
                  name: 'address',
                  type: 'text',
                  label: 'Adresse',
                  admin: { width: '85%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'postalCode',
                  type: 'text',
                  label: 'Code postal',
                  admin: { width: '30%' },
                },
                {
                  name: 'city',
                  type: 'text',
                  label: 'Ville',
                  admin: { width: '70%' },
                },
              ],
            },
          ],
          label: 'Coordonnées',
        },
        {
          description:
            'Ce que le site peut montrer de cet adhérent. Tout est décoché par défaut : une case non cochée ne paraît nulle part.',
          fields: [
            {
              name: 'photo',
              type: 'upload',
              label: 'Portrait',
              relationTo: 'media',
            },
            /**
             * Three permissions rather than one, because they are asked and
             * withdrawn separately: an animateur publishes a mobile number so
             * randonneurs can reach them about a sortie, which says nothing
             * about whether their face belongs on the trombinoscope.
             *
             * All three default to false, which means every page that reads this
             * collection returns nobody until permissions are collected. That is
             * the intended starting point: the pages keep their lists in
             * `src/data` until each one's consents are in, and move over then.
             */
            {
              name: 'publicationConsent',
              type: 'group',
              label: 'Publication sur le site',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'photo',
                      type: 'checkbox',
                      label: 'Portrait',
                      defaultValue: false,
                      admin: { width: '33%' },
                    },
                    {
                      name: 'phone',
                      type: 'checkbox',
                      label: 'Téléphone',
                      defaultValue: false,
                      admin: { width: '33%' },
                    },
                    {
                      name: 'email',
                      type: 'checkbox',
                      label: 'E-mail',
                      defaultValue: false,
                      admin: { width: '33%' },
                    },
                  ],
                },
              ],
            },
          ],
          label: 'Publication',
        },
        {
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'licence',
                  type: 'text',
                  label: 'N° de licence',
                  unique: true,
                  access: {
                    create: adminOnlyFieldAccess,
                    update: adminOnlyFieldAccess,
                  },
                  admin: {
                    description:
                      'Sept chiffres et une lettre, par exemple 0123456A. Sans licence, pas d’espace adhérent.',
                    placeholder: '0123456A',
                    width: '50%',
                  },
                  hooks: {
                    beforeValidate: [({ value }) => normaliseLicence(value)],
                  },
                  validate: validateLicence,
                },
                /**
                 * Not every adhérent holds their licence here: 26 of the club's
                 * 276 are licensed at another club and walk with this one.
                 */
                {
                  name: 'licenceClub',
                  type: 'text',
                  label: 'Club de la licence',
                  access: {
                    create: adminOnlyFieldAccess,
                    update: adminOnlyFieldAccess,
                  },
                  admin: {
                    description: 'Si la licence est prise dans un autre club.',
                    placeholder: 'Rando Toul',
                    width: '50%',
                  },
                },
              ],
            },
            {
              name: 'medicalCertificateDate',
              type: 'date',
              label: 'Certificat médical',
              access: {
                create: adminOnlyFieldAccess,
                update: adminOnlyFieldAccess,
              },
              admin: {
                date: { displayFormat: 'dd/MM/yyyy', pickerAppearance: 'dayOnly' },
                description: 'La date du certificat, pas son contenu.',
              },
            },
            /**
             * Nothing reads this yet. There is deliberately no rank beside it:
             * the order the conseil is read in belongs to the page that renders
             * it, not to a number on each of fifteen documents.
             */
            {
              name: 'boardRole',
              type: 'text',
              label: 'Fonction au conseil',
              access: {
                create: adminOnlyFieldAccess,
                update: adminOnlyFieldAccess,
              },
              admin: {
                description: 'La fonction, si l’adhérent siège au conseil.',
                placeholder: 'Trésorier',
              },
            },
            /** Who /animation-team lists: everyone with this ticked. */
            {
              name: 'isAnimateur',
              type: 'checkbox',
              index: true,
              label: 'Animateur ou animatrice',
              access: {
                create: adminOnlyFieldAccess,
                update: adminOnlyFieldAccess,
              },
              admin: {
                description:
                  'Fait paraître l’adhérent sur la page « Équipe d’animation ». Portrait et ' +
                  'téléphone n’y figurent qu’avec les autorisations de l’onglet « Publication ».',
              },
              defaultValue: false,
            },
          ],
          label: 'Club',
        },
      ],
    },
    /**
     * NOT IN USE, AND NOT YET DECIDED. Acknowledged, not forgotten — needs a
     * conversation before anything starts filling either of these.
     *
     * `adhesions` and `notes` are kept in the schema, hidden from the admin, and
     * written by nothing. The shapes look right for what the club will
     * eventually want: a row per season rather than the columns its spreadsheet
     * overwrites every September, and somewhere for the secretary's marginalia
     * to land. What has *not* been settled is whether the site should hold that
     * at all, who maintains it, and what it is for — the money in particular
     * belongs to whoever does the club's accounts, and that has not been asked.
     *
     * So the columns stay, because dropping and re-adding an array table is a
     * migration each way for no gain, and the fields stay hidden so the
     * committee is not shown a tab nobody can explain. The sync still computes
     * the notes and puts them in its report — a queried address or an unreadable
     * date is worth seeing — and writes neither.
     *
     * Unhiding them is a one-line change on the day there is an answer.
     */
    /**
     * One row per season, rather than a set of columns overwritten each
     * September. The sheet carries a single season and loses the last
     * one every time it is renewed; this keeps the history the club
     * currently throws away, and answers "was this person a member in
     * 2024?" without an archive of spreadsheets.
     */
    {
      name: 'adhesions',
      type: 'array',
      label: 'Adhésions',
      labels: {
        singular: 'Saison',
        plural: 'Saisons',
      },
      admin: {
        hidden: true,
      },
      access: {
        create: adminOnlyFieldAccess,
        read: adminOnlyFieldAccess,
        update: adminOnlyFieldAccess,
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'season',
              type: 'text',
              label: 'Saison',
              admin: { placeholder: '2026/2027', width: '25%' },
              required: true,
            },
            {
              name: 'paidOn',
              type: 'date',
              label: 'Payé le',
              admin: {
                date: { displayFormat: 'dd/MM/yyyy', pickerAppearance: 'dayOnly' },
                width: '25%',
              },
            },
            {
              name: 'amountFfr',
              type: 'number',
              label: 'Part FFR (€)',
              admin: { width: '25%' },
            },
            {
              name: 'amountClub',
              type: 'number',
              label: 'Part club (€)',
              admin: { width: '25%' },
            },
          ],
        },
        {
          name: 'note',
          type: 'text',
          label: 'Note',
        },
      ],
    },
    /**
     * Where the sheet's marginalia lands. Its `Date édition` and `Club
     * coût` columns are dropped, but nine rows carry « A vérifier » or
     * « A SUIVRE » in the first and twenty-one carry amounts in the
     * second that reconcile with nothing else — all of it written by
     * hand about people who have paid, so it is preserved as text here
     * rather than discarded with the columns.
     */
    {
      name: 'notes',
      type: 'textarea',
      label: 'Notes internes',
      admin: {
        hidden: true,
      },
      access: {
        create: adminOnlyFieldAccess,
        read: adminOnlyFieldAccess,
        update: adminOnlyFieldAccess,
      },
    },
  ],
  hooks: {
    afterChange: [revalidateAdherentPages],
    afterDelete: [revalidateAdherentPagesDelete],
    beforeValidate: [fillFullName],
  },
  timestamps: true,
}
