<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Migrations never hold personal data

This repository is public, and git keeps every version of a file. Once a value is pushed, a later commit does not take it back.

- Move data with SQL that reads it from the database, such as `INSERT … SELECT` or `UPDATE … FROM`. A migration never spells out a member's name, e-mail, telephone, address, date of birth or licence number, whether in the code, a comment or an example.
- Enter new personal data through the admin or its CSV import, not through a migration.
- Run `pnpm exec eslint src/migrations` before you push. The rule `local/no-personal-data` fails on e-mail addresses, telephone and licence numbers, dates of birth and rows typed in by hand.
- The rule cannot recognise a name or a postal address. Read the whole migration for those, comments included, before you push.
- If a migration cannot work without such a value, ask the repository's owner before you push. After a yes, put `/* eslint-disable local/no-personal-data -- <reason> */` at the top of the file, and open the pull request description with what the migration holds.
