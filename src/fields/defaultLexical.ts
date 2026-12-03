import type { FieldAffectingData, RelationshipField, TextFieldSingleValidation } from 'payload'
import {
  BoldFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  lexicalEditor,
  UnderlineFeature,
  UnorderedListFeature,
  type LinkFields,
} from '@payloadcms/richtext-lexical'

/**
 * The words the link drawer uses for its two kinds of link, the same as the
 * « Lien » field's. Payload's own, « Lien interne » and « URL personnalisée »,
 * do not say that a PDF is in the list, so editors went looking for its address.
 */
const withDocumentLabels = (field: FieldAffectingData): FieldAffectingData => {
  if (field.name === 'linkType' && field.type === 'radio') {
    return {
      ...field,
      admin: { ...field.admin, description: undefined },
      options: field.options.map((option) => {
        const value = typeof option === 'string' ? option : option.value

        if (value === 'internal') return { label: 'Page ou document du site', value }
        if (value === 'custom') return { label: 'Adresse libre', value }

        return option
      }),
    }
  }

  if (field.name === 'doc' && field.type === 'relationship') {
    /* Cast because `admin` differs between the kinds of relationship field, and
     * a spread of it is none of them to the compiler. */
    return {
      ...field,
      admin: {
        ...field.admin,
        description: 'Un PDF ou un autre fichier se trouve sous « Médias ». Le + en ajoute un.',
      },
      label: 'Page ou document vers lequel pointer',
    } as RelationshipField
  }

  return field
}

/**
 * Shown under the editors where text gets written, because the link button
 * stays greyed out until some text is selected — on its own it does not look
 * like a way to add a link at all.
 */
export const richTextLinkHint =
  'Pour ajouter un lien vers une page ou un document (PDF…), sélectionnez le texte puis cliquez sur l’icône de lien.'

export const defaultLexical = lexicalEditor({
  features: [
    ParagraphFeature(),
    UnderlineFeature(),
    BoldFeature(),
    ItalicFeature(),
    // A field that cannot parse a list is a field that throws on one. The
    // frontend converters already render list nodes, so content holding them
    // renders on the site while breaking the editor that is meant to fix it —
    // registering the nodes here is what keeps those two in step.
    UnorderedListFeature(),
    OrderedListFeature(),
    LinkFeature({
      // Media is here so an editor links a PDF by picking it rather than by
      // copying its URL out of the admin, where the address of the file and the
      // address of the page that edits it look equally copyable.
      enabledCollections: ['pages', 'posts', 'media'],
      fields: ({ defaultFields }) => {
        const defaultFieldsWithoutUrl = defaultFields
          .filter((field) => {
            if ('name' in field && field.name === 'url') return false
            return true
          })
          .map(withDocumentLabels)

        return [
          ...defaultFieldsWithoutUrl,
          {
            name: 'url',
            type: 'text',
            admin: {
              condition: (_data, siblingData) => siblingData?.linkType !== 'internal',
            },
            label: ({ t }) => t('fields:enterURL'),
            required: true,
            validate: ((value, options) => {
              if ((options?.siblingData as LinkFields)?.linkType === 'internal') {
                return true // no validation needed, as no url should exist for internal links
              }
              return value ? true : 'URL is required'
            }) as TextFieldSingleValidation,
          },
        ]
      },
    }),
  ],
})
