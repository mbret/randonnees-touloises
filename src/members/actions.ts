'use server'

import configPromise from '@payload-config'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { after } from 'next/server'
import { getPayload } from 'payload'

import { emailPattern, validationMessages } from '@/components/form/messages'
import type { Adherent } from '@/payload-types'

import { memberFiches } from './memberFiches'
import { getMemberEmail, MEMBER_COOKIE, startMemberSession } from './session'
import { redeemSignInLink, sendSignInLink } from './signInLink'

export type PublicationConsent = NonNullable<Adherent['publicationConsent']>

/** What the form shows after a request: the address, and an error when it is not one. */
export type SignInLinkAnswer = { email: string; error?: string }

/**
 * Answers before it looks the address up, so neither the answer nor its timing
 * says who is an adhérent.
 */
export async function requestSignInLink(
  _: SignInLinkAnswer | undefined,
  form: FormData,
): Promise<SignInLinkAnswer> {
  const email = String(form.get('email') ?? '')
    .trim()
    .toLowerCase()

  if (email.length > 320 || !emailPattern.test(email)) {
    return { email, error: validationMessages.email }
  }

  after(async () => {
    const payload = await getPayload({ config: configPromise })

    try {
      await sendSignInLink(payload, email)
    } catch (err) {
      payload.logger.error({ err, msg: '[requestSignInLink] failed to send the link' })
    }
  })

  return { email }
}

/** Called by a button, never by opening the link: a mail scanner opens links too. */
export async function signIn(token: string): Promise<{ error: string }> {
  const payload = await getPayload({ config: configPromise })
  const email = await redeemSignInLink(payload, String(token))

  if (!email) {
    return {
      error:
        'Ce lien n’est plus valable. Ouvrez le dernier e-mail reçu, ou demandez un autre lien.',
    }
  }

  await startMemberSession(email)
  redirect('/account')
}

export async function signOut() {
  ;(await cookies()).delete(MEMBER_COOKIE)
  redirect('/login')
}

/** The only thing a member changes on a fiche. The import owns the rest. */
export async function savePublicationConsent(
  adherentId: number,
  consent: PublicationConsent,
): Promise<{ success: boolean }> {
  const email = await getMemberEmail()
  if (!email) return { success: false }

  const payload = await getPayload({ config: configPromise })
  const { docs, errors } = await payload.update({
    collection: 'adherents',
    data: {
      publicationConsent: {
        email: consent.email === true,
        phone: consent.phone === true,
        photo: consent.photo === true,
      },
    },
    where: { and: [{ id: { equals: Number(adherentId) } }, memberFiches(email)] },
  })

  // Payload returns the errors of an update by `where`, and logs none.
  if (errors.length) payload.logger.error({ errors, msg: '[savePublicationConsent] failed' })

  return { success: docs.length === 1 }
}
