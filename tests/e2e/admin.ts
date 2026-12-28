/** `scripts/create-local-user.ts` creates this administrator. */
export const ADMIN = {
  email: process.env.SEED_EMAIL || 'admin@example.com',
  password: process.env.SEED_PASSWORD || 'local-admin-password',
}
