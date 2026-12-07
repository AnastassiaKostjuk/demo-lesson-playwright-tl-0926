import { expect, test as base } from '@playwright/test'
import { LoginPage } from '../pom/pages/LoginPage'
import { OrderPage } from '../pom/pages/OrderPage'

export const beURL = 'https://backend.tallinn-learning.ee'
const fakeJWT = 'eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJ0ZXN0IiwiZXhwIjoyMDAwMDAwMDAwfQ.signature'

type Fixtures = {
  signedInOrderPage: OrderPage
}

export const test = base.extend<Fixtures>({
  signedInOrderPage: async ({ page }, use) => {
    await page.route(`${beURL}/login/student`, (route) =>
      route.fulfill({ status: 200, body: fakeJWT }),
    )
    const loginPage = new LoginPage(page)
    await loginPage.open()
    const orderPage = await loginPage.signIn('test-student', 'test-password')
    await expect(orderPage.statusButton.atomLoc).toBeVisible()
    await use(orderPage)
  },
})

export { expect }
