import type { CollectionConfig } from 'payload'

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'

import { adminOnly } from '@/access/adminOnly'
import { publicAccess } from '@/access/publicAccess'
import { neverBiggerThanUpload, noteUpload } from '@/hooks/neverBiggerThanUpload'
import { notePortraitDelete, revalidateMedia, revalidateMediaDelete } from '@/hooks/revalidateMedia'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export const Media: CollectionConfig = {
  slug: 'media',
  labels: {
    singular: 'Média',
    plural: 'Médias',
  },
  access: {
    // An account can lack the admin role, so a signed-in user is not enough.
    create: adminOnly,
    delete: adminOnly,
    read: publicAccess,
    update: adminOnly,
  },
  hooks: {
    afterChange: [revalidateMedia],
    afterDelete: [revalidateMediaDelete],
    beforeChange: [neverBiggerThanUpload],
    beforeDelete: [notePortraitDelete],
    beforeOperation: [noteUpload],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Texte alternatif',
      admin: {
        description:
          'Ce que l’image montre, pour les personnes qui ne la voient pas et pour les moteurs de recherche. Pour un document (PDF…), le titre de la carte qui l’ouvre dans un bloc « Média ».',
      },
      //required: true,
    },
    {
      name: 'caption',
      type: 'richText',
      label: 'Légende',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [...rootFeatures, FixedToolbarFeature(), InlineToolbarFeature()]
        },
      }),
    },
    /**
     * The S3 adapter's own field, declared here so the schema does not depend
     * on the environment.
     *
     * The adapter adds `_objectKey` to every collection it stores, but it is
     * only enabled where the R2 variables are set — production, not a
     * workstation. Left to the adapter, the column would exist in production's
     * schema and not in the one `payload migrate:create` diffs on a laptop, so
     * the next migration generated locally would drop it from production. The
     * adapter replaces a field of this name with its own when it is enabled,
     * and without it this is an unused column of nulls.
     *
     * Null on every file uploaded before it existed, which the adapter reads
     * as no extra key segment — those files resolve where they always have.
     */
    {
      name: '_objectKey',
      type: 'text',
      admin: {
        hidden: true,
        readOnly: true,
      },
    },
  ],
  upload: {
    // Upload to the public/media directory in Next.js making them publicly accessible even outside of Payload
    staticDir: path.resolve(dirname, '../../public/media'),
    adminThumbnail: 'thumbnail',
    /**
     * Every upload is served by `/api/media/file/<filename>`, a function that
     * streams the object out of the bucket. Neither Payload nor the S3 adapter
     * sets `Cache-Control` on that response, and a response without one gets
     * `public, max-age=0, must-revalidate` from the host — so nothing was
     * cached anywhere. Each image cost a function invocation and two round
     * trips to R2 on every page view, even for a browser that already held the
     * bytes: the header logo alone spent ~1.5s revalidating into a 304.
     *
     * A day of freshness, then a month in which a cache answers from its copy
     * and refreshes behind the answer. Nothing blocks on revalidation, which is
     * what made the old behaviour expensive, and a replaced file still reaches
     * everyone within a day of being replaced.
     *
     * Not `immutable`, and finite: this hook sees only the response, so it
     * cannot tell a URL carrying the `updatedAt` cache tag `getMediaUrl` stamps
     * on it from a bare `/api/media/file/<filename>` — a URL anyone can
     * request, and that nothing can invalidate once it has been linked from
     * outside this codebase. A year of immutable on the second kind is
     * unfixable without purging a CDN, so this is the header the bare kind
     * needs.
     *
     * The tagged kind is answered by the route that wraps this one —
     * `src/app/(payload)/api/media/file/[filename]` — where the request is
     * visible and a tagged URL can be recognised and kept forever. What is set
     * here is therefore the floor, not the ceiling.
     *
     * `_next/image` reads this too: Next takes the optimised image's
     * `Cache-Control` from the upstream response (or `minimumCacheTTL`,
     * whichever is longer), so an uncacheable original made every optimised
     * variant uncacheable in the browser as well.
     */
    modifyResponseHeaders: ({ headers }) => {
      headers.set(
        'Cache-Control',
        'public, max-age=86400, s-maxage=86400, stale-while-revalidate=2592000',
      )

      return headers
    },
    focalPoint: true,
    /**
     * What a visitor is actually served, and the reason nothing is resized at
     * request time any more.
     *
     * These five widths were already being generated for every upload and
     * nothing read them: the site handed the full-size original to
     * `next/image`, which derived the same ladder again per width, per format
     * and per browser, at a price per derivation that renewed monthly. Sharp
     * does the work here instead — once, at upload, into storage that is
     * charged by the gigabyte rather than by the request.
     *
     * WebP because it is where the saving is: 240 of the club's 249 uploads are
     * JPEG or PNG, and converting them is worth more than any amount of
     * resizing. `ImageMedia` offers this ladder through a `<source>` typed
     * `image/webp`, so a browser too old to decode it falls through to the
     * original in the format it was uploaded in.
     *
     * `withoutEnlargement` is deliberately unset: left alone, Payload omits a
     * size wider than the original rather than upscaling into it, so a 400px
     * logo gets the bottom of the ladder and nothing above it, and the
     * `srcset` offers only rungs that exist.
     */
    imageSizes: [
      {
        name: 'thumbnail',
        width: 300,
        formatOptions: { format: 'webp', options: { quality: 75 } },
      },
      /**
       * A centre crop rather than a scaled copy, so it cannot join the ladder
       * above — a `srcset` may only offer one shape. Nothing reads it today;
       * it is kept because dropping a size drops its columns, which wants a
       * migration of its own rather than a line in this one.
       */
      {
        name: 'square',
        width: 500,
        height: 500,
      },
      {
        name: 'small',
        width: 600,
        formatOptions: { format: 'webp', options: { quality: 75 } },
      },
      {
        name: 'medium',
        width: 900,
        formatOptions: { format: 'webp', options: { quality: 75 } },
      },
      {
        name: 'large',
        width: 1400,
        formatOptions: { format: 'webp', options: { quality: 75 } },
      },
      /**
       * The top of the ladder, and the only rung guaranteed to exist.
       *
       * `withoutEnlargement` changes what Payload does with an upload narrower
       * than the rung: left unset it omits the size, which is right for the
       * middle of the ladder — there is nothing to gain from a 900px copy of a
       * 527px picture. At the top it is wrong, because it leaves the widest
       * WebP on offer far below what the original holds. A browser commits to
       * the `<source>` and cannot reach back to the original on the `<img>`,
       * so 149 of the club's 244 pictures were being served at as little as
       * half their detail — the trombinoscope portraits worst, 581px originals
       * offering 300px.
       *
       * Set, sharp resizes rather than skipping and declines to upscale, so
       * this yields WebP at `min(1920, original width)`: 1920 for a
       * photograph, 527 for that poster, always the best there is.
       */
      {
        name: 'xlarge',
        width: 1920,
        withoutEnlargement: true,
        formatOptions: { format: 'webp', options: { quality: 75 } },
      },
      /**
       * The social card, left in the format it was uploaded in on purpose:
       * this URL is read by scrapers rather than by browsers, and WebP support
       * across them is not something to discover after a post is shared.
       */
      {
        name: 'og',
        width: 1200,
        height: 630,
        crop: 'center',
      },
    ],
  },
}
