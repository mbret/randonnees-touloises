import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { s3Storage } from '@payloadcms/storage-s3'
import { fr } from '@payloadcms/translations/languages/fr'
import { postgresAdapter } from '@payloadcms/db-postgres'

import sharp from 'sharp' // sharp-import
import path from 'path'
import { buildConfig, PayloadRequest } from 'payload'
import { fileURLToPath } from 'url'

import { Categories } from './collections/Categories'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { Locations } from './collections/Locations'
import { OutingCategories } from './collections/OutingCategories'
import { Users } from './collections/Users'
import { Adherents } from './collections/Adherents'
import { SignInLinks } from './collections/SignInLinks'
import { Footer } from './Footer/config'
import { Header } from './cms/globals/header/config'
import { plugins } from './plugins'
import { defaultLexical } from '@/fields/defaultLexical'
import { linkLabels } from '@/fields/link'
import { getServerSideURL } from './utilities/getURL'
import { isCronRequest } from './utilities/isCronRequest'
import { checkRole } from './access/utilities'
import { mediaStorage } from './utilities/mediaStorage'
import { GlobalPages } from './collections/GlobalPages/config'
import { Events } from './collections/Events'
import { General } from './cms/globals/general/config'
import { GalleriesConfig } from './collections/Galleries/Gallery'
import { ContactSubmissions } from './collections/ContactSubmissions'
import { ContactForm, DEFAULT_SENDER } from './cms/globals/contactForm/config'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

/**
 * `sslmode=require` in the connection URL does not mean today what it will mean
 * tomorrow. `pg` treats `prefer`, `require` and `verify-ca` as aliases for
 * `verify-full`, and warns on every connection — twice a build, once more per
 * serverless cold start — that pg v9 will give them libpq's meaning instead,
 * where `require` encrypts without checking who is on the other end.
 *
 * So say `verify-full` outright. It is the behaviour the connection already
 * has, which is why nothing changes now; the point is that it stays that
 * behaviour through the upgrade rather than quietly loosening on a minor bump
 * of a transitive dependency. A URL naming any other mode, or none at all —
 * every local one — is left exactly as it was given.
 */
const withExplicitSslMode = (url: string) =>
  url.replace(/([?&]sslmode=)(prefer|require|verify-ca)(?=&|$)/i, '$1verify-full')

const connectionString = withExplicitSslMode(process.env.POSTGRES_URL || '')

/**
 * `.env` carries the Vercel/Neon values, and `.env.local` — which points at the
 * local container — is gitignored. A fresh clone or a deleted `.env.local`
 * would therefore make `pnpm dev` read and write production without saying so.
 * Refuse instead, and require an explicit opt-in for the occasions a remote
 * database really is wanted (running a migration against prod by hand).
 */
if (process.env.NODE_ENV !== 'production' && !process.env.ALLOW_REMOTE_DB && connectionString) {
  const host = new URL(connectionString).hostname
  const local = ['localhost', '127.0.0.1', '::1', 'host.docker.internal']

  if (!local.includes(host)) {
    throw new Error(
      `Refusing to connect to the remote database "${host}" outside production.\n` +
        `Point POSTGRES_URL at a local database, or prefix the command with ` +
        `ALLOW_REMOTE_DB=1 if you mean it.`,
    )
  }
}

/**
 * Mail goes out through Amazon SES's SMTP interface. Without the variables —
 * every local run — Payload has no adapter and writes each email to the
 * console instead of sending it.
 *
 * `skipVerify`, because verifying opens an SMTP connection while Payload
 * starts, which every cold function would wait on before serving anything.
 */
const email =
  process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
    ? nodemailerAdapter({
        defaultFromAddress: DEFAULT_SENDER,
        defaultFromName: 'Randonnées Touloises',
        skipVerify: true,
        transportOptions: {
          auth: { pass: process.env.SMTP_PASS, user: process.env.SMTP_USER },
          host: process.env.SMTP_HOST,
          port: 587,
          requireTLS: true,
        },
      })
    : undefined

export default buildConfig({
  admin: {
    components: {
      // The `BeforeLogin` component renders a message that you see while logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeLogin: ['@/components/BeforeLogin'],
      // The `BeforeDashboard` component renders the 'welcome' block that you see after logging into your admin panel.
      // Feel free to delete this at any time. Simply remove the line below.
      beforeDashboard: ['@/components/BeforeDashboard'],
      views: {
        /**
         * Importing the club's CSV export into the roster. Its own screen
         * rather than a dialog on the list: the report is long enough to need
         * reading, and the file it reads carries every adhérent's address.
         */
        adherentsSync: {
          Component: '@/components/admin/AdherentsSyncView#AdherentsSyncView',
          exact: true,
          meta: { title: 'Synchroniser avec l’export CSV' },
          path: '/adherents/sync',
        },
      },
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    user: Users.slug,
    // The admin panel needs no generated image, so `/api/og` draws none.
    meta: { defaultOGImageType: 'off' },
    livePreview: {
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablette',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Ordinateur',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  /**
   * The admin is for the club's committee, who are French. Payload picks the UI
   * language from the user's stored preference, then the `Accept-Language`
   * header, then this fallback — so listing French as the only supported
   * language is what makes the panel French for everyone, whatever their
   * browser asks for. Add `en` back to `supportedLanguages` to get the
   * language picker (and English) back.
   */
  i18n: {
    fallbackLanguage: 'fr',
    supportedLanguages: { fr },
    translations: {
      fr: {
        /* Only the rich text's link drawer uses these keys. Payload's « Lien
         * interne » and « URL personnalisée » do not say that the list holds PDFs. */
        fields: {
          chooseBetweenCustomTextOrDocument:
            'Pour un PDF ou un autre fichier, choisissez « Page ou document du site » : il se trouve sous « Médias », et le + en ajoute un.',
          chooseDocumentToLink: linkLabels.target,
          customURL: linkLabels.custom,
          internalLink: linkLabels.reference,
        },
      },
    },
  },
  // This config helps us configure global or default features that the other editors can inherit
  editor: defaultLexical,
  db: postgresAdapter({
    // The schema is managed by the files in src/migrations, in every
    // environment. Leaving dev push on would let local schema drift silently
    // and make the next `migrate:create` diff meaningless.
    push: false,
    pool: {
      connectionString,
    },
  }),
  collections: [
    Pages,
    Posts,
    Events,
    OutingCategories,
    Locations,
    Media,
    Categories,
    Users,
    Adherents,
    SignInLinks,
    GlobalPages,
    GalleriesConfig,
    ContactSubmissions,
  ],
  cors: [getServerSideURL()].filter(Boolean),
  email,
  globals: [Header, Footer, General, ContactForm],
  // Nothing calls GraphQL: the site and the admin panel use the Local API and REST.
  graphQL: { disable: true },
  plugins: [
    ...plugins,
    // Registered either way so the generated admin import map does not depend on
    // the environment; `enabled: false` leaves the config untouched, which is
    // what makes Payload fall back to disk storage.
    s3Storage({
      ...mediaStorage,
      collections: {
        media: true,
      },
    }),
  ],
  secret: process.env.PAYLOAD_SECRET,
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  jobs: {
    access: {
      run: ({ req }: { req: PayloadRequest }): boolean =>
        checkRole(['admin'], req.user) || isCronRequest(req.headers),
    },
    tasks: [],
  },
})
