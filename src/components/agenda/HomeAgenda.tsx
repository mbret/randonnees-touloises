import React from 'react'

import { getCachedGlobal } from '@/utilities/getGlobals'

import { AgendaMonth } from './AgendaMonth'
import { AgendaMonthTabs } from './AgendaMonthTabs'
import { getAgendaEvents } from './getAgendaEvents'
import { groupEventsByMonth } from './groupEvents'

/**
 * The upcoming programme, one month on show at a time.
 *
 * The club publishes some six weeks ahead, so there are rarely more than two
 * months here — but laid end to end they were a long, samey scroll, and the
 * home page has sections below this one. The tabs bound the section's height;
 * the months they choose between are all server-rendered into the HTML, the
 * inactive ones merely `hidden`, so nothing is lost to crawlers or to the
 * browser's own page search. The tab row is the section's only client state.
 *
 * This is the only place the agenda appears — there is no separate programme
 * page, same as the site it replaces — so `/activities` links here by anchor.
 */
export async function HomeAgenda() {
  const [{ agendaTitle, agendaIntro }, events] = await Promise.all([
    getCachedGlobal('general', 1)(),
    getAgendaEvents(),
  ])
  const months = groupEventsByMonth(events)

  return (
    /* From `sm` the terrain above rises 48px over this section's edge, and the
     * header covers 80: a link here lands with the summits clear of it. */
    <section className="container scroll-mt-24 py-16 sm:scroll-mt-32 md:py-24" id="agenda">
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{agendaTitle}</h2>
        <p className="text-muted-foreground mt-4 text-sm leading-relaxed">{agendaIntro}</p>
      </div>

      {months.length === 0 ? (
        <p className="text-muted-foreground mt-12 text-center">
          Aucun événement n’est programmé pour le moment.
        </p>
      ) : (
        <div className="mt-10">
          <AgendaMonthTabs
            months={months.map((month) => ({
              month: month.month,
              label: month.label,
              count: month.days.reduce((total, day) => total + day.events.length, 0),
            }))}
          >
            {months.map((month) => (
              <AgendaMonth key={month.month} {...month} />
            ))}
          </AgendaMonthTabs>
        </div>
      )}
    </section>
  )
}
