// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { Page } from "@playwright/test";
import * as Y from "yjs";
import { expect, image, ROOM_ID, test } from "./room-fixtures";

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);
const IMAGES = `/weavebff/api/v2/weavejs/rooms/${ROOM_ID}/images`;
const ORIGINAL = `${IMAGES}/photo`;

test.use({
  scene: {
    nodes: [image("photo", 300, 250, 900, 500, { imageURL: ORIGINAL })],
  },
});

/** Serves the pictures, and keeps what is uploaded and exported. */
const mockImages = async (page: Page) => {
  const uploads: string[] = [];
  const exports: string[] = [];

  await page.route("**/weavejs/rooms/*/images**", (route) => {
    const request = route.request();
    if (request.method() === "POST") {
      uploads.push(request.postData() ?? "");
      return route.fulfill({
        status: 201,
        json: {
          image: { roomId: ROOM_ID, imageId: `version-${uploads.length}` },
        },
      });
    }
    if (/\/images\/[^/?]+$/.test(new URL(request.url()).pathname)) {
      return route.fulfill({ body: PNG, contentType: "image/png" });
    }
    return route.fulfill({ json: { items: [], total: 0 } });
  });
  await page.route("**/export**", (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    exports.push(route.request().postData() ?? "");
    return route.fulfill({ status: 201, json: { jobId: "job-1" } });
  });

  return { uploads, exports };
};

const imageURLOf = (request: string) => {
  const doc = new Y.Doc();
  Y.applyUpdate(doc, Buffer.from(JSON.parse(request).roomData, "base64"));
  const layers = (doc.getMap("weave").get("props") as Y.Map<unknown>).get(
    "children",
  ) as Y.Array<Y.Map<unknown>>;
  const main = layers
    .toArray()
    .find((layer) => layer.get("key") === "mainLayer");
  const nodes = (main!.get("props") as Y.Map<unknown>).get(
    "children",
  ) as Y.Array<Y.Map<unknown>>;
  return (nodes.get(0).get("props") as Y.Map<unknown>).get("imageURL");
};

// the room's own mocks answer the images, so these come after and it loads again
const openWithImages = async (page: Page) => {
  const requests = await mockImages(page);
  await page.reload();
  const loader = page.locator("#room-loader-animation");
  await loader.waitFor({ state: "attached", timeout: 30_000 });
  await loader.waitFor({ state: "detached", timeout: 45_000 });
  return requests;
};

// the picture is at the middle right of the canvas once the page is fitted
const selectPhoto = async (page: Page) => {
  await page.mouse.click(1000, 545);
  await expect(button(page, "Warm")).toBeVisible();
};

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const brighten = async (page: Page) => {
  const slider = page.getByRole("slider", { name: "Brightness slider" });
  await slider.focus();
  for (let i = 0; i < 20; i++) await page.keyboard.press("ArrowRight");
};

test("adjusts, undoes, resets and exports a picture", async ({ room }) => {
  const { uploads, exports } = await openWithImages(room);
  await selectPhoto(room);

  await expect(button(room, "Apply")).toBeHidden();
  await brighten(room);
  await button(room, "Apply").click();

  await expect(button(room, "Back to original")).toBeVisible();
  expect(uploads).toHaveLength(1);
  expect(uploads[0]).toContain('name="parentImageId"');
  await expect(button(room, "Back to original")).toBeEnabled();

  await room.getByRole("button", { name: /^Export .*PNG$/ }).click();
  await expect.poll(() => exports.length).toBe(1);
  expect(imageURLOf(exports[0])).toBe(`${IMAGES}/version-1`);

  await room.keyboard.press("ControlOrMeta+z");
  await expect(button(room, "Back to original")).toBeHidden();

  await brighten(room);
  await button(room, "Apply").click();
  await expect(button(room, "Back to original")).toBeEnabled();
  await button(room, "Back to original").click();
  await expect(button(room, "Back to original")).toBeHidden();
  await expect(room.locator("[data-sonner-toast]")).toHaveCount(0);
});

for (const layout of ["toolbar", "context menu"]) {
  test(`opens Adjust from the ${layout}`, async ({ room }) => {
    await openWithImages(room);
    await selectPhoto(room);

    if (layout === "toolbar") {
      await room.locator("button:has(svg.lucide-sliders-horizontal)").click();
    } else {
      await room.mouse.click(1000, 545, { button: "right" });
      await room.getByText("Adjust…").click();
    }

    await brighten(room);
    await button(room, "Cancel").click();
    await expect(button(room, "Apply")).toBeHidden();
  });
}

