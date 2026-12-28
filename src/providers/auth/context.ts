import type { User } from '@/payload-types'

import { createContext } from 'react'

export type AuthContext = {
  setUser: (user: User | null) => void
  user?: User | null
}

export const Context = createContext({} as AuthContext)
