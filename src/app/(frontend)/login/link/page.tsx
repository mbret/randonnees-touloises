import type { Metadata } from 'next'

import { SignInButton } from '@/components/account/SignInButton'
import { SEO_NOINDEX } from '@/seo/constants'
import { servedAt } from '@/seo/servedAt'
import { redirect } from 'next/navigation'
import React from 'react'

type Args = { searchParams: Promise<{ token?: string | string[] }> }

export default async function SignInLinkPage({ searchParams }: Args) {
  const { token } = await searchParams

  if (typeof token !== 'string') redirect('/login')

  return (
    <div className="page-shell">
      <div className="container">
        <div className="mx-auto flex max-w-xl flex-col gap-8">
          <div className="prose dark:prose-invert">
            <h1>Espace adhérent</h1>
            <p>
              Vous resterez connecté pendant 30 jours sur cet appareil. S’il n’est pas à vous,
              pensez à vous déconnecter.
            </p>
          </div>

          <SignInButton token={token} />
        </div>
      </div>
    </div>
  )
}

export const metadata: Metadata = {
  description: 'Entrez dans votre espace adhérent des Randonnées Touloises.',
  ...servedAt('/login/link'),
  robots: SEO_NOINDEX,
  title: 'Entrer dans l’espace adhérent',
}
