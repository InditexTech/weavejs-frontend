// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { Page } from "@playwright/test";
import {
  DEFAULT_NODES,
  expect,
  image,
  rectangle,
  ROOM_NAME,
  test,
  text,
} from "./room-fixtures";

// The buttons only have a tooltip, so they are found by their icon.
const byIcon = (page: Page, icon: string) =>
  page.locator(`button:has(svg.lucide-${icon})`).first();
const selectTool = (page: Page) => byIcon(page, "mouse-pointer");
// Where a point of the page is on the screen once it has been fitted: the
// scale and the corner of the page for the viewports that the specs use.
const FIT = {
  "1600x900": { scale: 0.1878, x: 858.7, y: 451 },
  "1280x800": { scale: 0.1044, x: 698.7, y: 400.9 },
};
const onScreen = (page: Page, x: number, y: number) => {
  const { width, height } = page.viewportSize()!;
  const fit = FIT[`${width}x${height}` as keyof typeof FIT];
  return {
    x: Math.round(fit.x + x * fit.scale),
    y: Math.round(fit.y + y * fit.scale),
  };
};
const clickOnScreen = async (page: Page, x: number, y: number) => {
  const at = onScreen(page, x, y);
  await page.mouse.click(at.x, at.y);
};
const contextBar = (page: Page) => page.locator("[data-context-bar]");
const box = async (locator: ReturnType<Page["locator"]>) =>
  (await locator.boundingBox())!;
// the white box of the bar that a button is in
const barOf = (page: Page, name: string) =>
  page
    .getByRole("button", { name, exact: true })
    .locator("xpath=ancestor::div[contains(@class,'bg-white')][1]");

test("opens a room with its header, tool bar and canvas", async ({ room }) => {
  await expect(room.locator("#weave")).toBeVisible();
  await expect(room.getByText(ROOM_NAME, { exact: true })).toBeVisible();
  await expect(selectTool(room)).toBeVisible();
});

test("a rectangle has no start and end of a line to style", async ({
  room,
}) => {
  // the blue square of the seeded page
  await clickOnScreen(room, 550, 500);
  // the bar of the selection is there once the square is selected
  await expect(contextBar(room)).toBeVisible();

  await expect(room.getByText("Fill color (#RGBA)")).toBeVisible();
  await expect(room.getByText("Start point style")).toHaveCount(0);
  await expect(room.getByText("End point style")).toHaveCount(0);
});

test("P picks the polygon tool", async ({ room }) => {
  const errors: string[] = [];
  room.on("pageerror", (error) => errors.push(error.message));

  await room.mouse.click(700, 700);
  await room.keyboard.press("p");

  // the group of the shapes now shows the polygon
  await expect(byIcon(room, "pentagon")).toBeVisible();
  expect(errors).toEqual([]);
});

const sidebar = (page: Page, name: string) =>
  page.getByRole("complementary", { name });
const rail = (page: Page) =>
  page.getByRole("navigation", { name: "Navigation" });
const minimize = (page: Page) =>
  page.getByRole("button", { name: "Minimize UI" }).click();
const canvasBox = (page: Page) => box(page.locator("#weave"));
test("docked, the strip, its panel and the properties run the whole height", async ({
  room,
}) => {
  const { height } = room.viewportSize()!;
  const strip = await box(rail(room));
  expect(strip).toMatchObject({ x: 0, y: 0, height });
  expect(Math.abs(strip.width - 56)).toBeLessThanOrEqual(1);
  expect(await box(sidebar(room, "Layers"))).toMatchObject({
    x: 56,
    y: 0,
    width: 400,
    height,
  });
  expect(await box(sidebar(room, "Properties"))).toMatchObject({
    y: 0,
    width: 340,
    height,
  });
  expect(await canvasBox(room)).toMatchObject({
    x: 456,
    y: 0,
    width: 1600 - 456 - 340,
    height,
  });
});

