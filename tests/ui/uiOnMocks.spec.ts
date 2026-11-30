import { expect, test, type Page } from '@playwright/test'
import { FoundPage } from '../../pom/pages/FoundPage'
import { LoginPage } from '../../pom/pages/LoginPage'
import { NotFoundPage } from '../../pom/pages/NotFoundPage'
import { OrderPage } from '../../pom/pages/OrderPage'

const beUrl = 'https://backend.tallinn-learning.ee'
const fakeJWT = 'eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJ0ZXN0IiwiZXhwIjoyMDAwMDAwMDAwfQ.signature'
const order = (status: string, id = 212213123) => ({
  status,
  courierId: null,
  customerName: 'Test Customer',
  customerPhone: '12341234',
  comment: 'Test order',
  id,
})

async function mockLogin(page: Page) {
  await page.route(`${beUrl}/login/student`, (route) =>
    route.fulfill({ status: 200, body: fakeJWT }),
  )
}

async function signIn(page: Page) {
  const login = new LoginPage(page)
  await login.open()
  await login.usernameField.fill('test-student')
  await login.passwordField.fill('test-password')
  await login.signInButton.click()
  await expect(new OrderPage(page).statusButton.atomLoc).toBeVisible()
  return new OrderPage(page)
}

test('mocked sign-in opens the order form', async ({ page }) => {
  await mockLogin(page)
  await signIn(page)
})

test('creates an order using a mocked POST response', async ({ page }) => {
  await mockLogin(page)
  const form = await signIn(page)
  await form.usernameField.fill('Test Customer')
  await form.phoneField.fill('12341234')
  await form.commentField.fill('Test order')
  await page.route(`${beUrl}/orders**`, (route) =>
    route.request().method() === 'POST'
      ? route.fulfill({ status: 200, json: order('OPEN') })
      : route.continue(),
  )
  await form.orderButton.click()
  await expect(form.orderSuccessPopup).toBeVisible()
  await expect(form.orderSuccessPopup).toContainText('212213123')
})

for (const status of ['OPEN', 'DELIVERED']) {
  test(`finds an order with status ${status}`, async ({ page }) => {
    await mockLogin(page)
    const form = await signIn(page)
    await form.statusButton.click()
    await page.route(`${beUrl}/orders/**`, (route) =>
      route.fulfill({ status: 200, json: order(status) }),
    )
    await form.orderIdInput.fill('212213123')
    await form.findOrderButton.click()
    await new FoundPage(page).checkFoundPageVisible()
    await expect(page.locator('.order-details')).toContainText(status)
  })
}

test('shows the not found state when the order does not exist', async ({ page }) => {
  await mockLogin(page)
  const form = await signIn(page)
  await form.statusButton.click()
  await page.route(`${beUrl}/orders/**`, (route) =>
    route.fulfill({ status: 404, json: { message: 'Order not found' } }),
  )
  await form.orderIdInput.fill('999999999')
  await form.findOrderButton.click()
  await new NotFoundPage(page).checkNotFoundPageVisible()
})

test('shows an error state when order search returns 500', async ({ page }) => {
  await mockLogin(page)
  const form = await signIn(page)
  await form.statusButton.click()
  await page.route(`${beUrl}/orders/**`, (route) =>
    route.fulfill({ status: 500, json: { message: 'Internal server error' } }),
  )
  await form.orderIdInput.fill('212213123')
  await form.findOrderButton.click()
  await expect(page.locator('.order-details')).toBeHidden()
  await expect(new NotFoundPage(page).notFoundTitle).toBeHidden()
})
