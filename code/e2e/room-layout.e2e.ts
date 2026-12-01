// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { Page } from "@playwright/test";
import { ROOM_HEADER_HEIGHT } from "../lib/room-layout";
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
  // the blue square of the seeded page, at the fit of the 1600x900 viewport
  await room.mouse.click(985, 625);
  // the bar of the selection is there once the square is selected
  await expect(contextBar(room)).toBeVisible();

  // the inspector opens by itself with the selection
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

test("the tool bar sits against the left sidebar, which takes its own space", async ({
  room,
}) => {
  await byIcon(room, "list-tree").click();
  const bar = await selectTool(room).boundingBox();

  // the sidebar is 360px wide, and the bar 8px from it
  expect(bar).not.toBeNull();
  expect(bar!.x).toBeGreaterThan(360);
  expect(bar!.x).toBeLessThan(420);
  // the canvas starts where the sidebar ends
  expect((await box(room.locator("#weave"))).x).toBe(360);
});

test("the sidebars can float over the canvas, and the inspector then stays shut", async ({
  room,
}) => {
  const canvasWidth = async () => (await box(room.locator("#weave"))).width;

  await room.getByRole("button", { name: "Float the sidebars" }).click();
  await byIcon(room, "list-tree").click();
  // it is over the canvas now, after the rail, and the canvas keeps its size
  const sidebar = room.getByText("Elements", { exact: true });
  await expect(sidebar).toBeVisible();
  expect((await box(room.locator("#weave"))).x).toBe(0);
  expect(await canvasWidth()).toBe(1600);

  await room.mouse.click(985, 625);
  await expect(contextBar(room)).toBeVisible();
  expect(await canvasWidth()).toBe(1600);

  // and back to docked
  await room.getByRole("button", { name: "Dock the sidebars" }).click();
  await expect.poll(canvasWidth).toBe(1600 - 360);
});

test("the inspector opens with a selection and closes without it", async ({
  room,
}) => {
  const canvasWidth = async () => (await box(room.locator("#weave"))).width;
  expect(await canvasWidth()).toBe(1600);

  await room.mouse.click(985, 625);
  await expect(room.getByText("Fill color (#RGBA)")).toBeVisible();
  await expect.poll(canvasWidth).toBe(1600 - 420);

  await room.mouse.click(300, 800);
  await expect.poll(canvasWidth).toBe(1600);
});

test("the inspector stays closed when the user closes it with the selection", async ({
  room,
}) => {
  await room.mouse.click(985, 625);
  await expect(room.getByText("Fill color (#RGBA)")).toBeVisible();
  await byIcon(room, "panel-left-open").click();
  await expect(room.getByText("Fill color (#RGBA)")).toBeHidden();
  await expect
    .poll(async () => (await box(room.locator("#weave"))).width)
    .toBe(1600);
});

const footer = (page: Page) => page.locator("section.absolute.bottom-0");

test("the footer groups its controls into menus", async ({ room }) => {
  // the view, three of the zoom, two of the pages and the layout
  await expect(footer(room).locator("button")).toHaveCount(7);
  // while the connection is fine, nothing says so
  await expect(room.getByText("connected", { exact: true })).toHaveCount(0);
});

test("a page the server has no data for opens from the strip, and the canvas is not left waiting", async ({
  room,
}) => {
  // the mock has no data for the second page, as for a page never edited
  const errors: string[] = [];
  room.on("pageerror", (error) => errors.push(error.message));

  await room.getByRole("button", { name: "Pages", exact: true }).click();
  await room.getByRole("menuitemcheckbox", { name: "Pages strip" }).click();
  await room.keyboard.press("Escape");
  // the second card of the strip, at 1600x900, once it is there
  const card = room.locator("div.text-center", { hasText: "2. Layouts" });
  await expect(card).toBeVisible();
  await room.mouse.click(806, 700);

  await expect(room.getByText("Fetching page data")).toHaveCount(0);
  // the strip closes: the page was chosen
  await expect(card).toBeHidden();
  expect(errors).toEqual([]);
});