test("shows a hidden sidebar when Adjust is asked for", async ({ room }) => {
  await openWithImages(room);
  await selectPhoto(room);
  await room.keyboard.press("ControlOrMeta+Backslash");
  const properties = room.getByRole("complementary", { name: "Properties" });
  await expect(properties).toBeHidden();

  // with the sidebars gone the picture sits a little to the left
  await room.mouse.click(941, 545, { button: "right" });
  await room.getByText("Adjust…").click();

  await expect(properties).toBeVisible();
  await expect(button(room, "Warm")).toBeVisible();
});

for (const target of ["This image", "A copy"]) {
  test(`covers ${target.toLowerCase()} while it is saved`, async ({ room }) => {
    await openWithImages(room);
    let release = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    await room.route("**/weavejs/rooms/*/images", async (route) => {
      if (route.request().method() === "POST") await held;
      await route.fallback();
    });
    await selectPhoto(room);
    await button(room, target).click();
    await brighten(room);
    await room.getByRole("button", { name: /^Apply/ }).click();

    await expect(room.getByText("Saving…")).toBeVisible();
    release();
    await expect(room.getByText("Saving…")).toHaveCount(0);
    // and an image is still selected, ready to go on
    await expect(button(room, "Remove background")).toBeVisible();
  });
}

test("adjusts in the floating panel", async ({ room }) => {
  await openWithImages(room);
  await selectPhoto(room);
  await room.keyboard.press("ControlOrMeta+Shift+Backslash");

  await brighten(room);

  await expect(button(room, "Apply")).toBeEnabled();
});

test("takes a typed value", async ({ room }) => {
  await openWithImages(room);
  await selectPhoto(room);

  const field = room.getByRole("textbox", { name: "Brightness" });
  await field.click();
  await field.fill("250");
  await field.press("Enter");

  await expect(field).toHaveValue("100");
  await expect(button(room, "Apply")).toBeEnabled();
});

test("flips and adjusts a copy, leaving the original", async ({ room }) => {
  const { uploads } = await openWithImages(room);
  await selectPhoto(room);
  const layers = room.getByRole("complementary", { name: "Layers" });
  const images = layers.locator("svg.lucide-image");
  await expect(images).toHaveCount(1);

  // Alt does it on a copy, once
  await room.keyboard.press("Alt+Shift+H");
  await expect(images).toHaveCount(2);

  await button(room, "A copy").click();
  await brighten(room);
  await button(room, "Apply to copy").click();

  await expect(images).toHaveCount(3);
  expect(uploads).toHaveLength(1);
  // the copy is an image of its own
  expect(uploads[0]).not.toContain('name="parentImageId"');
  await expect(button(room, "Back to original")).toBeHidden();
  await expect(button(room, "Apply")).toBeHidden();
  await expect(button(room, "A copy")).toHaveAttribute("aria-pressed", "true");

  // and the plain keys follow the switch
  await room.keyboard.press("Shift+V");
  await expect(images).toHaveCount(4);
  // the choice is kept when another image is picked, or none
  await room.mouse.click(700, 150);
  await expect(button(room, "A copy")).toHaveCount(0);
  await selectPhoto(room);
  await expect(button(room, "A copy")).toHaveAttribute("aria-pressed", "true");

  await button(room, "This image").click();
  await room.keyboard.press("Shift+V");
  await expect(images).toHaveCount(4);
});

test("removes the background and puts the result on the image", async ({
  room,
}) => {
  await openWithImages(room);
  await room.route("**/images/*/remove-background", (route) =>
    route.fulfill({ json: { jobId: "job-1" } }),
  );
  await room.route("**/tasks/job-1", (route) =>
    route.fulfill({
      json: {
        task: {
          jobId: "job-1",
          status: "completed",
          metadata: { imageId: "sent", newImageId: "cut" },
        },
      },
    }),
  );
  await selectPhoto(room);

  const result = room.waitForRequest((request) =>
    request.url().endsWith(`${IMAGES}/cut`),
  );
  await button(room, "Remove background").click();
  await expect(room.getByText("Removing background…")).toBeVisible();
  await result;

  await expect(room.getByText("Removing background…")).toHaveCount(0);
  await expect(room.locator("[data-sonner-toast]")).toHaveCount(0);

  // and it can still be picked with the mouse afterwards
  await room.mouse.click(700, 150);
  await expect(button(room, "Remove background")).toHaveCount(0);
  await selectPhoto(room);
});
