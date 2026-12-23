// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { expect, test, type Page } from "@playwright/test";

const PENDING = [
  { slug: "legal-notice", version: "2.0" },
  { slug: "privacy-policy", version: "2.0" },
];

async function mockBackend(
  page: Page,
  status: { upToDate: boolean; pending: typeof PENDING },
) {
  const now = new Date().toISOString();
  const posts: unknown[] = [];
  await page.route("**/weavebff/**", (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname.endsWith("/auth/get-session")) {
      return route.fulfill({
        json: {
          session: {
            id: "s",
            userId: "u",
            token: "t",
            expiresAt: new Date(Date.now() + 864e5).toISOString(),
            createdAt: now,
            updatedAt: now,
          },
          user: {
            id: "u",
            name: "Tester",
            email: "t@example.com",
            emailVerified: true,
            image: null,
            createdAt: now,
            updatedAt: now,
          },
        },
      });
    }
    if (pathname.endsWith("/legal/acceptance/status")) {
      return route.fulfill({ json: status });
    }
    if (pathname.endsWith("/legal/acceptance")) {
      posts.push(route.request().postDataJSON());
      status = { upToDate: true, pending: [] };
      return route.fulfill({ json: status });
    }
    return route.fulfill({ json: {} });
  });
  return posts;
}

const review = (page: Page) =>
  page.getByRole("heading", {
    name: "We updated our Terms and Privacy Policy",
  });

test("a pending user sees the review, keeps the notices, and accepts", async ({
  page,
}) => {
  const posts = await mockBackend(page, { upToDate: false, pending: PENDING });
  await page.goto("/rooms");
  await expect(review(page)).toBeVisible();
  await expect(review(page)).toBeFocused();

  // the sidebar still takes the person to a notice, which shows its content
  await page
    .getByRole("link", { name: /privacy policy/i })
    .first()
    .click();
  await expect(page).toHaveURL(/\/privacy-policy$/);
  await expect(review(page)).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Our Privacy Policy at a Glance" }),
  ).toBeVisible();

  // back on a page that needs a session, the review is in its place
  await page.goto("/rooms");
  await expect(review(page)).toBeVisible();

  // accepting without the checkbox posts nothing
  const accept = page.getByRole("button", { name: "Accept and continue" });
  await accept.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("checkbox")).toBeFocused();
  await expect(
    page.getByRole("alert").filter({ hasText: "Accept the Terms" }),
  ).toBeVisible();
  expect(posts).toEqual([]);

  await page.getByRole("checkbox").check();
  await accept.click();
  await expect(review(page)).toHaveCount(0);
  expect(posts).toEqual([{ accepted: PENDING }]);
});

test("a refused request opens the review", async ({ page }) => {
  await mockBackend(page, { upToDate: true, pending: [] });
  await page.goto("/rooms");
  await expect(review(page)).toHaveCount(0);

  await page.route("**/weavebff/api/v1/rooms*", (route) =>
    route.fulfill({
      status: 403,
      json: { code: "LEGAL_REACCEPTANCE_REQUIRED", pending: PENDING },
    }),
  );
  await page.evaluate(() => fetch("/weavebff/api/v1/rooms?pageSize=1"));
  await expect(review(page)).toBeVisible();
});

test("the keyboard reaches the links, the checkbox, the buttons and the sidebar", async ({
  page,
}) => {
  await mockBackend(page, { upToDate: false, pending: PENDING });
  await page.goto("/rooms");
  await expect(review(page)).toBeFocused();

  const reachable = new Set<string>();
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    const name = await page.evaluate(
      () =>
        document.activeElement?.getAttribute("aria-label") ??
        document.activeElement?.textContent?.trim().slice(0, 40) ??
        "",
    );
    reachable.add(name);
  }
  expect([...reachable].join("|")).toMatch(/Read the new version/);
  expect([...reachable].join("|")).toMatch(/Accept and continue/);
  expect([...reachable].join("|")).toMatch(/Sign out/i);
});
