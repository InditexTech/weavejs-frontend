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
  "1600x900": { scale: 0.2322, x: 771.3, y: 450.9 },
  "1280x800": { scale: 0.1489, x: 611.3, y: 400.8 },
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

  await room.mouse.click(300, 700);
  await room.keyboard.press("p");

  // the group of the shapes now shows the polygon
  await expect(byIcon(room, "pentagon")).toBeVisible();
  expect(errors).toEqual([]);
});

const sidebar = (page: Page, name: string) =>
  page.getByRole("complementary", { name });

test("the sidebars run the whole height and the canvas fills what is between", async ({
  room,
}) => {
  const { height } = room.viewportSize()!;
  for (const [name, width] of [
    ["Layers", 280],
    ["Properties", 340],
  ] as const) {
    const placed = await box(sidebar(room, name));
    expect(placed.y).toBe(0);
    expect(placed.height).toBe(height);
    expect(placed.width).toBe(width);
  }
  const canvas = await box(room.locator("#weave"));
  expect(canvas).toMatchObject({
    x: 280,
    y: 0,
    width: 1600 - 280 - 340,
    height,
  });
});

test("the tools are a bar at the bottom centre of the canvas", async ({
  room,
}) => {
  const { height } = room.viewportSize()!;
  const bar = await box(
    selectTool(room).locator("xpath=ancestor::div[@role='toolbar'][1]"),
  );
  expect(
    Math.abs(bar.x + bar.width / 2 - (280 + (1600 - 280 - 340) / 2)),
  ).toBeLessThanOrEqual(2);
  expect(height - (bar.y + bar.height)).toBe(8);
});

const floatLayout = (page: Page) =>
  page.getByRole("button", { name: "Floating layout" }).click();