test("docked, nothing closes the sidebars and the tabs choose the panel", async ({
  room,
}) => {
  await expect(room.getByRole("button", { name: "Hide layers" })).toHaveCount(
    0,
  );
  await expect(
    room.getByRole("button", { name: "Show properties" }),
  ).toHaveCount(0);

  const file = room.getByRole("button", {
    name: "Layers & Pages",
    exact: true,
  });
  const assets = room.getByRole("button", { name: "Images", exact: true });
  await expect(file).toHaveAttribute("aria-pressed", "true");
  // the title of the panel is the room, with the pages and the layers under it
  await expect(
    sidebar(room, "Layers").getByText(ROOM_NAME, { exact: true }),
  ).toBeVisible();
  await expect(
    sidebar(room, "Layers").getByRole("region", { name: "Pages" }),
  ).toBeVisible();
  await expect(
    sidebar(room, "Layers").getByRole("region", { name: "Layers" }),
  ).toBeVisible();

  // the libraries are in the assets, and the properties stay at the right
  await assets.click();
  await expect(assets).toHaveAttribute("aria-pressed", "true");
  await expect(
    sidebar(room, "Library").getByText("Images", { exact: true }),
  ).toBeVisible();
  await expect(sidebar(room, "Properties")).toBeVisible();

  await file.click();
  await expect(sidebar(room, "Layers")).toBeVisible();
});

test("docked, the properties are those of the page until something is selected", async ({
  room,
}) => {
  const properties = sidebar(room, "Properties");
  await expect(
    properties.getByRole("combobox", { name: "Background", exact: true }),
  ).toBeVisible();
  // the view is in the zoom menu, not here
  await expect(properties.getByRole("switch")).toHaveCount(0);

  await clickOnScreen(room, 550, 500);
  await expect(properties.getByText("Fill color (#RGBA)")).toBeVisible();
  await expect(
    properties.getByRole("combobox", { name: "Background", exact: true }),
  ).toHaveCount(0);

  // selecting does not take the left panel from the assets
  await room.getByRole("button", { name: "Images", exact: true }).click();
  await clickOnScreen(room, 550, 500);
  await expect(sidebar(room, "Library")).toBeVisible();
});

test("docked, the pages and the layers are two sections that open and close", async ({
  room,
}) => {
  const panel = sidebar(room, "Layers");
  const pages = panel.getByRole("region", { name: "Pages" });
  const layers = panel.getByRole("region", { name: "Layers" });
  const toggle = (section: typeof pages, name: string) =>
    section.getByRole("button", { name, exact: true }).first();

  // both are open, the pages are a list of names with no image, and the layers have no search or count
  await expect(toggle(pages, "Pages")).toHaveAttribute("aria-expanded", "true");
  await expect(toggle(layers, "Layers")).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  await expect(
    pages.getByRole("button", { name: "Cover", exact: true }),
  ).toBeVisible();
  await expect(
    pages.getByRole("button", { name: "Layouts", exact: true }),
  ).toBeVisible();
  await expect(pages.locator("img")).toHaveCount(0);
  await expect(layers.getByText("r1", { exact: true })).toBeVisible();
  await expect(panel.getByRole("searchbox")).toHaveCount(0);
  await expect(panel.getByText(/Nodes: \d+/)).toHaveCount(0);
  await expect(panel.getByText(/\d+ \/ \d+/)).toHaveCount(0);

  await toggle(pages, "Pages").click();
  await expect(toggle(pages, "Pages")).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  await expect(
    pages.getByRole("button", { name: "Cover", exact: true }),
  ).toHaveCount(0);
  await expect(layers.getByText("r1", { exact: true })).toBeVisible();

  await toggle(layers, "Layers").click();
  await expect(layers.getByText("r1", { exact: true })).toHaveCount(0);
});

test("docked, a page is added, and the grid shown, from the head of the pages", async ({
  room,
}) => {
  const pages = sidebar(room, "Layers").getByRole("region", { name: "Pages" });
  await expect(pages.getByRole("button", { name: "New page" })).toBeVisible();

  // the thumbnails are in the same section, with the toggle swapping the list for them
  const grid = pages.getByRole("button", { name: "Show with previews" });
  await grid.click();
  await expect(
    pages.getByRole("button", { name: "Cover", exact: true }),
  ).toHaveAttribute("aria-current", "page");
  await expect(
    pages.getByRole("button", { name: "Show as a list" }),
  ).toBeVisible();
  // the view stays when another page is opened
  await pages.getByRole("button", { name: "Layouts", exact: true }).click();
  await expect(
    pages.getByRole("button", { name: "Layouts", exact: true }),
  ).toHaveAttribute("aria-current", "page", { timeout: 30_000 });
  await expect(
    pages.getByRole("button", { name: "Show as a list" }),
  ).toBeVisible();
  await pages.getByRole("button", { name: "Show as a list" }).click();
  await expect(grid).toBeVisible();
});

