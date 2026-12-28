import type { Where } from 'payload'

/**
 * Who has a member space: the adhérents with this address and a licence. Read on
 * every request, so the access goes as soon as the address or the licence does.
 */
export const memberFiches = (email: string): Where => ({
  and: [{ email: { equals: email } }, { licence: { exists: true } }],
})
