import React from 'react'

/** « Animateur : Pascal », the way the club has always announced who leads. */
export function Animateurs({ className, names }: { className?: string; names: string[] }) {
  return (
    <p className={className}>
      {names.length > 1 ? 'Animateurs' : 'Animateur'} : <strong>{names.join(', ')}</strong>
    </p>
  )
}
