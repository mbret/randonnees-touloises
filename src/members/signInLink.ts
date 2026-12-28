import { createHash, randomBytes } from 'node:crypto'

import { sql } from '@payloadcms/db-postgres'
import { ValidationError, type Payload } from 'payload'

import { getServerSideURL } from '@/utilities/getURL'

import { memberFiches } from './memberFiches'

const MINUTE = 60 * 1000
const DAY = 24 * 60 * MINUTE
const LINK_LIFETIME = 60 * MINUTE
const REQUEST_INTERVAL = 5 * MINUTE
const LINKS_PER_DAY = 10

const hash = (token: string) => createHash('sha256').update(token).digest('hex')

const ago = (milliseconds: number) => new Date(Date.now() - milliseconds).toISOString()

const signInEmail = (url: string) =>
  [
    '<p>Bonjour,</p>',
    '<p>Voici votre lien pour entrer dans l’espace adhérent des Randonnées Touloises. Il fonctionne une seule fois, pendant une heure.</p>',
    `<p><a href="${url}">Entrer dans mon espace adhérent</a></p>`,
    `<p>Si le lien ne s’ouvre pas, copiez cette adresse dans votre navigateur :<br>${url}</p>`,
    '<p>Si vous n’avez rien demandé, ignorez cet e-mail.</p>',
  ].join('\n')

/**
 * Emails a sign-in link to a licensed adhérent, and nothing to any other
 * address. A stranger can ask for one too, hence the two limits per address:
 * one link in `REQUEST_INTERVAL`, which the unique index holds, and
 * `LINKS_PER_DAY`.
 *
 * Every address costs the same queries, and only the request that stores a link
 * looks for a fiche. Otherwise many requests at once would slow the site for the
 * address of an adhérent only, and so tell it apart.
 */
export const sendSignInLink = async (payload: Payload, email: string) => {
  const { totalDocs: today } = await payload.count({
    collection: 'sign-in-links',
    where: { createdAt: { greater_than: ago(DAY) }, email: { equals: email } },
  })
  if (today >= LINKS_PER_DAY) return

  const token = randomBytes(32).toString('hex')
  const interval = Math.floor(Date.now() / REQUEST_INTERVAL)
  const link = await payload
    .create({ collection: 'sign-in-links', data: { email, interval, tokenHash: hash(token) } })
    .catch((error) => {
      if (error instanceof ValidationError) return null
      throw error
    })
  if (!link) return

  const { totalDocs: fiches } = await payload.count({
    collection: 'adherents',
    where: memberFiches(email),
  })
  if (!fiches) return

  const url = `${getServerSideURL()}/login/link?token=${token}`
  // A local run sends no e-mail, and its console shows only the subject.
  if (process.env.NODE_ENV === 'development') payload.logger.info(url)

  try {
    await payload.sendEmail({
      html: signInEmail(url),
      subject: 'Votre lien pour l’espace adhérent',
      to: email,
    })
  } catch (error) {
    // Lets the member ask again at once.
    await payload.delete({ collection: 'sign-in-links', id: link.id })
    throw error
  }
}

/**
 * Uses the link up. Resolves to its address, or to null when it is not valid.
 * One statement, because Payload's `delete` reads the row first, and two
 * requests at the same moment would both get it.
 */
export const redeemSignInLink = async (payload: Payload, token: string) => {
  const { rows } = await payload.db.drizzle.execute<{ email: string }>(sql`
    DELETE FROM "sign_in_links"
    WHERE "token_hash" = ${hash(token)} AND "created_at" > ${ago(LINK_LIFETIME)}
    RETURNING "email"`)

  return rows[0]?.email ?? null
}

/** The links older than the limits look at. The daily cron calls this. */
export const deleteOldSignInLinks = (payload: Payload) =>
  payload.delete({
    collection: 'sign-in-links',
    where: { createdAt: { less_than: ago(DAY) } },
  })
