import { FileText } from 'lucide-react'
import React from 'react'

import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '@/components/ui/item'
import type { Media } from '@/payload-types'
import { getMediaUrl } from '@/utilities/getMediaUrl'

const UNITS = [
  { size: 1024 * 1024, unit: 'megabyte' },
  { size: 1024, unit: 'kilobyte' },
  { size: 1, unit: 'byte' },
] as const

/** « 386 o », « 12,4 ko », « 1,3 Mo ». */
const formatFilesize = (bytes: number) => {
  const { size, unit } = UNITS.find(({ size }) => bytes >= size) ?? UNITS[UNITS.length - 1]

  return new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 1,
    style: 'unit',
    unit,
    unitDisplay: 'short',
  }).format(bytes / size)
}

/** « PDF · 1,3 Mo ». */
const describe = ({ filename, filesize }: Media) => {
  const extension = filename?.includes('.') ? filename.split('.').pop()?.toUpperCase() : null

  return [extension, filesize ? formatFilesize(filesize) : null].filter(Boolean).join(' · ')
}

/** Opens in a new tab, where a browser shows a PDF, so the visitor keeps the page they came from. */
export const DocumentLink: React.FC<{ resource: Media }> = ({ resource }) => {
  const description = describe(resource)

  return (
    <Item asChild className="not-prose max-w-xl" variant="outline">
      <a
        href={getMediaUrl(resource.url, resource.updatedAt)}
        rel="noopener noreferrer"
        target="_blank"
      >
        <ItemMedia variant="icon">
          <FileText aria-hidden />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{resource.alt || resource.filename}</ItemTitle>
          {description && <ItemDescription>{description}</ItemDescription>}
        </ItemContent>
      </a>
    </Item>
  )
}
