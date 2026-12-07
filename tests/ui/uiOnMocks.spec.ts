import { expect, test, beURL } from '../../fixtures/fixtures'
import { order } from '../../fixtures/order-data'
import { FoundPage } from '../../pom/pages/FoundPage'
import { NotFoundPage } from '../../pom/pages/NotFoundPage'

test.describe('Order UI with mocked API responses', () => {
  test('mocked sign-in opens the order form', async ({ signedInOrderPage }) => {
    await expect(signedInOrderPage.statusButton.atomLoc).toBeVisible()
  })

  test('creates an order using a mocked POST response', async ({ page, signedInOrderPage }) => {
    await signedInOrderPage.usernameField.fill('Test Customer')
    await signedInOrderPage.phoneField.fill('12341234')
    await signedInOrderPage.commentField.fill('Test order')
    await page.route(`${beURL}/orders**`, (route) =>
      route.request().method() === 'POST'
        ? route.fulfill({ status: 200, json: order('OPEN') })
        : route.continue(),
    )
    await signedInOrderPage.orderButton.click()
    await expect(signedInOrderPage.orderSuccessPopup).toBeVisible()
    await expect(signedInOrderPage.orderSuccessPopup).toContainText('212213123')
  })

  for (const status of ['OPEN', 'DELIVERED']) {
    test(`finds an order with status ${status}`, async ({ page, signedInOrderPage }) => {
      await signedInOrderPage.statusButton.click()
      await page.route(`${beURL}/orders/**`, (route) =>
        route.fulfill({ status: 200, json: order(status) }),
      )
      await signedInOrderPage.orderIdInput.fill('212213123')
      await signedInOrderPage.findOrderButton.click()
      await new FoundPage(page).checkFoundPageVisible()
      await expect(page.locator('.order-details')).toContainText(status)
    })
  }

  test('shows the not found state when the order does not exist', async ({
    page,
    signedInOrderPage,
  }) => {
    await signedInOrderPage.statusButton.click()
    await page.route(`${beURL}/orders/**`, (route) =>
      route.fulfill({ status: 404, json: { message: 'Order not found' } }),
    )
    await signedInOrderPage.orderIdInput.fill('999999999')
    await signedInOrderPage.findOrderButton.click()
    await new NotFoundPage(page).checkNotFoundPageVisible()
  })

  test('shows an error state when order search returns 500', async ({
    page,
    signedInOrderPage,
  }) => {
    await signedInOrderPage.statusButton.click()
    await page.route(`${beURL}/orders/**`, (route) =>
      route.fulfill({ status: 500, json: { message: 'Internal server error' } }),
    )
    await signedInOrderPage.orderIdInput.fill('212213123')
    await signedInOrderPage.findOrderButton.click()
    await expect(page.locator('.order-details')).toBeHidden()
    await expect(new NotFoundPage(page).notFoundTitle).toBeHidden()
  })
})
