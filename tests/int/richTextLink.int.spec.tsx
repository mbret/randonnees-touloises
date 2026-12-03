import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import type { DefaultTypedEditorState } from '@payloadcms/richtext-lexical'

/* The code block's copy icon comes from `@payloadcms/ui`, whose stylesheet
 * Node cannot import; no test here has a code block. */
vi.mock('@/blocks/Code/Component', () => ({ CodeBlock: () => null }))

const { default: RichText } = await import('@/components/RichText')

/** A paragraph holding one link to `doc`, as Lexical stores it. */
const linkTo = (doc: { relationTo: string; value: unknown }) =>
  ({
    root: {
      children: [
        {
          children: [
            {
              children: [{ text: 'le règlement', type: 'text', version: 1 }],
              fields: { doc, linkType: 'internal', newTab: false },
              type: 'link',
              version: 3,
            },
          ],
          type: 'paragraph',
          version: 1,
        },
      ],
      type: 'root',
      version: 1,
    },
  }) as unknown as DefaultTypedEditorState

afterEach(cleanup)

describe('a rich text link', () => {
  it('points at the file of the upload it links to', () => {
    render(
      <RichText
        data={linkTo({
          relationTo: 'media',
          value: {
            id: 42,
            updatedAt: '2026-12-03T11:53:27.202Z',
            url: '/api/media/file/reglement-interieur.pdf',
          },
        })}
      />,
    )

    expect(screen.getByRole('link', { name: 'le règlement' }).getAttribute('href')).toBe(
      '/api/media/file/reglement-interieur.pdf?v=2026-12-03T11%3A53%3A27.202Z',
    )
  })

  it('renders a link to an unpopulated document instead of failing the page', () => {
    render(<RichText data={linkTo({ relationTo: 'pages', value: 7 })} />)

    expect(screen.getByRole('link', { name: 'le règlement' }).getAttribute('href')).toBe('#')
  })
})
