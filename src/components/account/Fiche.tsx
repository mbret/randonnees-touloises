import { ADHERENT_STATUSES } from '@/collections/Adherents/status'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import type { Adherent } from '@/payload-types'
import React from 'react'

import { PublicationForm } from './PublicationForm'

/** Stored as midnight or noon UTC, so read in UTC to keep the day. */
const day = (value?: null | string) =>
  value &&
  new Date(value).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
    year: 'numeric',
  })

const joined = (...parts: (null | string | undefined)[]) => parts.filter(Boolean).join(' ')

export const Fiche: React.FC<{ adherent: Adherent }> = ({ adherent }) => {
  const details = [
    ['Adhésion', ADHERENT_STATUSES.find(({ value }) => value === adherent.status)?.label],
    ['Licence', joined(adherent.licence, adherent.licenceClub && `(${adherent.licenceClub})`)],
    ['Certificat médical', day(adherent.medicalCertificateDate)],
    ['Date de naissance', day(adherent.birthDate)],
    ['Téléphone', adherent.phone],
    ['E-mail', adherent.email],
    [
      'Adresse',
      [joined(adherent.streetNumber, adherent.address), joined(adherent.postalCode, adherent.city)]
        .filter(Boolean)
        .join(', '),
    ],
  ]

  return (
    <Card>
      <CardHeader>
        <h2 className="text-2xl font-semibold">{joined(adherent.firstName, adherent.lastName)}</h2>
      </CardHeader>
      <CardContent className="flex flex-col gap-8">
        <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt className="text-muted-foreground text-sm">{label}</dt>
              <dd>{value || 'Non renseigné'}</dd>
            </div>
          ))}
        </dl>

        <section className="flex flex-col gap-4 border-t pt-6">
          <h3 className="text-lg font-semibold">Ce que le site peut publier</h3>
          <p>
            Votre photo paraît avec votre prénom sur le trombinoscope. Si vous êtes animateur ou au
            conseil d’administration, la page «&nbsp;Équipe d’animation&nbsp;» ou «&nbsp;Conseil
            d’administration&nbsp;» montre aussi votre photo et votre téléphone, avec votre nom.
            Aucune page ne montre votre e-mail aujourd’hui.
          </p>
          <PublicationForm adherentId={adherent.id} consent={adherent.publicationConsent} />
        </section>
      </CardContent>
    </Card>
  )
}
