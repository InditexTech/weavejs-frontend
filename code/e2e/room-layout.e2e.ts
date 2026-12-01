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
