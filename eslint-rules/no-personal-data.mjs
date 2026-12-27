/** The club's own address, which the site publishes. */
const PUBLIC_EMAIL = 'contact@randonnees-touloises.net'

const PATTERNS = [
  { what: 'an e-mail address', pattern: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g },
  {
    what: 'a telephone number',
    pattern: /(?<![\w.])(?:(?:\+|00)[1-9](?:[\s.()-]*\d){8,}|0[1-9](?:[\s.-]*\d{2}){4})(?!\d)/g,
  },
  // Six digits too: a sheet that drops the leading zero gives one short.
  { what: 'a licence number', pattern: /\b\d{6,7}[A-Z]\b/gi },
  {
    what: 'a date of birth',
    pattern: /\b(?:(?:19\d|20[01])\d-\d\d-\d\d|\d\d?[/.-]\d\d?[/.-](?:19\d|20[01])\d)(?!\d)/g,
  },
  // Nothing can recognise a name, so the usual way to type one in is reported instead.
  { what: 'rows typed in by hand', pattern: /(?<!\.)\bVALUES\s*\(|\bpayload\.create\(/gi },
]

/**
 * Reports what looks like personal data anywhere in a file, comments included.
 * The message never repeats the value, because the CI logs are public.
 *
 * @type {import('eslint').Rule.RuleModule}
 */
export const noPersonalData = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      found:
        'This looks like {{what}}. The repository is public, so personal data must not be pushed. See « Migrations never hold personal data » in AGENTS.md.',
    },
  },
  create: ({ report, sourceCode }) => ({
    Program() {
      for (const { what, pattern } of PATTERNS) {
        for (const { 0: match, index } of sourceCode.text.matchAll(pattern)) {
          if (match === PUBLIC_EMAIL) continue

          report({
            loc: {
              start: sourceCode.getLocFromIndex(index),
              end: sourceCode.getLocFromIndex(index + match.length),
            },
            messageId: 'found',
            data: { what },
          })
        }
      }
    },
  }),
}
