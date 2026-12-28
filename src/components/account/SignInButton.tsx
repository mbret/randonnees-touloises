'use client'

import { Button } from '@/components/ui/button'
import { FieldError } from '@/components/ui/field'
import { signIn } from '@/members/actions'
import Link from 'next/link'
import React, { useActionState } from 'react'

import { Answer } from './Answer'

export const SignInButton: React.FC<{ token: string }> = ({ token }) => {
  const [state, action, pending] = useActionState(signIn.bind(null, token), undefined)

  if (state) {
    return (
      <div className="flex flex-col items-start gap-6">
        <Answer>
          <FieldError>{state.error}</FieldError>
        </Answer>
        <Button asChild size="lg">
          <Link href="/login">Demander un autre lien</Link>
        </Button>
      </div>
    )
  }

  return (
    <form action={action}>
      <Button disabled={pending} size="lg" type="submit">
        {pending ? 'Connexion…' : 'Entrer dans mon espace'}
      </Button>
    </form>
  )
}
