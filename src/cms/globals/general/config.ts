import type { Field, GlobalConfig, TextFieldSingleValidation } from 'payload'
import { text } from 'payload/shared'

import { adminOnly } from '@/access/adminOnly'

import { revalidateGeneral } from './revalidateGeneral'

const validateHighlight: TextFieldSingleValidation = (value, args) => {
  const valid = text(value, args)
  if (valid !== true || !value) return valid

  const { heroTagline } = args.siblingData as { heroTagline?: string | null }

  return heroTagline?.includes(value)
    ? true
    : 'Ces mots doivent figurer à l’identique dans la phrase d’accroche.'
}

type FigureDefaults = { value: string; label: string; shortLabel: string }

const figure = (name: string, label: string, defaults: FigureDefaults): Field => ({
  name,
  type: 'group',
  label,
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'value',
          type: 'text',
          label: 'Chiffre',
          defaultValue: defaults.value,
          required: true,
        },
        {
          name: 'label',
          type: 'text',
          label: 'Libellé',
          defaultValue: defaults.label,
          required: true,
        },
        {
          name: 'shortLabel',
          type: 'text',
          label: 'Libellé court (téléphone)',
          defaultValue: defaults.shortLabel,
          required: true,
        },
      ],
    },
  ],
})

/**
 * The home page's words and photograph.
 *
 * A global rather than a document of `pages`: the agenda and the programme on
 * the home page are assembled by code, and as a page it could be deleted,
 * unpublished or given another address.
 *
 * The slug is `general` while the admin reads « Page d’accueil », because the
 * slug names the table and the cache tag, and nobody editing sees it.
 *
 * Every text has a default, which is also the column's default in the database:
 * a database where nobody has saved this screen shows the same page.
 */
export const General: GlobalConfig = {
  slug: 'general',
  label: 'Page d’accueil',
  access: {
    read: () => true,
    // An account can lack the admin role, so a signed-in user is not enough.
    update: adminOnly,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'En-tête',
          fields: [
            {
              /* Optional: while it is empty, the hero draws the site's
               * « à définir » stand-in. */
              name: 'homeHeroImage',
              type: 'upload',
              label: 'Image d’en-tête',
              admin: {
                description:
                  'La grande photo tout en haut de la page d’accueil. Une image large et en haute ' +
                  'définition (au moins 2000 px de large) : elle occupe toute la largeur de l’écran. ' +
                  'Le texte se pose sur le bas de la photo, alors évitez d’y placer un sujet ' +
                  'important. Sans image, la page d’accueil affiche un cadre « à définir » à la ' +
                  'place de la photo.',
              },
              relationTo: 'media',
              required: false,
            },
            {
              name: 'heroTitle',
              type: 'text',
              label: 'Nom du club',
              defaultValue: 'Randonnées Touloises',
              required: true,
            },
            {
              name: 'heroTagline',
              type: 'text',
              label: 'Phrase d’accroche',
              defaultValue: 'Partager le plaisir de la randonnée, depuis 1987.',
              required: true,
            },
            {
              name: 'heroHighlight',
              type: 'text',
              label: 'Mots en orange',
              admin: {
                description:
                  'Les mots de la phrase d’accroche à afficher en orange. Laissez vide pour n’en ' +
                  'mettre aucun en couleur.',
              },
              defaultValue: 'depuis 1987',
              validate: validateHighlight,
            },
            {
              name: 'heroIntro',
              type: 'textarea',
              label: 'Présentation',
              admin: {
                description: 'Ce texte n’apparaît pas sur téléphone, faute de place.',
              },
              defaultValue:
                'Six sorties par semaine autour de Toul, pour tous les niveaux, encadrées par des ' +
                'animateurs et animatrices diplômés.',
              required: true,
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'heroAgendaButton',
                  type: 'text',
                  label: 'Bouton vers les sorties du mois',
                  defaultValue: 'Prochaines sorties',
                  required: true,
                },
                {
                  name: 'heroProgramsButton',
                  type: 'text',
                  label: 'Bouton vers le programme',
                  defaultValue: 'Programme et séjours',
                  required: true,
                },
              ],
            },
          ],
        },
        {
          label: 'Chiffres clés',
          description:
            'La page « À propos de nous » reprend ces chiffres : les modifier ici la met aussi à ' +
            'jour.',
          fields: [
            {
              name: 'figures',
              type: 'group',
              label: false,
              admin: { hideGutter: true },
              fields: [
                figure('members', 'Adhérents', {
                  value: '260',
                  label: 'Adhérents',
                  shortLabel: 'adhérents',
                }),
                figure('leaders', 'Animateurs', {
                  value: '20',
                  label: 'Animateurs et animatrices diplômés',
                  shortLabel: 'animateurs',
                }),
                {
                  name: 'year',
                  type: 'text',
                  label: 'Année des randonnées et des kilomètres',
                  admin: {
                    description:
                      'Ajoutée d’elle-même après les deux libellés ci-dessous : « Randonnées en 2025 ».',
                  },
                  defaultValue: '2025',
                  required: true,
                },
                figure('outings', 'Randonnées', {
                  value: '342',
                  label: 'Randonnées',
                  shortLabel: 'randonnées',
                }),
                figure('kilometres', 'Kilomètres', {
                  value: '59 000',
                  label: 'Kilomètres parcourus',
                  shortLabel: 'km',
                }),
              ],
            },
          ],
        },
        {
          label: 'Sorties du mois',
          description: 'Les sorties elles-mêmes se gèrent dans « Événements ».',
          fields: [
            {
              name: 'agendaTitle',
              type: 'text',
              label: 'Titre',
              defaultValue: 'Nos sorties du mois',
              required: true,
            },
            {
              name: 'agendaIntro',
              type: 'textarea',
              label: 'Texte sous le titre',
              defaultValue:
                'Sauf modification du parcours pendant la randonnée (cela peut arriver !), les km et ' +
                'D+ (somme de toutes les montées du parcours) annoncés sont ceux calculés et ' +
                'indiqués par l’application Visorando, utilisée par la majorité des animateurs.',
              required: true,
            },
          ],
        },
        {
          label: 'Programme',
          description: 'Les sorties et séjours eux-mêmes se gèrent dans les publications.',
          fields: [
            {
              name: 'programsTitle',
              type: 'text',
              label: 'Titre',
              defaultValue: 'Programme hebdomadaire',
              required: true,
            },
            {
              name: 'programsIntro',
              type: 'textarea',
              label: 'Texte sous le titre',
              defaultValue:
                'Les sorties à la journée, les week-ends et les séjours ouverts aux inscriptions.',
              required: true,
            },
            {
              name: 'programsButton',
              type: 'text',
              label: 'Bouton vers le programme complet',
              defaultValue: 'Voir tout le programme',
              required: true,
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateGeneral],
  },
}