test("docked, the sidebars are always there: nothing closes them", async ({
  room,
}) => {
  await expect(room.getByRole("button", { name: "Hide layers" })).toHaveCount(
    0,
  );
  await expect(room.getByRole("button", { name: "Show layers" })).toHaveCount(
    0,
  );
  await expect(
    room.getByRole("button", { name: "Show properties" }),
  ).toHaveCount(0);
  await expect(
    room.getByRole("button", { name: "Docked layout" }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("floating, the canvas fills the room and the sidebars float over it", async ({
  room,
}) => {
  await floatLayout(room);
  await expect(
    room.getByRole("button", { name: "Floating layout" }),
  ).toHaveAttribute("aria-pressed", "true");

  // the layers wait to be asked for, and the properties are there
  await expect(sidebar(room, "Layers")).toBeHidden();
  await expect(sidebar(room, "Properties")).toBeVisible();
  await room.getByRole("button", { name: "Show layers" }).click();

  const { height } = room.viewportSize()!;
  await expect
    .poll(async () => (await box(room.locator("#weave"))).width)
    .toBe(1600);
  const left = await box(sidebar(room, "Layers"));
  const right = await box(sidebar(room, "Properties"));
  expect(left).toMatchObject({ x: 8, y: 8, width: 280, height: height - 16 });
  expect(right).toMatchObject({ y: 8, width: 340, height: height - 16 });
  expect(right.x + right.width).toBe(1600 - 8);

  // the tools stay in the middle of what the sidebars leave free
  const tools = await box(
    selectTool(room).locator("xpath=ancestor::div[@role='toolbar'][1]"),
  );
  const free = (8 + 280 + 8 + (1600 - 8 - 340 - 8)) / 2;
  expect(Math.abs(tools.x + tools.width / 2 - free)).toBeLessThanOrEqual(2);
});

test("floating, a sidebar can be hidden and brought back, and the layout kept", async ({
  room,
}) => {
  await floatLayout(room);

  await room.getByRole("button", { name: "Show layers" }).click();
  await expect(sidebar(room, "Layers")).toBeVisible();
  await room.getByRole("button", { name: "Hide layers" }).click();
  await expect(sidebar(room, "Layers")).toBeHidden();
  await room.getByRole("button", { name: "Show layers" }).click();
  await expect(sidebar(room, "Layers")).toBeVisible();

  await room.getByRole("button", { name: "Close panel" }).first().click();
  await expect(sidebar(room, "Properties")).toBeHidden();
  // the layout can still be changed, and the sidebar brought back
  await expect(
    room.getByRole("button", { name: "Docked layout" }),
  ).toBeVisible();
  await room.getByRole("button", { name: "Show properties" }).click();
  await expect(sidebar(room, "Properties")).toBeVisible();

  // docking again shows both and takes the canvas to what is between them
  await room.getByRole("button", { name: "Hide layers" }).click();
  await room.getByRole("button", { name: "Docked layout" }).click();
  await expect(sidebar(room, "Layers")).toBeVisible();
  await expect
    .poll(async () => (await box(room.locator("#weave"))).width)
    .toBe(1600 - 280 - 340);

  // and it is the layout that comes back with the room
  await floatLayout(room);
  await room.reload();
  await expect(
    room.getByRole("button", { name: "Floating layout" }),
  ).toHaveAttribute("aria-pressed", "true", { timeout: 60_000 });
});

test("floating, Mod+\\ hides both sidebars and brings them back", async ({
  room,
}) => {
  await floatLayout(room);
  await room.mouse.click(700, 300);

  // the properties are there, so it hides what is shown
  await room.keyboard.press("ControlOrMeta+Backslash");
  await expect(sidebar(room, "Properties")).toBeHidden();

  await room.keyboard.press("ControlOrMeta+Backslash");
  await expect(sidebar(room, "Layers")).toBeVisible();
  await expect(sidebar(room, "Properties")).toBeVisible();
});

test("a sidebar is as wide as it is dragged, within limits, and keeps it", async ({
  room,
}) => {
  const handle = room.getByRole("separator", { name: "Resize layers" });
  const at = await box(handle);
  await room.mouse.move(at.x + at.width / 2, 400);
  await room.mouse.down();
  await room.mouse.move(380, 400, { steps: 4 });
  await room.mouse.up();
  await expect
    .poll(async () => (await box(sidebar(room, "Layers"))).width)
    .toBe(380);
  expect((await box(room.locator("#weave"))).x).toBe(380);

  // not wider than the most
  await room.mouse.move(380, 400);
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
    .toBe(280);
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

  test("export, presentation and the account are at the top of the right sidebar, and the menus open down", async ({
    room,
  }) => {
    const properties = await box(sidebar(room, "Properties"));
    const exportMenu = room.getByRole("button", {
      name: "Export",
      exact: true,
    });
    for (const name of ["Presentation", "Account"]) {
      const placed = await box(room.getByRole("button", { name }));
      expect(placed.x).toBeGreaterThanOrEqual(properties.x);
      expect(placed.y).toBeLessThan(60);
    }

    const trigger = await box(exportMenu);
    await exportMenu.click();
    const item = await box(
      room.getByRole("menuitem", { name: "Export page as image" }),
    );
    expect(item.y).toBeGreaterThan(trigger.y);
  });

  for (const width of [1024, 1280]) {
    test(`fit at ${width}px, with the account at the right`, async ({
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

    test("it stands between the sidebars, not under them", async ({ room }) => {
      await room.getByRole("button", { name: "Show AI Prompt" }).click();

      const field = await box(
        room.getByPlaceholder("What do you want to create..."),
      );
      // the sidebars are 280px and 340px wide
      expect(field.x).toBeGreaterThanOrEqual(280);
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
        return Math.round(height - 58 - 8 - (lowered.y + lowered.height));
      })
      .toBe(0);
  });
});

test("the pen bar keeps between the two sidebars", async ({ room }) => {
  await pickBrush(room);

  const bar = (await penBar(room).boundingBox())!;
  const width = room.viewportSize()!.width;
  expect(bar.x).toBeGreaterThanOrEqual(280);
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
    // the blue square of the page: 70px at the fit of 1600x900, from (864, 532)
    await clickOnScreen(room, 550, 500);
    const bar = contextBar(room);
    await expect(bar).toBeVisible();
    await expect(bar).toHaveAttribute("data-placement", "above");

    const placed = await box(bar);
    expect(Math.abs(placed.x + placed.width / 2 - 898.5)).toBeLessThanOrEqual(
      2,
    );
    expect(placed.y + placed.height).toBeLessThanOrEqual(532 - 40);
  });

  test("shows the formatting of a text under the actions, not over them", async ({
    room,
  }) => {
    await clickOnScreen(room, 930, 390);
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
    await clickOnScreen(room, 550, 500);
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
      // the image is 70px wide at the fit of 1600x900, from (1061, 521)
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
      expect(actions.y + actions.height).toBeLessThanOrEqual(521 - 40);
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
    await room.mouse.click(300, 700);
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
