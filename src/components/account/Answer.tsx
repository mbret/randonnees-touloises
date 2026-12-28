import React from 'react'

const focus = (element: HTMLElement | null) => element?.focus()

/** What an action answered. The keyboard and the screen reader go there when it appears. */
export const Answer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="outline-none" ref={focus} tabIndex={-1}>
    {children}
  </div>
)
