import { getMediaUrl } from './getMediaUrl'

/**
 * Collections served from the site root, whose documents answer at `/slug`
 * rather than `/collection/slug`.
 */
const servedFromRoot: string[] = ['globalPages', 'pages']

export type LinkLike = {
  reference?: { relationTo: string; value: unknown } | null
  type?: ('reference' | 'custom') | null
  url?: string | null
}

const slugOf = (value: unknown): string | null => {
  if (!value || typeof value !== 'object' || !('slug' in value)) return null

  const { slug } = value as { slug?: unknown }

  return typeof slug === 'string' && slug ? slug : null
}

/** The address of a populated upload's file, or `null` for a bare id. */
export const uploadHref = (value: unknown): string | null => {
  if (!value || typeof value !== 'object' || !('url' in value)) return null

  const { updatedAt, url } = value as { updatedAt?: unknown; url?: unknown }

  if (typeof url !== 'string' || !url) return null

  return getMediaUrl(url, typeof updatedAt === 'string' ? updatedAt : null)
}

/**
 * Where a link points, whether it names an address or references a document.
 *
 * One definition, shared by the component that renders a link and the code that
 * decides two links are the same link. A second definition is how a reference
 * and a plain address pointing at one page stop recognising each other as
 * duplicates — and `reference` is the default type, so that is the common case,
 * not the exotic one.
 *
 * A reference resolves only once its document is populated, which needs the
 * query to have asked for a depth of at least 1. Unresolved, it falls back to
 * the address field, exactly as rendering does.
 */
export const linkHref = ({ reference, type, url }: LinkLike): string | null =>
  (type === 'reference' && reference ? referenceHref(reference) : null) ?? url ?? null

const referenceHref = ({
  relationTo,
  value,
}: NonNullable<LinkLike['reference']>): string | null => {
  if (relationTo === 'media') return uploadHref(value)

  const slug = slugOf(value)

  if (!slug) return null

  const prefix = servedFromRoot.includes(relationTo) ? '' : `/${relationTo}`

  return `${prefix}/${slug}`
}
