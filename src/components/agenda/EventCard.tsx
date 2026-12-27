import Link from 'next/link'
import React from 'react'

import type { AgendaEvent } from './groupEvents'

import { ChevronRightIcon } from 'lucide-react'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { Item, ItemActions, ItemContent, ItemMedia, ItemTitle } from '@/components/ui/item'
import { cn } from '@/components/ui'
import { Animateurs } from './Animateurs'
import { MembersOnlyPill } from './MembersOnlyPill'
import { formatOutingFigures } from './outingFigures'
import { StartLocation } from './StartLocation'
import { StartLocationMap } from './StartLocationMap'

/**
 * A single event: the club's pictogram and the departure and return times down
 * the leading column, then the kind of walk, where it starts, and the rest of
 * the details as the editor laid them out.
 *
 * Most cards have no fill of their own: they are text an editor typed, with
 * nowhere to go. An event with a page of its own is a link, so it takes the
 * surface, the hover and the chevron of the programme cards, which are links
 * too — see `ProgramCard` for why each looks as it does. The fill is what tells
 * the two apart before the cursor does.
 *
 * The link is the title's, stretched over the card, rather than one wrapped
 * around it: the card already holds links, to the map and in the details, and
 * an `<a>` cannot hold another. Those sit above the stretched one.
 *
 * What the event holds as fields comes first, in one order on every card: the
 * meeting point, the animateur, then the distance and the dénivelé. The text
 * the editor typed follows, untouched.
 *
 * The logo goes in the leading column rather than beside the name because that
 * column is already a fixed `w-14`: the tile costs the details not a pixel of
 * width, which is what it would cost in a column of its own. And a day is read
 * down that edge — orange, blue, orange — the way the printed programme is
 * read, which is exactly what a pictogram beside the name cannot do.
 *
 * A walk with no category simply has no tile. Nothing stands in for it: a grey
 * square in that space reads as an image that failed to load, where an absence
 * reads as what it is.
 *
 * Below 480 px the column stops being a column: it takes a line of its own
 * above the details and lies down across it, the tile beside the times, 40 px
 * of height instead of the 88 px it costs stacked. What it was protecting on a
 * phone is nothing — a leading column narrows the details by its own width plus
 * a gap, and the details are the part with no room to spare.
 *
 * That line is claimed outright, with `w-full`, rather than left to `Item`'s
 * `flex-wrap`. Wrapping only fires when the details' *minimum* width no longer
 * fits beside the column, and their minimum is the longest unbreakable run in
 * them — a word, or a `maps.app.goo.gl` link still pasted in the body text.
 * That is far narrower than the width the details want, so a phone sails past
 * 480 px with the column still beside them: the tile lay down as intended and
 * the details never moved, which is the one arrangement nobody designed. Only a
 * viewport narrow enough to break that longest run would have wrapped it.
 *
 * So 480 px decides both halves of the switch, and the details keep the whole
 * width of a phone. `justify-start` comes with the full width: `ItemMedia`
 * centres its contents, which shrink-wrapped was invisible and across a whole
 * line would float the tile into the middle of the card.
 *
 * Down the other edge, from `md` up, is a little map of the start — see
 * `StartLocationMap` for why it is there and why a phone does not get one. It is
 * the only part of the card that is not text, and the only part that is not
 * something an editor typed.
 *
 * The details deliberately opt out of `prose`: it caps its width at 65ch and
 * centres what is left, which indents the text away from the title, and it sizes
 * headings for an article rather than a card. The few marks that survive in this
 * space are styled here instead.
 */
