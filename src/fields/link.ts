import type { Field, GroupField } from 'payload'

import deepMerge from '@/utilities/deepMerge'
import { visibilityField } from './visibility'
import { authConditionField } from './authConditionField'

export type LinkAppearances = 'default' | 'outline'

/** The « Lien » field's words, which the rich text's link drawer uses too. */
export const linkLabels = {
  custom: 'Adresse libre',
  reference: 'Page ou document du site',
  target: 'Page ou document vers lequel pointer',
}

export const appearanceOptions: Record<LinkAppearances, { label: string; value: string }> = {
  default: {
    label: 'Normal',
    value: 'default',
  },
  outline: {
    label: 'Contour',
    value: 'outline',
  },
}

type LinkType = (options?: {
  appearances?: LinkAppearances[] | false
  disableLabel?: boolean
  overrides?: Partial<GroupField>
}) => Field

export const link: LinkType = ({ appearances, disableLabel = false, overrides = {} } = {}) => {
  const linkResult: GroupField = {
    name: 'link',
    type: 'group',
    label: 'Lien',
    admin: {
      hideGutter: true,
    },
    fields: [
      {
        type: 'row',
        fields: [
          {
            name: 'type',
            type: 'radio',
            label: 'Type de lien',
            admin: {
              layout: 'horizontal',
              width: '50%',
            },
            defaultValue: 'reference',
            options: [
              {
                label: linkLabels.reference,
                value: 'reference',
              },
              {
                label: linkLabels.custom,
                value: 'custom',
              },
            ],
          },
          {
            name: 'newTab',
            type: 'checkbox',
            admin: {
              style: {
                alignSelf: 'flex-end',
              },
              width: '50%',
            },
            label: 'Ouvrir dans un nouvel onglet',
          },
        ],
      },
      {
        ...authConditionField,
      },
      {
        ...visibilityField,
      },
      {
        name: 'isExternal',
        type: 'checkbox',
        label: 'Lien externe',
      },
    ],
  }

  const linkTypes: Field[] = [
    {
      name: 'reference',
      type: 'relationship',
      admin: {
        condition: (_, siblingData) => siblingData?.type === 'reference',
      },
      label: linkLabels.target,
      relationTo: ['pages', 'posts', 'globalPages', 'media'],
      required: true,
    },
    {
      name: 'url',
      type: 'text',
      admin: {
        condition: (_, siblingData) => siblingData?.type === 'custom',
      },
      label: linkLabels.custom,
      required: true,
    },
  ]

  if (!disableLabel) {
    linkTypes.map((linkType) => ({
      ...linkType,
      admin: {
        ...linkType.admin,
        width: '50%',
      },
    }))

    linkResult.fields.push({
      type: 'row',
      fields: [
        ...linkTypes,
        {
          name: 'label',
          type: 'text',
          admin: {
            width: '50%',
          },
          label: 'Texte du lien',
          required: true,
        },
      ],
    })
  } else {
    linkResult.fields = [...linkResult.fields, ...linkTypes]
  }

  if (appearances !== false) {
    let appearanceOptionsToUse = [appearanceOptions.default, appearanceOptions.outline]

    if (appearances) {
      appearanceOptionsToUse = appearances.map((appearance) => appearanceOptions[appearance])
    }

    linkResult.fields.push({
      name: 'appearance',
      type: 'select',
      label: 'Apparence',
      admin: {
        description: 'Choisissez la façon dont le lien s’affiche.',
      },
      defaultValue: 'default',
      options: appearanceOptionsToUse,
    })
  }

  return deepMerge(linkResult, overrides)
}
