import { test, expect, type APIRequestContext } from '@playwright/test'
import { SignJWT } from 'jose'

import { ADMIN } from './admin'

const BASE_URL = 'http://localhost:3000'

/** The cookie that a sign-in link gives. The tests cannot read the e-mail that carries the link. */
const memberCookie = async (email: string) => ({
  name: 'member-session',
  url: BASE_URL,
  value: await new SignJWT({ email })
    .setProtectedHeader({ alg: 'HS256' })
    .setAudience('member-space')
    .setExpirationTime('1h')
    .sign(new TextEncoder().encode(process.env.PAYLOAD_SECRET)),
})

test.describe('The member space', () => {
  const run = Date.now()
  const email = `e2e-${run}@example.net`
  let admin: APIRequestContext
  let adherentId: number

  test.beforeAll(async ({ playwright }) => {
    admin = await playwright.request.newContext()
    expect((await admin.post(`${BASE_URL}/api/users/login`, { data: ADMIN })).ok()).toBe(true)

    const created = await admin.post(`${BASE_URL}/api/adherents`, {
      data: {
        email,
        firstName: 'Claire',
        lastName: 'EXEMPLE',
        licence: `${String(run).slice(-7)}E`,
        status: 'active',
      },
    })
    expect(created.ok()).toBe(true)
    adherentId = (await created.json()).doc.id
  })

  test.afterAll(async () => {
    await admin.delete(`${BASE_URL}/api/adherents/${adherentId}`)
    await admin.dispose()
  })

  test('shows a member their fiche, and keeps what they let the site publish', async ({ page }) => {
    await page.context().addCookies([await memberCookie(email)])
    await page.goto(`${BASE_URL}/login`)
    await expect(page).toHaveURL(`${BASE_URL}/account`)
    await expect(page.getByRole('heading', { name: 'Claire EXEMPLE' })).toBeVisible()

    await page.getByLabel('Ma photo').click()
    await page.getByRole('button', { name: 'Enregistrer mes choix' }).click()
    await expect(page.getByText('Vos choix sont enregistrés.')).toBeVisible()
    await page.reload()
    await expect(page.getByLabel('Ma photo')).toBeChecked()

    await page.getByRole('button', { name: 'Me déconnecter' }).click()
    await expect(page).toHaveURL(`${BASE_URL}/login`)
    await page.goto(`${BASE_URL}/account`)
    await expect(page).toHaveURL(`${BASE_URL}/login`)
  })

  test('opens neither the admin panel nor the API', async ({ page }) => {
    await page.context().addCookies([await memberCookie(email)])

    await page.goto(`${BASE_URL}/admin`)
    await expect(page).toHaveURL(/\/admin\/login/)
    expect((await page.request.get(`${BASE_URL}/api/adherents/${adherentId}`)).status()).toBe(403)
  })

  test('gives the same answer for an unknown address', async ({ page }) => {
    const unknown = `unknown-${run}@example.net`
    await page.goto(`${BASE_URL}/login`)
    await page.getByLabel('Adresse e-mail').fill(unknown)
    await page.getByRole('button', { name: 'Recevoir mon lien' }).click()

    await expect(page.getByText(`Si ${unknown} est l’adresse d’un adhérent licencié`)).toBeVisible()
  })

  test('keeps the address out of the URL, also before the page is ready', async ({ browser }) => {
    const page = await browser.newPage({ javaScriptEnabled: false })
    await page.goto(`${BASE_URL}/login`)
    await page.getByLabel('Adresse e-mail').fill('claire')
    await page.getByRole('button', { name: 'Recevoir mon lien' }).click()

    await expect(page.getByText('Merci de saisir une adresse email valide.')).toBeVisible()
    await expect(page).toHaveURL(`${BASE_URL}/login`)
    await page.close()
  })

  test('says when a link is no longer valid', async ({ page }) => {
    await page.goto(`${BASE_URL}/login/link?token=not-a-token`)
    await page.getByRole('button', { name: 'Entrer dans mon espace' }).click()

    await expect(page.getByText('Ce lien n’est plus valable.')).toBeVisible()
  })
})