test("docked, a page in the list opens when it is clicked", async ({
  room,
}) => {
  const pages = sidebar(room, "Layers").getByRole("region", { name: "Pages" });
  await expect(
    pages.getByRole("button", { name: "Cover", exact: true }),
  ).toHaveAttribute("aria-current", "page");

  await pages.getByRole("button", { name: "Layouts", exact: true }).click();
  await expect(
    pages.getByRole("button", { name: "Layouts", exact: true }),
  ).toHaveAttribute("aria-current", "page", { timeout: 30_000 });
});

test("docked, the presentation and the share are at the top, in that order, with who is in the room", async ({
  room,
}) => {
  const properties = sidebar(room, "Properties");
  const present = await box(
    properties.getByRole("button", { name: "Presentation", exact: true }),
  );
  const share = await box(properties.getByRole("button", { name: "Share" }));
  expect(present.x + present.width).toBeLessThanOrEqual(share.x);
  expect(Math.abs(present.y - share.y)).toBeLessThan(12);

  // everyone in the room is there as avatars, you among them, and they list when clicked
  const people = properties.getByRole("button", { name: /\d+ in the room/ });
  await expect(people).toBeVisible();
  const avatars = await box(people);
  expect(avatars.x + avatars.width).toBeLessThanOrEqual(present.x);
  await people.click();
  await expect(room.getByText(/In this room/)).toBeVisible();
  await expect(room.getByText("(you)")).toBeVisible();
  await room.keyboard.press("Escape");

  // no avatar of the account, no eye: the account is in the menu of the room
  await expect(properties.getByRole("button", { name: "Account" })).toHaveCount(
    0,
  );
  await expect(
    properties.getByRole("button", { name: "View", exact: true }),
  ).toHaveCount(0);
});

test("docked, the export is the last section of the properties, with no dialog", async ({
  room,
}) => {
  const properties = sidebar(room, "Properties");
  const exportSection = properties.getByRole("region", { name: "Export" });

  // under the background of the page, and under the fill of a shape
  const lastBefore = async (text: string) => {
    const above = await box(
      text === "Background"
        ? properties.getByRole("combobox", { name: "Background", exact: true })
        : properties.getByText(text, { exact: true }),
    );
    const section = await box(exportSection);
    return section.y - above.y;
  };
  expect(await lastBefore("Background")).toBeGreaterThan(0);
  await clickOnScreen(room, 550, 500);
  await expect(properties.getByText("Fill color (#RGBA)")).toBeVisible();
  expect(await lastBefore("Stroke color (#RGBA)")).toBeGreaterThan(0);

  // all of it is in the section: the page as an image, and the room as a PDF
  await expect(
    exportSection.getByLabel("Format", { exact: true }),
  ).toBeVisible();
  await expect(
    exportSection.getByLabel("Padding (px)", { exact: true }),
  ).toBeVisible();
  await expect(
    exportSection.getByRole("button", { name: "Export page as PNG" }),
  ).toBeVisible();
  await expect(room.getByRole("dialog")).toHaveCount(0);

  // the room as a PDF is a format of the same export
  await exportSection.getByLabel("Format", { exact: true }).click();
  await room.getByRole("option", { name: "PDF" }).click();
  await expect(
    exportSection.getByRole("button", { name: "Export room as PDF" }),
  ).toBeVisible();
  await expect(exportSection.getByText(/A4 · \d+ pages/)).toBeVisible();
  // there is nothing to preview of a PDF
  await expect(
    exportSection.getByRole("button", { name: "Preview" }),
  ).toHaveCount(0);
});

test("docked, the export has a preview of what will be exported", async ({
  room,
}) => {
  const exportSection = sidebar(room, "Properties").getByRole("region", {
    name: "Export",
  });
  const preview = exportSection.getByLabel("Preview of the export");
  await expect(preview).toHaveCount(0);

  await exportSection.getByRole("button", { name: "Preview" }).click();
  await expect(preview).toBeVisible();
  await expect(
    preview.getByRole("img", { name: "What will be exported" }),
  ).toBeVisible({ timeout: 30_000 });

  await exportSection.getByRole("button", { name: "Hide preview" }).click();
  await expect(preview).toHaveCount(0);
});

