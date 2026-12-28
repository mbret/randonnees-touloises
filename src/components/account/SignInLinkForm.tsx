'use client'

import { RequiredMark } from '@/components/form/fields'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { requestSignInLink } from '@/members/actions'
import Link from 'next/link'
import React, { useActionState } from 'react'

import { Answer } from './Answer'

export const SignInLinkForm: React.FC = () => {
  const [answer, action, pending] = useActionState(requestSignInLink, undefined)
  const sent = answer && !answer.error

  return (
    <form action={action} noValidate>
      <FieldGroup>
        {sent && (
          <Answer>
            <div className="prose dark:prose-invert">
              <p>
                Si <strong>{answer.email}</strong> est l’adresse d’un adhérent licencié, un e-mail
                avec votre lien arrive dans quelques minutes. Le lien fonctionne pendant une heure.
              </p>
              <p>
                Rien reçu après cinq minutes ? Regardez dans les courriers indésirables, puis
                demandez un autre lien. Le club a peut-être une autre adresse pour vous, ou pas
                encore votre licence : <Link href="/contact">contactez-nous</Link>.
              </p>
            </div>
          </Answer>
        )}

        <Field data-invalid={Boolean(answer?.error)}>
          <FieldLabel className="gap-1" htmlFor="email">
            Adresse e-mail
            <RequiredMark />
          </FieldLabel>
          <Input
            aria-invalid={Boolean(answer?.error)}
            autoComplete="email"
            defaultValue={answer?.email}
            id="email"
            name="email"
            type="email"
          />
          <FieldError>{answer?.error}</FieldError>
        </Field>

        <Button
          className="self-start"
          size="lg"
          type="submit"
          variant={sent ? 'outline' : 'default'}
        >
          {pending ? 'Envoi en cours…' : sent ? 'Recevoir un autre lien' : 'Recevoir mon lien'}
        </Button>
      </FieldGroup>
    </form>
  )
}
