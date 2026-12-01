// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { expect, ROOM_NAME, test } from "./room-fixtures";

test("opens a room with its header, tool bar and canvas", async ({ room }) => {
  await expect(room.locator("#weave")).toBeVisible();
  await expect(room.getByText(ROOM_NAME)).toBeVisible();
  await expect(
    room.locator("button:has(svg.lucide-mouse-pointer)").first(),
  ).toBeVisible();
});