test("the zoom menu zooms and fits, and the panel of the page has what is shown of the canvas", async ({
  room,
}) => {
  await expect(room.getByRole("button", { name: "Zoom in" })).toHaveCount(0);
  await room.getByRole("button", { name: "Zoom", exact: true }).click();
  for (const item of [
    "Zoom in",
    "Zoom out",
    "Fit to screen",
    "Fit to selection",
    "Fit to page",
  ]) {
    await expect(room.getByRole("menuitem", { name: item })).toBeVisible();
  }

  await room.keyboard.press("Escape");
  // the visibility is in the panel of the page, with no menu
  await expect(
    room.getByRole("button", { name: "Visibility", exact: true }),
  ).toHaveCount(0);

  const grid = room.getByRole("checkbox", { name: "Show grid" });
  await expect(grid).not.toBeChecked();
  await grid.click();
  await expect(grid).toBeChecked();
  await expect(room.getByRole("checkbox", { name: "Comments" })).toBeChecked();
  await expect(
    room.getByRole("checkbox", { name: "Collaborator cursors" }),
  ).toBeVisible();
  await expect(room.getByRole("checkbox", { name: "Page area" })).toBeVisible();
});

test("the strip has a tab for the layers and pages, the images, the videos, the frames, the guides, the templates and the colors", async ({
  room,
}) => {
  const tab = (name: string) =>
    rail(room).getByRole("button", { name, exact: true });
  for (const name of [
    "Layers & Pages",
    "Images",
    "Videos",
    "Frames",
    "Guides",
    "Templates",
    "Color Tokens",
  ]) {
    await expect(tab(name)).toBeVisible();
  }
  await expect(tab("Layers & Pages")).toHaveAttribute("aria-pressed", "true");

  // each opens its own panel, in the panel beside the strip
  for (const [name, title] of [
    ["Frames", "Frames"],
    ["Guides", "Guides"],
    ["Templates", "Templates"],
    ["Color Tokens", "Color Tokens"],
  ]) {
    await tab(name).click();
    await expect(tab(name)).toHaveAttribute("aria-pressed", "true");
    await expect(
      sidebar(room, "Library").getByText(title, { exact: true }),
    ).toBeVisible();
  }
});

test("the images and the videos are each a tab, with no menu to pick from", async ({
  room,
}) => {
  const library = sidebar(room, "Library");
  for (const name of ["Images", "Videos"]) {
    await rail(room).getByRole("button", { name, exact: true }).click();
    await expect(library.getByText(name, { exact: true })).toBeVisible();
    await library.getByText(name, { exact: true }).click();
    await expect(room.getByRole("menuitem")).toHaveCount(0);
  }
});

test("Alt and a number open the tabs of the strip, in order", async ({
  room,
}) => {
  const tab = (name: string) =>
    rail(room).getByRole("button", { name, exact: true });
  await room.mouse.click(700, 150);
  await room.keyboard.press("Alt+2");
  await expect(tab("Images")).toHaveAttribute("aria-pressed", "true");
  await room.keyboard.press("Alt+4");
  await expect(tab("Frames")).toHaveAttribute("aria-pressed", "true");
  await room.keyboard.press("Alt+1");
  await expect(tab("Layers & Pages")).toHaveAttribute("aria-pressed", "true");
});

test("every panel has a header of the same height, with its actions as the same button", async ({
  room,
}) => {
  const heights: number[] = [];
  const lines: number[] = [];

  const measure = async () => {
    const header = room
      .locator('aside[aria-label="Layers"], aside[aria-label="Library"]')
      .locator("div.border-b-\\[0\\.5px\\]:visible")
      .first();
    const placed = await box(header);
    heights.push(Math.round(placed.height));
    lines.push(Math.round(placed.y + placed.height));
  };

  await measure();
  for (const name of [
    "Images",
    "Frames",
    "Guides",
    "Templates",
    "Color Tokens",
  ]) {
    await rail(room).getByRole("button", { name, exact: true }).click();
    await measure();
  }
  expect(new Set(heights)).toEqual(new Set([44]));
  // and the line under it is the one under the logo in the strip
  const separator = await box(rail(room).getByRole("separator").first());
  expect(Math.abs(separator.y - (lines[0] - 1))).toBeLessThanOrEqual(2);

  // an action is a 28px square, whatever the panel, and it shows when it is on
  await rail(room)
    .getByRole("button", { name: "Templates", exact: true })
    .click();
  const select = sidebar(room, "Library").getByRole("button", {
    name: "Select several",
  });
  const placed = await box(select);
  expect(placed).toMatchObject({ width: 28, height: 28 });
  await select.click();
  await expect(select).toHaveAttribute("aria-pressed", "true");
});

test("the tools are a bar at the bottom centre of the canvas", async ({
  room,
}) => {
  const { height } = room.viewportSize()!;
  const bar = await box(
    selectTool(room).locator("xpath=ancestor::div[@role='toolbar'][1]"),
  );
  expect(
    Math.abs(bar.x + bar.width / 2 - (456 + (1600 - 456 - 340) / 2)),
  ).toBeLessThanOrEqual(2);
  expect(height - (bar.y + bar.height)).toBe(8);
});

