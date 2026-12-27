import { Linter } from 'eslint'
import { describe, expect, it } from 'vitest'

import { noPersonalData } from '../../eslint-rules/no-personal-data.mjs'

const lint = (code: string) =>
  new Linter()
    .verify(code, {
      plugins: { local: { rules: { 'no-personal-data': noPersonalData } } },
      rules: { 'local/no-personal-data': 'error' },
    })
    .map(({ message }) => message)

/** Every value here is invented. */
describe('the lint rule against personal data in migrations', () => {
  it.each([
    ['an e-mail address', 'prenom.nom@boite.invalid'],
    ['a telephone number', '06 00 00 00 00'],
    ['a telephone number', '0600000000'],
    ['a telephone number', '+33 6 00 00 00 00'],
    ['a telephone number', '+352 600 000 000'],
    ['a licence number', '0000000A'],
    ['a date of birth', '1900-01-01'],
    ['a date of birth', '1900-01-01T00:00:00.000Z'],
    ['a date of birth', '01/01/1900'],
  ])('reports %s in a comment, a string and a template: %s', (what, value) => {
    const messages = lint(`// ${value}\nsql('${value}')\nsql\`SET "x" = '${value}'\``)

    expect(messages).toHaveLength(3)
    for (const message of messages) {
      expect(message).toContain(`looks like ${what}.`)
      expect(message).not.toContain(value)
    }
  })

  it('reports rows typed in by hand, which may hold names', () => {
    expect(lint('sql`INSERT INTO "adherents" ("last_name") VALUES (\'NOM\')`')).toHaveLength(1)
    expect(lint("sql`insert into adherents (last_name) values ('NOM')`")).toHaveLength(1)
    expect(lint("payload.create({ collection: 'adherents', data: {} })")).toHaveLength(1)
  })

  it('accepts a migration that moves data without spelling it out', () => {
    expect(
      lint(`
        for (const table of Object.values(TABLES)) console.log(table)
        // 20261004_120000: the « 00 00 00 00 00 » placeholder becomes NULL, as of 2026-10-04.
        sql\`
          ALTER TABLE "contact_form" ADD COLUMN "sender" varchar DEFAULT 'contact@randonnees-touloises.net';
          INSERT INTO "events_rels" ("parent_id", "adherents_id") SELECT "id", "adherent_id" FROM "found";
          UPDATE "adherents" SET "updated_at" = '2026-10-04 12:00:00.000+00';\``),
    ).toEqual([])
  })
})
