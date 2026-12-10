// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { expect, test } from "@playwright/test";

const TERMS_ERROR = "Accept the Terms and Conditions to continue.";

test.beforeEach(async ({ page }) => {
  await page.route("**/weavebff/**", (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname.endsWith("/auth/get-session")) {
      return route.fulfill({ json: null });
    }
    if (pathname.includes("/auth/sign-in/social")) {
      return route.fulfill({ json: { url: "about:blank", redirect: false } });
    }
    return route.fulfill({ json: {} });
  });
  await page.goto("/");
});

const google = (page: import("@playwright/test").Page) =>
  page.getByRole("button", { name: "Sign in with Google" });

test("the acceptance gate is operable with the keyboard", async ({ page }) => {
  const box = page.getByRole("checkbox");
  await expect(box).not.toBeChecked();
  await expect(box).toHaveAttribute("aria-required", "true");

  await box.focus();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: /Terms and Conditions/ }),
  ).toBeFocused();

  await google(page).focus();
  await expect(google(page)).toBeFocused();
  await expect(google(page)).toHaveAttribute("aria-disabled", "true");

  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("alert").filter({ hasText: TERMS_ERROR }),
  ).toBeVisible();
  await expect(box).toBeFocused();
  await expect(box).toHaveAttribute("aria-invalid", "true");

  await page.keyboard.press("Space");
  await expect(box).toBeChecked();
  await expect(
    page.getByRole("alert").filter({ hasText: TERMS_ERROR }),
  ).toHaveCount(0);
  await expect(google(page)).toHaveAttribute("aria-disabled", "false");
});

test("rejecting optional cookies does not affect the gate", async ({
  page,
  context,
}) => {
  await context.addCookies([
    {
      name: "OptanonConsent",
      value: "groups=C0001%3A1%2CC0002%3A0%2CC0003%3A0%2CC0004%3A0",
      url: "https://127.0.0.1:3000",
    },
  ]);
  await page.reload();

  await page.getByRole("checkbox").check();
  const signIn = page.waitForRequest("**/auth/sign-in/social");
  await google(page).click();
  await signIn;
});

test("the sign-in carries the accepted documents", async ({ page }) => {
  await page.getByRole("checkbox").check();
  const signIn = page.waitForRequest("**/auth/sign-in/social");
  await google(page).click();
  const body = (await signIn).postDataJSON();
  expect(body.additionalData.accepted).toEqual([
    { slug: "legal-notice", version: expect.any(String) },
    { slug: "privacy-policy", version: expect.any(String) },
  ]);
});

test("a sign-in refused for its acceptance says what to do", async ({
  page,
}) => {
  await page.route("**/auth/sign-in/social", (route) =>
    route.fulfill({
      status: 400,
      json: { code: "LEGAL_VERSION_NOT_CURRENT", message: "not current" },
    }),
  );
  await page.getByRole("checkbox").check();
  await google(page).click();
  await expect(page.getByText(/Reload the page and try again/)).toBeVisible({
    timeout: 8000,
  });
});
