'use client'

import type { User } from '@/payload-types'

import React, { useState } from 'react'
import { Context } from './context'
import { FetchMe } from './FetchMe'

/** The account signed in to the admin panel, for the parts of the site that change for it. */
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>()

  return (
    <Context.Provider value={{ setUser, user }}>
      <FetchMe />
      {children}
    </Context.Provider>
  )
}
