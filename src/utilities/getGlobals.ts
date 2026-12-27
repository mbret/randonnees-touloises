import type { Config } from 'src/payload-types'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { unstable_cache } from 'next/cache'

type Global = keyof Config['globals']

async function getGlobal<Slug extends Global>(slug: Slug, depth = 0) {
  const payload = await getPayload({ config: configPromise })

  const global = await payload.findGlobal({
    slug,
    depth,
  })

  return global
}

/**
 * Returns a unstable_cache function mapped with the cache tag for the slug.
 * The depth is part of the key: the same global read at two depths is two
 * different documents.
 */
export const getCachedGlobal = <Slug extends Global>(slug: Slug, depth = 0) =>
  unstable_cache(async () => getGlobal<Slug>(slug, depth), [slug, String(depth)], {
    tags: [`global_${slug}`],
  })
