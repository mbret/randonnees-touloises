import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { Fiche } from '@/components/account/Fiche'
import { Button } from '@/components/ui/button'
import { signOut } from '@/members/actions'
import { memberFiches } from '@/members/memberFiches'
import { getMemberEmail } from '@/members/session'
import { SEO_NOINDEX } from '@/seo/constants'
import { servedAt } from '@/seo/servedAt'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import React from 'react'

export default async function AccountPage() {
  const email = await getMemberEmail()

  if (!email) redirect('/login')

  const payload = await getPayload({ config: configPromise })
  const { docs: fiches } = await payload.find({
    collection: 'adherents',
    depth: 0,
    pagination: false,
    where: memberFiches(email),
  })

  return (
    <div className="page-shell">
      <div className="container">
        <div className="mx-auto flex max-w-3xl flex-col gap-10">
          <div className="prose dark:prose-invert">
            <h1>Mon espace adhérent</h1>
            {fiches.length > 0 ? (
              <p>
                Voici ce que le club a noté sur vous. Une erreur ou un changement ?{' '}
                <Link href="/contact">Écrivez au club</Link>, qui corrigera.
              </p>
            ) : (
              <p>
                Cet espace est réservé aux adhérents qui ont une licence, et aucun n’a l’adresse{' '}
                {email}. <Link href="/contact">Écrivez au club</Link>, qui vérifiera votre fiche.
              </p>
            )}
          </div>

          {fiches.map((fiche) => (
            <Fiche adherent={fiche} key={fiche.id} />
          ))}

          <form action={signOut} className="flex flex-col items-start gap-4">
            <p>
              Vous êtes connecté avec l’adresse <strong>{email}</strong>.
            </p>
            <Button type="submit" variant="outline">
              Me déconnecter
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}

export const metadata: Metadata = {
  description: 'Votre espace adhérent des Randonnées Touloises.',
  ...servedAt('/account'),
  robots: SEO_NOINDEX,
  title: 'Mon espace adhérent',
}
