import type { Metadata } from 'next'

import { SignInLinkForm } from '@/components/account/SignInLinkForm'
import { getMemberEmail } from '@/members/session'
import { SEO_NOINDEX } from '@/seo/constants'
import { servedAt } from '@/seo/servedAt'
import { redirect } from 'next/navigation'
import React from 'react'

export default async function Login() {
  if (await getMemberEmail()) redirect('/account')

  return (
    <div className="page-shell">
      <div className="container">
        <div className="mx-auto flex max-w-xl flex-col gap-8">
          <div className="prose dark:prose-invert">
            <h1>Espace adhérent</h1>
            <p>
              Consultez les informations que le club a sur vous, et choisissez ce que le site peut
              publier. Cet espace est réservé aux adhérents qui ont une licence.
            </p>
            <p>
              Il n’y a pas de mot de passe. Saisissez l’adresse e-mail que vous avez donnée au club,
              et nous vous envoyons un lien pour entrer.
            </p>
          </div>

          <SignInLinkForm />
        </div>
      </div>
    </div>
  )
}

export const metadata: Metadata = {
  description: 'Entrez dans votre espace adhérent des Randonnées Touloises.',
  ...servedAt('/login'),
  robots: SEO_NOINDEX,
  title: 'Espace adhérent',
}
