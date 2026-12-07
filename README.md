# Delivery app Playwright tests

Component-style UI tests for the Delivery app, using Playwright route interception for sign-in and order APIs.

## Requirements

- Node.js 22+
- Install dependencies with `npm ci`
- Install Chromium with `npx playwright install chromium`

## Run

```sh
URL=https://fe-delivery.tallinn-learning.ee/signin TEST_USERNAME=placeholder TEST_PASSWORD=placeholder npx playwright test tests/ui/uiOnMocks.spec.ts --project=chromium
```

`LoginPage` reads these three environment variables at import time. Mocked tests replace the sign-in and order requests, so the placeholder credentials are not sent. Do not commit real credentials, access tokens, or authenticated browser state.

## Mock coverage

`tests/ui/uiOnMocks.spec.ts` verifies mocked sign-in, order creation, OPEN and DELIVERED order search, missing orders (404), and server errors (500).

## Agent prompt and MCP note

Prompt used: “Use the connected Playwright MCP to open https://fe-delivery.tallinn-learning.ee/signin and inspect order search. Check how the app displays a DELIVERED order. Compare tests/ui/uiOnMocks.spec.ts with the interface, fix the test if needed, and run it. Do not create a real order or save authenticated browser state.”

Playwright MCP inspection confirmed that the sign-in page exposes a tracking-code field, but its search button is covered by the sign-in form before authentication. The DELIVERED test therefore exercises the authenticated order-search UI with mocked sign-in and mocked order-search responses. It checks that the found-order details are visible and contain the DELIVERED status. The complete `uiOnMocks.spec.ts` run passed locally (18 tests across Chromium, Firefox, and WebKit). No real order or authenticated browser state was used.

Repository: https://github.com/AnastassiaKostjuk/demo-lesson-playwright-tl-0926
