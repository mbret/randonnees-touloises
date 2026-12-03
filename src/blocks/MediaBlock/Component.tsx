import type { StaticImageData } from 'next/image'

import { cn } from '@/components/ui'
import React from 'react'
import RichText from '@/components/RichText'

import type { Media as MediaType, MediaBlock as MediaBlockProps } from '@/payload-types'

import { Media } from '../../components/Media'
import { DocumentLink } from './DocumentLink'

/** Whether the upload is a file to open, not a picture or a video to show. */
const isDocumentUpload = (media: Props['media']): media is MediaType =>
  typeof media === 'object' &&
  media !== null &&
  !media.mimeType?.startsWith('image/') &&
  !media.mimeType?.startsWith('video/')

type Props = MediaBlockProps & {
  breakout?: boolean
  captionClassName?: string
  className?: string
  enableGutter?: boolean
  imgClassName?: string
  staticImage?: StaticImageData
  disableInnerContainer?: boolean
}

export const MediaBlock: React.FC<Props> = (props) => {
  const {
    captionClassName,
    className,
    enableGutter = true,
    imgClassName,
    media,
    staticImage,
    disableInnerContainer,
  } = props

  let caption
  if (media && typeof media === 'object') caption = media.caption

  const isDocument = isDocumentUpload(media)

  return (
    <div
      className={cn(
        '',
        {
          container: enableGutter,
        },
        className,
      )}
    >
      {isDocument && <DocumentLink resource={media} />}
      {!isDocument && (media || staticImage) && (
        <Media
          imgClassName={cn('border border-border rounded-[0.8rem]', imgClassName)}
          resource={media}
          src={staticImage}
        />
      )}
      {caption && (
        <div
          className={cn(
            'mt-6',
            {
              container: !disableInnerContainer,
            },
            captionClassName,
          )}
        >
          <RichText data={caption} enableGutter={false} />
        </div>
      )}
    </div>
  )
}