test("minimized, the strip and the panel are gone for good, and the room is at the corner", async ({
  room,
}) => {
  await minimize(room);

  await expect(rail(room)).toBeHidden();
  await expect(sidebar(room, "Layers")).toBeHidden();
  await expect(
    room.getByRole("button", { name: "Layers & Pages", exact: true }),
  ).toBeHidden();
  await expect(room.getByRole("button", { name: "Hide layers" })).toHaveCount(
    0,
  );
  await expect(room.getByRole("button", { name: "Show layers" })).toHaveCount(
    0,
  );
  await expect.poll(async () => (await canvasBox(room)).width).toBe(1600);

  // the room floats at the corner, with what expands the interface
  const chip = await box(room.getByRole("group", { name: "Room" }));
  expect(chip).toMatchObject({ x: 8, y: 8 });
  const expand = await box(room.getByRole("button", { name: "Expand UI" }));
  expect(expand.x + expand.width).toBeLessThanOrEqual(chip.x + chip.width);

  // and who is in the room, the share and the zoom are in the sidebar at the right
  const properties = await box(sidebar(room, "Properties"));
  for (const name of ["Share", "Presentation", "Zoom"]) {
    const placed = await box(
      sidebar(room, "Properties").getByRole("button", { name, exact: true }),
    );
    expect(placed.x).toBeGreaterThanOrEqual(properties.x);
    expect(placed.y).toBeLessThan(110);
  }
  await expect(
    sidebar(room, "Properties").getByRole("region", { name: "Export" }),
  ).toBeVisible();
});

test("minimized, the properties are always there, floating, and nothing closes them", async ({
  room,
}) => {
  await minimize(room);
  const properties = sidebar(room, "Properties");
  await expect(properties).toBeVisible();
  const placed = await box(properties);
  expect(placed.width).toBe(340);
  expect(placed.x + placed.width).toBe(1600 - 8);
  // a gap off the edges, over the whole height
  expect(placed.y).toBe(8);
  expect(placed.height).toBe(room.viewportSize()!.height - 16);
  await expect(
    properties.getByRole("combobox", { name: "Background", exact: true }),
  ).toBeVisible();
  await expect(room.getByRole("button", { name: "Close panel" })).toHaveCount(
    0,
  );
  await expect(
    room.getByRole("button", { name: "Show properties" }),
  ).toHaveCount(0);

  // those of a shape while one is selected, and back to the page's without it
  await clickOnScreen(room, 550, 500);
  await expect(properties.getByText("Fill color (#RGBA)")).toBeVisible();
  await room.mouse.click(700, 150);
  await expect(
    properties.getByRole("combobox", { name: "Background", exact: true }),
  ).toBeVisible();
});

test("minimized, the tools stay at the middle of what the properties leave free, and expanding brings the strip back", async ({
  room,
}) => {
  await minimize(room);
  await expect.poll(async () => (await canvasBox(room)).width).toBe(1600);

  const bar = await box(
    selectTool(room).locator("xpath=ancestor::div[@role='toolbar'][1]"),
  );
  // the properties float 8px off the edge and the tools keep 8px off them
  expect(
    Math.abs(bar.x + bar.width / 2 - (1600 - 340 - 16) / 2),
  ).toBeLessThanOrEqual(2);

  await room.getByRole("button", { name: "Expand UI" }).click();
  await expect(rail(room)).toBeVisible();
  await expect(sidebar(room, "Properties")).toBeVisible();
  await expect
    .poll(async () => (await canvasBox(room)).width)
    .toBe(1600 - 456 - 340);
});

test("the layout is kept with the room", async ({ room }) => {
  await minimize(room);
  await room.reload();
  await expect(room.getByRole("button", { name: "Expand UI" })).toBeVisible({
    timeout: 60_000,
  });
});

test("Mod+\\ hides everything and brings it back, and Mod+Shift+\\ minimizes", async ({
  room,
}) => {
  await room.mouse.click(700, 150);

  await room.keyboard.press("ControlOrMeta+Backslash");
  await expect(rail(room)).toBeHidden();
  await expect(sidebar(room, "Properties")).toBeHidden();
  await expect(selectTool(room)).toBeHidden();
  await expect.poll(async () => (await canvasBox(room)).width).toBe(1600);

  await room.keyboard.press("ControlOrMeta+Backslash");
  await expect(rail(room)).toBeVisible();
  await expect(selectTool(room)).toBeVisible();

  await room.keyboard.press("ControlOrMeta+Shift+Backslash");
  await expect(rail(room)).toBeHidden();
  await expect(room.getByRole("button", { name: "Expand UI" })).toBeVisible();
});