test.describe("the top bar", () => {
  test("has what is made of the room, and the menus open down", async ({
    room,
  }) => {
    const header = { y: 0, height: ROOM_HEADER_HEIGHT };
    const exportMenu = room.getByRole("button", {
      name: "Export",
      exact: true,
    });
    const present = room.getByRole("button", {
      name: "Presentation",
      exact: true,
    });

    for (const button of [exportMenu, present]) {
      const placed = await box(button);
      expect(placed.y + placed.height).toBeLessThanOrEqual(
        header.y + header.height,
      );
    }
    // and they are not in the bar of the canvas
    await expect(
      footer(room).getByRole("button", { name: "Export" }),
    ).toHaveCount(0);
    await expect(
      footer(room).getByRole("button", { name: "Presentation" }),
    ).toHaveCount(0);

    await exportMenu.click();
    const item = await box(
      room.getByRole("menuitem", { name: "Export page as image" }),
    );
    expect(item.y).toBeGreaterThan(header.y + header.height - 4);
  });

  for (const width of [1024, 1280]) {
    test(`fits at ${width}px, with the account at the right`, async ({
      room,
    }) => {
      await room.setViewportSize({ width, height: 700 });
      const account = await box(room.getByRole("button", { name: "Account" }));
      const present = await box(
        room.getByRole("button", { name: "Presentation", exact: true }),
      );
      expect(present.x + present.width).toBeLessThan(account.x);
      expect(account.x + account.width).toBeLessThanOrEqual(width);
    });
  }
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

  test.describe("at 1280px", () => {
    test.use({ viewport: { width: 1280, height: 800 } });

    test("it stands between the open panels, not under them", async ({
      room,
    }) => {
      await room.getByRole("button", { name: "Show AI Prompt" }).click();
      await room.getByRole("button", { name: "Toggle right sidebar" }).click();
      await byIcon(room, "list-tree").click();

      const field = await box(
        room.getByPlaceholder("What do you want to create..."),
      );
      // the left panel ends at 360, the right one starts 420 from the edge
      expect(field.x).toBeGreaterThanOrEqual(360);
      expect(field.x + field.width).toBeLessThanOrEqual(1280 - 420);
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
        // 8px above the footer, as it is without a prompt
        return Math.round(height - 40 - 8 - (lowered.y + lowered.height));
      })
      .toBe(0);
  });
});

test("the pen bar keeps between the two panels", async ({ room }) => {
  await room.getByRole("button", { name: "Toggle right sidebar" }).click();
  await byIcon(room, "list-tree").click();
  await pickBrush(room);

  const bar = (await penBar(room).boundingBox())!;
  const width = room.viewportSize()!.width;
  // the left panel ends at 360, the right one starts 420 from the edge
  expect(bar.x).toBeGreaterThanOrEqual(360);
  expect(bar.x + bar.width).toBeLessThanOrEqual(width - 420);
});

