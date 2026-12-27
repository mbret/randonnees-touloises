import React from 'react'

import type { Post } from '@/payload-types'

import { formatAuthors } from '@/utilities/formatAuthors'
import { formatSchedule } from '@/components/programs/formatSchedule'
import { RegistrationPills } from '@/components/programs/RegistrationPills'
import { registrationStatus } from '@/components/programs/registrationStatus'
import { ImageHero } from '@/heros/ImageHero'
import { dayInFrance } from '@/utilities/parisDay'

type HeadingProps = {
  authors?: string
  /** The outing's own day, for the deadline's year. */
  startDate?: string
  status?: ReturnType<typeof registrationStatus>
  title: string
  /** When the entry happens, for the posts that are programme entries. */
  when?: string
}

/** The title and its two subtitles. */
function PostHeading({ authors, startDate, status, title, when }: HeadingProps) {
  return (
    <>
      <h1 className="mb-6 text-3xl md:text-5xl lg:text-6xl">{title}</h1>

      {(when || authors) && (
        <div className="flex flex-col gap-1 text-sm md:flex-row md:gap-8">
          {when && <p>{when}</p>}
          {authors && <p>Par {authors}</p>}
        </div>
      )}

      {/* Its own line rather than a third column beside the date and the
          author: on an entry that is full this is the one thing a reader came
          to find out, and it is lost among them. */}
      {/* No correction for the photograph behind this one. The pills used to
          take the heading's white over an image, because what they had was a
          ring in a theme colour over nothing and that colour vanished against
          a picture. Each state now carries its own opaque ground and holds its
          label at better than 5.7:1 whatever is underneath, so the treatment
          that works on a card works here unchanged. */}
      {status && (
        <div className="mt-3">
          <RegistrationPills startDate={startDate} status={status} />
        </div>
      )}
    </>
  )
}

/**
 * The head of a post.
 *
 * The date shown is the date of the outing, not the day the post was written:
 * these are announcements, and `publishedAt` says nothing a reader wants. It
 * moves to the foot of the article instead.
 */
export const PostHero: React.FC<{
  post: Post
}> = ({ post }) => {
  const { heroImage, populatedAuthors, schedule, title } = post
  const authors =
    populatedAuthors && populatedAuthors.length > 0 ? formatAuthors(populatedAuthors) : ''
  const when = schedule?.startDate
    ? formatSchedule(
        dayInFrance(schedule.startDate),
        schedule.endDate ? dayInFrance(schedule.endDate) : undefined,
      )
    : undefined

  const startDate = schedule?.startDate ? dayInFrance(schedule.startDate) : undefined
  const status = registrationStatus({
    availability: schedule?.availability,
    deadline: schedule?.registrationDeadline
      ? dayInFrance(schedule.registrationDeadline)
      : undefined,
    openToAll: schedule?.openToAll,
  })

  return (
    <ImageHero image={heroImage}>
      <PostHeading
        authors={authors || undefined}
        startDate={startDate}
        status={status}
        title={title}
        when={when}
      />
    </ImageHero>
  )
}
