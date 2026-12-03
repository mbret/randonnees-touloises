import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'

import type { Media } from '@/payload-types'

/* The caption's renderer reaches the code block's copy icon from
 * `@payloadcms/ui`, whose stylesheet Node cannot import; no test here has a caption. */
vi.mock('@/components/RichText', () => ({ default: () => null }))

const { MediaBlock } = await import('@/blocks/MediaBlock/Component')

const upload = (overrides: Partial<Media>): Media => ({
  createdAt: '2026-12-03T11:53:27.202Z',
  id: 2,
  updatedAt: '2026-12-03T11:53:27.202Z',
  ...overrides,
})

const pdf = upload({
  alt: 'Bulletin d’adhésion 2026',
  filename: 'bulletin-adhesion-2026.pdf',
  filesize: 1_310_720,
  mimeType: 'application/pdf',
  url: '/api/media/file/bulletin-adhesion-2026.pdf',
})

const draw = (media: Media) => render(<MediaBlock blockType="mediaBlock" media={media} />)

afterEach(cleanup)

describe('MediaBlock', () => {
  it('draws a PDF as a link that opens the file in a new tab', () => {
    draw(pdf)

    const link = screen.getByRole('link', { name: /Bulletin d’adhésion 2026/ })

    expect(link.getAttribute('href')).toBe(
      '/api/media/file/bulletin-adhesion-2026.pdf?v=2026-12-03T11%3A53%3A27.202Z',
    )
    expect(link.getAttribute('target')).toBe('_blank')
    /* French puts a narrow no-break space between a number and its unit. */
    expect(link.textContent).toContain('PDF · 1,3\u202fMo')
    expect(document.querySelector('img')).toBeNull()
  })

  it('names a document by its filename when it has no alternative text', () => {
    draw({ ...pdf, alt: null })

    expect(screen.getByRole('link', { name: /bulletin-adhesion-2026\.pdf/ })).toBeTruthy()
  })

  it('still draws an image as an image', () => {
    draw(
      upload({
        alt: 'Le col du Galibier',
        filename: 'galibier.jpg',
        height: 800,
        mimeType: 'image/jpeg',
        url: '/api/media/file/galibier.jpg',
        width: 1200,
      }),
    )

    expect(screen.getByRole('img', { name: 'Le col du Galibier' })).toBeTruthy()
    expect(screen.queryByRole('link')).toBeNull()
  })

  it('draws an upload without a MIME type as a picture', () => {
    draw(
      upload({ alt: 'Ancien logo', filename: 'logo', mimeType: null, url: '/api/media/file/logo' }),
    )

    expect(screen.queryByRole('link')).toBeNull()
    expect(document.querySelector('img')).toBeTruthy()
  })

  it('still draws a video as a video', () => {
    draw(
      upload({
        filename: 'traversee.mp4',
        mimeType: 'video/mp4',
        url: '/api/media/file/traversee.mp4',
      }),
    )

    expect(document.querySelector('video')).toBeTruthy()
    expect(screen.queryByRole('link')).toBeNull()
  })
})