test.describe("the context bar", () => {
  test("stands above the selection, centred on it and clear of its handle", async ({
    room,
  }) => {
    // the blue square of the page: 102px at the fit of 1600x900, from (934, 574);
    // the inspector opens with it and the canvas keeps its centre: 210px to the left
    await room.mouse.click(985, 625);
    const bar = contextBar(room);
    await expect(bar).toBeVisible();
    await expect(bar).toHaveAttribute("data-placement", "above");

    await expect
      .poll(async () => {
        const placed = await box(bar);
        return Math.abs(placed.x + placed.width / 2 - (985 - 210));
      })
      .toBeLessThanOrEqual(2);
    const placed = await box(bar);
    expect(placed.y + placed.height).toBeLessThanOrEqual(574 - 40);
  });

  test("shows the formatting of a text under the actions, not over them", async ({
    room,
  }) => {
    await room.mouse.click(1100, 588);
    const bold = room.getByRole("button", { name: "Bold" });
    await expect(bold).toBeVisible();

    const actions = await box(room.getByRole("button", { name: "Copy" }));
    const formatting = await box(bold);
    expect(actions.y + actions.height).toBeLessThanOrEqual(formatting.y);

    // both are in the one bar
    const bar = await box(contextBar(room));
    expect(actions.y).toBeGreaterThanOrEqual(bar.y);
    expect(formatting.y + formatting.height).toBeLessThanOrEqual(
      bar.y + bar.height,
    );
  });

  test("follows the selection when the canvas is zoomed", async ({ room }) => {
    await room.mouse.click(985, 625);
    await expect(contextBar(room)).toBeVisible();
    const before = await box(contextBar(room));

    await room.getByRole("button", { name: "Zoom in" }).click();
    await expect
      .poll(async () => (await box(contextBar(room))).y)
      .not.toBe(before.y);
  });

  test.describe("with a shape at the top of the page", () => {
    test.use({
      scene: {
        nodes: [
          ...DEFAULT_NODES,
          rectangle("r4", 0, -1040, 200, 100, "#2a9d8f"),
        ],
      },
    });

    test("goes below a selection that has no room above it", async ({
      room,
    }) => {
      await room.mouse.click(832, 118);
      const bar = contextBar(room);
      await expect(bar).toHaveAttribute("data-placement", "below");
      const placed = await box(bar);
      expect(placed.y).toBeGreaterThan(135);
    });
  });

  test("shows what a tool asks for in the bar, until the tool is done", async ({
    room,
  }) => {
    await room.getByRole("button", { name: "Rectangle tool" }).click();

    const bar = contextBar(room);
    const hint = bar.getByText("Add a rectangle", { exact: true });
    await expect(hint).toBeVisible();
    await expect(bar).toHaveAttribute("data-placement", "docked");

    // it is announced, and it does not take the pointer from the canvas of the room
    await expect(bar.getByRole("status")).toContainText("Add a rectangle");

    await selectTool(room).click();
    await expect(
      room.getByText("Add a rectangle", { exact: true }),
    ).toHaveCount(0);
  });

  test("the hint of the next tool replaces the one of the last", async ({
    room,
  }) => {
    await room.getByRole("button", { name: "Rectangle tool" }).click();
    await expect(
      room.getByText("Add a rectangle", { exact: true }),
    ).toBeVisible();

    await room.mouse.click(300, 700);
    await room.keyboard.press("b");
    await expect(
      room.getByText("Free-hand drawing", { exact: true }),
    ).toBeVisible();
    await expect(
      room.getByText("Add a rectangle", { exact: true }),
    ).toHaveCount(0);
  });

  test("adding a shape with a tool does not break the room, and takes its hint away", async ({
    room,
  }) => {
    const errors: string[] = [];
    room.on("pageerror", (error) => errors.push(error.message));

    await room.getByRole("button", { name: "Rectangle tool" }).click();
    await expect(
      room.getByText("Add a rectangle", { exact: true }),
    ).toBeVisible();
    await room.mouse.click(300, 700);

    await expect(
      room.getByText("Add a rectangle", { exact: true }),
    ).toHaveCount(0);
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
      // the image is 102px wide at the fit of 1600x900, from (1223, 557)
      await room.mouse.click(1275, 590);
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
      expect(actions.y + actions.height).toBeLessThanOrEqual(557 - 40);
    });

    test("cropping an image puts Apply and Cancel in the bar, and nothing else", async ({
      room,
    }) => {
      await room.mouse.click(1275, 590);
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
    await room.mouse.click(300, 700);
    await room.keyboard.press("p");

    const bar = contextBar(room);
    await expect(bar).toHaveAttribute("data-placement", "docked");
    const placed = await box(bar);
    // the middle of the canvas that the rail of tools and a gap leave free
    const middle = (66 + (room.viewportSize()!.width - 8)) / 2;
    expect(Math.abs(placed.x + placed.width / 2 - middle)).toBeLessThanOrEqual(
      2,
    );
    expect(placed.y).toBe(62);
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
      await room.mouse.click(900, 518);
      const type = await box(barOf(room, "Reset"));
      const actions = await box(barOf(room, "Copy"));

      expect(type.x + type.width).toBeLessThanOrEqual(actions.x);
      expect(Math.abs(type.y - actions.y)).toBeLessThan(2);
    });
  });
});