test("a sidebar is as wide as it is dragged, within limits, and keeps it", async ({
  room,
}) => {
  const handle = room.getByRole("separator", { name: "Resize layers" });
  const at = await box(handle);
  await room.mouse.move(at.x + at.width / 2, 400);
  await room.mouse.down();
  await room.mouse.move(56 + 380, 400, { steps: 4 });
  await room.mouse.up();
  await expect
    .poll(async () => (await box(sidebar(room, "Layers"))).width)
    .toBe(380);
  expect((await canvasBox(room)).x).toBe(56 + 380);

  // not wider than the most
  await room.mouse.move(56 + 380, 400);
  await room.mouse.down();
  await room.mouse.move(900, 400, { steps: 4 });
  await room.mouse.up();
  await expect
    .poll(async () => (await box(sidebar(room, "Layers"))).width)
    .toBe(480);

  // and back to the first width with a double click
  await handle.dblclick();
  await expect
    .poll(async () => (await box(sidebar(room, "Layers"))).width)
    .toBe(400);
});

test("a page the server has no data for opens from the list, and the canvas is not left waiting", async ({
  room,
}) => {
  // the mock has no data for the second page, as for a page never edited
  const errors: string[] = [];
  room.on("pageerror", (error) => errors.push(error.message));

  const pages = sidebar(room, "Layers").getByRole("region", { name: "Pages" });
  await pages.getByRole("button", { name: "Layouts", exact: true }).click();

  await expect(room.getByText("Fetching page data")).toHaveCount(0);
  await expect(
    pages.getByRole("button", { name: "Layouts", exact: true }),
  ).toHaveAttribute("aria-current", "page", { timeout: 30_000 });
  expect(errors).toEqual([]);
});

test.describe("the room and its controls", () => {
  test("the room and its pages are at the top of the left sidebar", async ({
    room,
  }) => {
    const layers = await box(sidebar(room, "Layers"));
    const name = await box(room.getByText(ROOM_NAME, { exact: true }));
    expect(name.y).toBeLessThan(layers.y + 80);
    expect(name.x).toBeGreaterThanOrEqual(layers.x);
    expect(name.x + name.width).toBeLessThanOrEqual(layers.x + layers.width);
  });

  test("the share and the presentation are at the top of the right sidebar", async ({
    room,
  }) => {
    const properties = await box(sidebar(room, "Properties"));
    for (const name of ["Share", "Presentation"]) {
      const placed = await box(room.getByRole("button", { name, exact: true }));
      expect(placed.x).toBeGreaterThanOrEqual(properties.x);
      expect(placed.y).toBeLessThan(110);
    }
  });

  for (const width of [1024, 1280]) {
    test(`fit at ${width}px, inside the sidebar`, async ({ room }) => {
      await room.setViewportSize({ width, height: 700 });
      const properties = await box(sidebar(room, "Properties"));
      for (const name of ["Share", "Presentation"]) {
        const placed = await box(
          room.getByRole("button", { name, exact: true }),
        );
        expect(placed.x + placed.width).toBeLessThanOrEqual(
          properties.x + properties.width,
        );
      }
    });
  }
});

test("the diagnostics are off until they are asked for", async ({ room }) => {
  const memory = room.getByRole("status", { name: "Diagnostics" });
  await expect(memory).toHaveCount(0);

  await room.getByRole("button", { name: "Room menu" }).click();
  await room.getByRole("menuitem", { name: "Extra" }).click();
  await room.getByRole("menuitem", { name: "Diagnostics" }).click();
  await room.getByRole("menuitem", { name: "Memory usage" }).click();

  await expect(memory).toBeVisible();
});

