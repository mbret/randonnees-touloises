'use client'

import { CheckboxField } from '@/components/form/fields'
import { Button } from '@/components/ui/button'
import { FieldError, FieldGroup } from '@/components/ui/field'
import { savePublicationConsent, type PublicationConsent } from '@/members/actions'
import React, { useState } from 'react'
import { useForm } from 'react-hook-form'

export const PublicationForm: React.FC<{ adherentId: number; consent?: PublicationConsent }> = ({
  adherentId,
  consent,
}) => {
  const [saved, setSaved] = useState(false)
  const {
    control,
    formState: { errors, isDirty, isSubmitting },
    handleSubmit,
    reset,
    setError,
  } = useForm<PublicationConsent>({
    defaultValues: {
      email: Boolean(consent?.email),
      phone: Boolean(consent?.phone),
      photo: Boolean(consent?.photo),
    },
  })

  const onSubmit = async (publicationConsent: PublicationConsent) => {
    try {
      const { success } = await savePublicationConsent(adherentId, publicationConsent)

      if (!success) throw new Error()

      reset(publicationConsent)
      setSaved(true)
    } catch {
      setError('root', { message: 'Vos choix n’ont pas été enregistrés. Réessayez.' })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <FieldGroup className="gap-4">
        <CheckboxField control={control} label="Ma photo" name="photo" />
        <CheckboxField control={control} label="Mon téléphone" name="phone" />
        <CheckboxField control={control} label="Mon e-mail" name="email" />

        <FieldError errors={[errors.root]} />

        <div className="flex flex-wrap items-center gap-4">
          {/* Never disabled: that would take the keyboard focus away on each save. */}
          <Button type="submit">
            {isSubmitting ? 'Enregistrement…' : 'Enregistrer mes choix'}
          </Button>
          {saved && !isDirty && <p role="status">Vos choix sont enregistrés.</p>}
        </div>
      </FieldGroup>
    </form>
  )
}
