import { FileText } from 'lucide-react'
import React from 'react'

import { cn } from '@/components/ui'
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

/** « PDF · 1,3 Mo », from the file's extension, which is what a visitor knows it by. */
const describe = ({ filename, filesize }: Media) => {
  const extension = filename?.includes('.') ? filename.split('.').pop()?.toUpperCase() : null

  return [extension, filesize ? formatFilesize(filesize) : null].filter(Boolean).join(' · ')
}

/**
 * An upload that is neither an image nor a video, such as a PDF, drawn as a link
 * to the file rather than as a picture it cannot be.
 *
 * Its title is the upload's « Texte alternatif », or its filename when that is
 * empty. It opens in a new tab: a browser shows a PDF there, and the visitor
 * keeps the page they came from.
 */
export const DocumentLink: React.FC<{ className?: string; resource: Media }> = ({
  className,
  resource,
}) => {
  const description = describe(resource)

  return (
    <Item asChild className={cn('not-prose max-w-xl', className)} variant="outline">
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
