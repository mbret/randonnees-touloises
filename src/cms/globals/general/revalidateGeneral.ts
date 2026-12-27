import type { GlobalAfterChangeHook } from 'payload'

import { revalidateTag } from 'next/cache'

/**
 * The home page's texts and photograph, and the figures on `/about`, come from
 * this global through `getCachedGlobal`. Without this hook an edit would
 * not reach either page.
 *
 * Expiring the tag reaches the rendered pages as well as the cached read: the
 * routes that called the cached function inherit its tag, so both pages
 * are rendered again with what was just saved.
 */
export const revalidateGeneral: GlobalAfterChangeHook = ({ doc, req: { payload, context } }) => {
  if (!context.disableRevalidate) {
    payload.logger.info(`Revalidating home page content`)

    revalidateTag('global_general', { expire: 0 })
  }

  return doc
}