test("the menu of the room is small and square, with no account in it", async ({
  room,
}) => {
  await room.getByRole("button", { name: "Room menu" }).click();
  const menu = room.getByRole("menu");
  await expect(menu).toBeVisible();

  for (const name of ["File", "Edit", "View", "Extra", "Back to rooms"]) {
    await expect(menu.getByRole("menuitem", { name })).toBeVisible();
  }
  await expect(menu.getByRole("menuitem", { name: "Access link" })).toHaveCount(
    0,
  );
  // who is in the room is not here, and neither is the way out of the session
  await expect(room.getByText("Ana Torres")).toHaveCount(0);
  await expect(room.getByText("ana.torres@example.com")).toHaveCount(0);
  await expect(menu.getByRole("menuitem", { name: "Sign out" })).toHaveCount(0);

  const placed = await box(menu);
  expect(placed.width).toBeLessThanOrEqual(200);
  const radius = await menu.evaluate(
    (el) => getComputedStyle(el).borderTopLeftRadius,
  );
  expect(radius).toBe("0px");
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

  test.describe("at 1280px", () => {
    test.use({ viewport: { width: 1280, height: 800 } });

    test("it stands between the sidebars, not under them", async ({ room }) => {
      await room.getByRole("button", { name: "Show AI Prompt" }).click();

      const field = await box(
        room.getByPlaceholder("What do you want to create..."),
      );
      // the strip and its panel are 456px wide, and the properties 340px
      expect(field.x).toBeGreaterThanOrEqual(456);
      expect(field.x + field.width).toBeLessThanOrEqual(1280 - 340);
    });
  });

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
        // 8px above the bar of tools, as it is without a prompt
        return Math.round(height - 52 - 8 - (lowered.y + lowered.height));
      })
      .toBe(0);
  });
});

test("the pen bar keeps between the two sidebars", async ({ room }) => {
  await pickBrush(room);

  const bar = (await penBar(room).boundingBox())!;
  const width = room.viewportSize()!.width;
  expect(bar.x).toBeGreaterThanOrEqual(456);
  expect(bar.x + bar.width).toBeLessThanOrEqual(width - 340);
  // and above the bar of tools, with a gap
  const tools = await box(
    selectTool(room).locator("xpath=ancestor::div[@role='toolbar'][1]"),
  );
  expect(tools.y - (bar.y + bar.height)).toBeGreaterThanOrEqual(8);
});

