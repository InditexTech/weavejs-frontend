// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { Page } from "@playwright/test";
import { expect, ROOM_NAME, test } from "./room-fixtures";

// The buttons only have a tooltip, so they are found by their icon.
const byIcon = (page: Page, icon: string) =>
  page.locator(`button:has(svg.lucide-${icon})`).first();
const selectTool = (page: Page) => byIcon(page, "mouse-pointer");

test("opens a room with its header, tool bar and canvas", async ({ room }) => {
  await expect(room.locator("#weave")).toBeVisible();
  await expect(room.getByText(ROOM_NAME, { exact: true })).toBeVisible();
  await expect(selectTool(room)).toBeVisible();
});

test("a rectangle has no start and end of a line to style", async ({
  room,
}) => {
  // the blue square of the seeded page, at the fit of the 1600x900 viewport
  await room.mouse.click(985, 625);
  await byIcon(room, "panel-left-close").click();

  await expect(room.getByText("Fill color (#RGBA)")).toBeVisible();
  await expect(room.getByText("Start point style")).toHaveCount(0);
  await expect(room.getByText("End point style")).toHaveCount(0);
});

test("P picks the polygon tool", async ({ room }) => {
  const errors: string[] = [];
  room.on("pageerror", (error) => errors.push(error.message));

  await room.mouse.click(300, 700);
  await room.keyboard.press("p");

  // the group of the shapes now shows the polygon
  await expect(byIcon(room, "pentagon")).toBeVisible();
  expect(errors).toEqual([]);
});

test("the tool bar sits against the left sidebar in the fixed layout", async ({
  room,
}) => {
  await byIcon(room, "minimize-2").click();
  const box = await selectTool(room).boundingBox();

  // the sidebar is 360px wide, and the bar 8px from it
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThan(360);
  expect(box!.x).toBeLessThan(420);
});

const footer = (page: Page) => page.locator("section.absolute.bottom-0");

test("the footer groups its controls into menus", async ({ room }) => {
  // the view, the export, the presentation, three of the zoom, two of the pages and the layout
  await expect(footer(room).locator("button")).toHaveCount(9);
  // while the connection is fine, nothing says so
  await expect(room.getByText("connected", { exact: true })).toHaveCount(0);
});

for (const width of [1024, 1280, 1600]) {
  test.describe(`at ${width}px`, () => {
    test.use({ viewport: { width, height: 700 } });

    test("the footer fits", async ({ room }) => {
      const { scroll, client } = await footer(room).evaluate((el) => ({
        scroll: el.scrollWidth,
        client: el.clientWidth,
      }));
      expect(scroll).toBeLessThanOrEqual(client);
    });
  });
}

test("the view menu changes the canvas and stays open", async ({ room }) => {
  await room.getByRole("button", { name: "View" }).click();
  const grid = room.getByRole("menuitemcheckbox", { name: "Show grid" });
  await expect(grid).not.toBeChecked();

  await grid.click();
  await expect(grid).toBeChecked();
  await expect(
    room.getByRole("menuitemcheckbox", { name: "Comments" }),
  ).toBeChecked();
});

test("the zoom menu has the fits", async ({ room }) => {
  await room.getByRole("button", { name: "Zoom", exact: true }).click();
  for (const fit of ["Fit to screen", "Fit to selection", "Fit to page"]) {
    await expect(room.getByRole("menuitem", { name: fit })).toBeVisible();
  }
});

test("the diagnostics are off until they are asked for", async ({ room }) => {
  const memory = room.getByText(/\d+ \/ \d+ MB/);
  await expect(memory).toHaveCount(0);

  await byIcon(room, "chevron-down").click();
  await room.getByRole("menuitem", { name: "Extra" }).click();
  await room.getByRole("menuitem", { name: "Diagnostics" }).click();

  await expect(memory).toBeVisible();
});

test("the account is an avatar, and the menu says who it is", async ({
  room,
}) => {
  const account = room.getByRole("button", { name: "Account" });
  await expect(account).toBeVisible();

  const box = await account.boundingBox();
  expect(box!.width).toBeLessThanOrEqual(40);

  // who they are is in the menu, not taking room in the header
  await expect(room.getByText("Ana Torres")).toHaveCount(0);
  await expect(room.getByText("ana.torres@example.com")).toHaveCount(0);

  await account.click();
  await expect(room.getByText("Ana Torres")).toBeVisible();
  await expect(room.getByText("ana.torres@example.com")).toBeVisible();
  await expect(room.getByText("owner", { exact: true })).toBeVisible();
  await expect(room.getByText("Connected to the room")).toBeVisible();
  await expect(room.getByRole("menuitem", { name: "Sign out" })).toBeVisible();
});

test("signing out from the account menu asks first", async ({ room }) => {
  await room.getByRole("button", { name: "Account" }).click();
  await room.getByRole("menuitem", { name: "Sign out" }).click();

  await expect(room.getByText("Do you really want to sign out?")).toBeVisible();
});

const penBar = (page: Page) => page.getByRole("toolbar", { name: "Pen bar" });

// the stage takes the key once the canvas has been clicked
const pickBrush = async (page: Page) => {
  await page.mouse.click(1000, 300);
  await page.keyboard.press("b");
  await expect(penBar(page)).toBeVisible();
};

test.describe("with the AI prompt at the bottom", () => {
  test.use({ initialSession: { weave_ai_chat_enabled: "true" } });

  test("the pen bar stands above it", async ({ room }) => {
    // it starts hidden, until it is asked for
    const prompt = room.getByPlaceholder("What do you want to create...");
    await expect(prompt).toBeHidden();
    await room.getByRole("button", { name: "Show AI Prompt" }).click();
    await expect(prompt).toBeVisible();

    await pickBrush(room);
    const bar = (await penBar(room).boundingBox())!;
    const field = (await prompt.boundingBox())!;

    // a gap of 8px to the prompt, not on top of it
    const gap = field.y - (bar.y + bar.height);
    expect(gap).toBeGreaterThanOrEqual(8);
    expect(gap).toBeLessThan(12);

    // and back down when the prompt is hidden
    await room.getByRole("button", { name: "Hide AI Prompt" }).click();
    await expect(prompt).toBeHidden();
    const { height } = room.viewportSize()!;
    await expect
      .poll(async () => {
        const lowered = (await penBar(room).boundingBox())!;
        // 8px above the footer, as it is without a prompt
        return Math.round(height - 40 - 8 - (lowered.y + lowered.height));
      })
      .toBe(0);
  });
});

test("the pen bar keeps between the two floating panels", async ({ room }) => {
  await room.getByRole("button", { name: "Toggle right sidebar" }).click();
  await byIcon(room, "list-tree").click();
  await pickBrush(room);

  const bar = (await penBar(room).boundingBox())!;
  const width = room.viewportSize()!.width;
  // the left panel ends at 422, the right one starts 428 from the edge
  expect(bar.x).toBeGreaterThanOrEqual(430);
  expect(bar.x + bar.width).toBeLessThanOrEqual(width - 428);
});
