import { expect, test } from '@playwright/test'

const technicianUser = process.env.EVAL_TECHNICIAN_USERNAME || 'demo_technician'
const technicianPass = process.env.EVAL_TECHNICIAN_PASSWORD || 'local-tech-pass-01'
const auditorUser = process.env.EVAL_AUDITOR_USERNAME || 'demo_auditor'
const auditorPass = process.env.EVAL_AUDITOR_PASSWORD || 'local-auditor-pass-01'

async function login(page: import('@playwright/test').Page, username: string, password: string) {
  await page.goto('/login')
  await page.getByTestId('login-username').fill(username)
  await page.getByTestId('login-password').fill(password)
  await page.getByTestId('login-submit').click()
  await expect(page.getByTestId('warehouse-grid')).toBeVisible({ timeout: 15000 })
}

test.describe('WMS workflows', () => {
  test('technician can load and unload a pallet', async ({ page }) => {
    await login(page, technicianUser, technicianPass)

    await page.getByTestId('open-load').click()
    const palletNumber = `PLT-E2E-${Date.now()}`
    await page.getByTestId('load-pallet-number').fill(palletNumber)
    await page.getByTestId('load-barcode').fill(`BC-${Date.now()}`)
    await page.getByTestId('load-product').fill('E2E Product')
    await page.getByTestId('load-quantity').fill('3')

    // Pick first free destination from the select (MUI select)
    await page.getByLabel('Destination').click()
    const option = page.getByRole('option').first()
    const destination = (await option.innerText()).trim()
    await option.click()

    await page.getByTestId('load-submit').click()
    await expect(page.getByTestId('ops-message')).toContainText(/loaded/i, { timeout: 10000 })

    const cell = page.getByTestId(`cell-${destination}`)
    await expect(cell).toHaveAttribute('data-occupied', 'true')

    await cell.click()
    await expect(page.getByTestId('pallet-drawer')).toContainText(palletNumber)
    await page.getByTestId('unload-button').click()
    await expect(page.getByTestId('ops-message')).toContainText(/unloaded/i, { timeout: 10000 })
    await expect(cell).toHaveAttribute('data-occupied', 'false')
  })

  test('auditor can view dashboard and not load controls', async ({ page }) => {
    await login(page, auditorUser, auditorPass)
    await expect(page.getByTestId('open-load')).toHaveCount(0)
    await page.getByRole('link', { name: 'Auditor dashboard' }).click()
    await expect(page.getByTestId('auditor-dashboard')).toBeVisible()
    await expect(page.getByTestId('stat-occupied')).toBeVisible()
  })

  test('technician cannot open user admin', async ({ page }) => {
    await login(page, technicianUser, technicianPass)
    await expect(page.getByRole('link', { name: 'User admin' })).toHaveCount(0)
    await page.goto('/users')
    await expect(page.getByTestId('warehouse-grid')).toBeVisible()
    await expect(page.getByTestId('user-admin')).toHaveCount(0)
  })
})