test.describe("the context bar", () => {
  test("stands above the selection, centred on it and clear of its handle", async ({
    room,
  }) => {
    // the blue square of the page: 55px at the fit of 1600x900, from (934, 516)
    await clickOnScreen(room, 550, 500);
    const bar = contextBar(room);
    await expect(bar).toBeVisible();
    await expect(bar).toHaveAttribute("data-placement", "above");

    const placed = await box(bar);
    expect(Math.abs(placed.x + placed.width / 2 - 961)).toBeLessThanOrEqual(2);
    expect(placed.y + placed.height).toBeLessThanOrEqual(516 - 40);
  });

  test("shows the formatting of a text in the sidebar, not in a bar", async ({
    room,
  }) => {
    await clickOnScreen(room, 930, 390);
    const sidebar = room.locator("aside").last();
    await expect(
      sidebar.getByRole("heading", { name: "Typography" }),
    ).toBeVisible();
    await expect(sidebar.getByRole("button", { name: "Bold" })).toBeVisible();
    // nothing of the format floats over the canvas
    await expect(
      contextBar(room).getByRole("button", { name: "Bold" }),
    ).toHaveCount(0);
  });

  test("follows the selection when the canvas is zoomed", async ({ room }) => {
    await clickOnScreen(room, 550, 500);
    await expect(contextBar(room)).toBeVisible();
    const before = await box(contextBar(room));

    await room.getByRole("button", { name: "Zoom", exact: true }).click();
    await room.getByRole("menuitem", { name: "Zoom in" }).click();
    await expect
      .poll(async () => (await box(contextBar(room))).y)
      .not.toBe(before.y);
  });

  test.describe("with a shape at the top of the page", () => {
    test.use({
      scene: {
        nodes: [
          ...DEFAULT_NODES,
          rectangle("r4", 0, -1840, 200, 100, "#2a9d8f"),
        ],
      },
    });

    test("goes below a selection that has no room above it", async ({
      room,
    }) => {
      await clickOnScreen(room, 100, -1790);
      const bar = contextBar(room);
      await expect(bar).toHaveAttribute("data-placement", "below");
      const placed = await box(bar);
      expect(placed.y).toBeGreaterThan(55);
    });
  });

  test("shows what a tool asks for in the sidebar, until the tool is done", async ({
    room,
  }) => {
    await room.getByRole("button", { name: "Rectangle" }).click();

    const sidebar = room.locator("aside").last();
    const hint = sidebar.getByText(/to add a fixed size rectangle/);
    await expect(hint).toBeVisible();

    // it is announced, and it does not float over the canvas
    await expect(sidebar.getByRole("status")).toContainText(
      "fixed size rectangle",
    );
    await expect(
      contextBar(room).getByText(/to add a fixed size rectangle/),
    ).toHaveCount(0);

    await selectTool(room).click();
    await expect(room.getByText(/to add a fixed size rectangle/)).toHaveCount(
      0,
    );
  });

  test("the hint of the next tool replaces the one of the last", async ({
    room,
  }) => {
    await room.getByRole("button", { name: "Rectangle" }).click();
    await expect(room.getByText(/to add a fixed size rectangle/)).toBeVisible();

    await room.mouse.click(700, 700);
    await room.keyboard.press("b");
    await expect(room.getByText(/and move to draw a stroke/)).toBeVisible();
    await expect(room.getByText(/to add a fixed size rectangle/)).toHaveCount(
      0,
    );
  });

  test("adding a shape with a tool does not break the room, and takes its hint away", async ({
    room,
  }) => {
    const errors: string[] = [];
    room.on("pageerror", (error) => errors.push(error.message));

    await room.getByRole("button", { name: "Rectangle" }).click();
    await expect(room.getByText(/to add a fixed size rectangle/)).toBeVisible();
    await room.mouse.click(700, 700);

    await expect(room.getByText(/to add a fixed size rectangle/)).toHaveCount(
      0,
    );
    await expect(room.getByText(ROOM_NAME, { exact: true })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test.describe("with an image on the page", () => {
    test.use({
      scene: {
        nodes: [
          ...DEFAULT_NODES,
          image("i1", 1250, 300, 300, 200, { lockToContainer: true }),
        ],
      },
    });

    test("the bar of an image is next to the actions, above it", async ({
      room,
    }) => {
      // the image is 70px wide at the fit of 1600x900, from (1106, 507)
      await clickOnScreen(room, 1400, 400);
      const type = await box(barOf(room, "Crop"));
      const actions = await box(barOf(room, "Copy"));
      const lock = await box(barOf(room, "Lock image"));

      expect(type.x + type.width).toBeLessThanOrEqual(actions.x);
      expect(actions.x + actions.width).toBeLessThanOrEqual(lock.x);
      expect(Math.abs(type.y - actions.y)).toBeLessThan(2);
      // it slides in
      await expect
        .poll(async () =>
          Math.abs((await box(barOf(room, "Lock image"))).y - actions.y),
        )
        .toBeLessThan(2);
      expect(actions.y + actions.height).toBeLessThanOrEqual(507 - 40);
    });

    test("cropping an image puts Apply and Cancel in the bar, and nothing else", async ({
      room,
    }) => {
      await clickOnScreen(room, 1400, 400);
      await room.getByRole("button", { name: "Crop", exact: true }).click();

      const bar = contextBar(room);
      await expect(bar.getByRole("button", { name: "Apply" })).toBeVisible();
      await expect(bar.getByRole("button", { name: "Cancel" })).toBeVisible();
      await expect(room.getByRole("button", { name: "Copy" })).toHaveCount(0);
      await expect(
        room.getByRole("button", { name: "Lock image" }),
      ).toHaveCount(0);

      await bar.getByRole("button", { name: "Cancel" }).click();
      await expect(
        room.getByRole("button", { name: "Crop", exact: true }),
      ).toBeVisible();
      await expect(room.getByRole("button", { name: "Copy" })).toBeVisible();
    });
  });

  test("docks at the top centre for a tool", async ({ room }) => {
    await room.mouse.click(700, 700);
    await room.keyboard.press("p");

    const bar = contextBar(room);
    await expect(bar).toHaveAttribute("data-placement", "docked");
    const placed = await box(bar);
    // the middle of the canvas between the sidebars, with a gap at each edge
    const canvas = await box(room.locator("#weave"));
    const middle = canvas.x + canvas.width / 2;
    expect(Math.abs(placed.x + placed.width / 2 - middle)).toBeLessThanOrEqual(
      2,
    );
    expect(placed.y).toBe(8);
  });

  test.describe("at 1280px", () => {
    test.use({
      viewport: { width: 1280, height: 800 },
      scene: {
        nodes: [
          ...DEFAULT_NODES.filter((node) => node.key !== "t1"),
          text("t1", 760, 360, 340, 60, "Spring edit", 44, {
            layout: "smart",
            smartFixedWidth: true,
          }),
        ],
      },
    });

    test("the bars of a text sit side by side, as they do at 1600px", async ({
      room,
    }) => {
      await clickOnScreen(room, 930, 390);
      const type = await box(barOf(room, "Reset"));
      const actions = await box(barOf(room, "Copy"));

      expect(type.x + type.width).toBeLessThanOrEqual(actions.x);
      expect(Math.abs(type.y - actions.y)).toBeLessThan(2);
    });
  });
});
