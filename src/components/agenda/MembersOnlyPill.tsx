import React from 'react'

import { LockIcon } from 'lucide-react'
import { cn } from '@/components/ui'
import { PILL } from '@/components/programs/RegistrationPills'

/** The tag on an event closed to people outside the club, drawn as the programme's pills are. */
export function MembersOnlyPill() {
  return (
    <span className={cn(PILL, 'pill-full')}>
      <LockIcon aria-hidden="true" className="size-3 shrink-0" />
      Réservé aux adhérent(e)s
    </span>
  )
}