export function EventCard({
  animateurs,
  content,
  credential,
  distance,
  elevationGain,
  endTime,
  href,
  logo,
  membersOnly,
  startLocation,
  startTime,
  summary,
  title,
}: AgendaEvent) {
  const figures = formatOutingFigures({ distance, elevationGain })

  return (
    <Item
      className={cn(href && 'bg-card hover:bg-accent dark:border-input relative duration-0')}
      variant="outline"
    >
      {(logo || startTime) && (
        <ItemMedia className="w-full flex-row items-center justify-start gap-3 min-[480px]:w-14 min-[480px]:flex-col min-[480px]:items-start min-[480px]:gap-2">
          {logo && (
            /* The alt text comes from the media record and is empty there on
             * purpose: the category's name is printed beside the tile, so a
             * screen reader that announced the image would say « Grande »
             * twice. The tile is decoration for a name already given. */
            <Media htmlElement={null} imgClassName="size-10" resource={logo} size="40px" />
          )}
          {startTime && (
            <div className="flex flex-col font-mono text-sm font-medium tabular-nums">
              <time>{startTime}</time>
              {endTime && <time className="text-muted-foreground font-normal">{endTime}</time>}
            </div>
          )}
        </ItemMedia>
      )}
      <ItemContent>
        {/* `flex-wrap` because `ItemTitle` has none of its own and is `w-fit`:
         * a long intitulé plus the label would not wrap, it would overflow the
         * card, and the part pushed out would be the label — the one part a
         * regulation requires. An editor types the intitulé, so its length is
         * not ours to bound. Wrapping costs a second line on the few cards
         * that need it, and makes true what the note below already claimed. */}
        {title && (
          <ItemTitle className="flex-wrap text-base">
            {href ? (
              <Link
                className="after:absolute after:inset-0 after:rounded-md focus-visible:outline-none focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
                href={href}
              >
                {title}
              </Link>
            ) : (
              title
            )}
            {/* The category's figures, set as data next to a name — the same
             * treatment the times get. `ItemTitle` is already a flex row, so
             * the pair wraps as a unit on a narrow card. */}
            {summary && (
              <span className="text-muted-foreground font-mono text-xs font-normal">{summary}</span>
            )}
            {/* The label the walk is obliged to be announced with, beside the
             * name it qualifies. Sized to the title's line rather than to its
             * own small print: at 22 px « label Santé » reads and the
             * FFRandonnée wordmark under it does not, which the requirement
             * allows — the label has to be there, not to be readable. Anything
             * large enough to carry that wordmark would be taller than the
             * line and would push the two apart on every santé card.
             *
             * Unlike the pictogram it must not go unnamed: the tile repeats a
             * name printed beside it, where this says something written nowhere
             * else on the card. Its name is the media record's alt text, which
             * `ImageMedia` reads for us — but a record nobody has captioned
             * becomes `alt=""` there, decorative and silent, and an editor
             * cannot be relied on to have filled a field the card does not
             * show. So the blank case gets a generic name of its own instead:
             * announced as « Label officiel » rather than skipped. Only the
             * blank case, so a captioned record is never read out twice. */}
            {credential && (
              <>
                <Media
                  htmlElement={null}
                  imgClassName="h-[22px] w-auto shrink-0"
                  resource={credential}
                  size="39px"
                />
                {!credential.alt?.trim() && <span className="sr-only">Label officiel</span>}
              </>
            )}
            {membersOnly && <MembersOnlyPill />}
          </ItemTitle>
        )}
        {startLocation && (
          <StartLocation className="mt-0.5 [&_a]:relative" location={startLocation} />
        )}
        {!!animateurs?.length && (
          <Animateurs className="text-muted-foreground text-sm" names={animateurs} />
        )}
        {figures && <p className="text-muted-foreground text-sm font-bold">{figures}</p>}
        {content && (
          <RichText
            className={cn(
              'text-muted-foreground space-y-1 text-sm',
              '[&_a]:relative [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-primary',
              '[&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-5 [&_ol]:pl-5',
              '[&_:is(h1,h2,h3,h4)]:text-foreground [&_:is(h1,h2,h3,h4)]:font-semibold',
            )}
            data={content}
            enableGutter={false}
            enableProse={false}
          />
        )}
      </ItemContent>
      {/* Last in the source and last in the row: the map is the one block on
          the card that a reader can also do without, and on a phone it is not
          drawn at all. Putting it here means the order the card is read in and
          the order it is laid out in are the same one. */}
      {startLocation && <StartLocationMap location={startLocation} />}
      {href && (
        <ItemActions>
          <ChevronRightIcon
            aria-hidden="true"
            className="text-muted-foreground size-3.5 transition-[color,translate] group-hover/item:text-foreground motion-safe:group-hover/item:translate-x-0.5"
            strokeWidth={1.5}
          />
        </ItemActions>
      )}
    </Item>
  )
}
