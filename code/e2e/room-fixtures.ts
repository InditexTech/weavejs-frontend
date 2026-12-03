// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { test as base, expect, type Page } from "@playwright/test";
import * as Y from "yjs";

export { expect };

/**
 * Opens a room of the showcase (`/rooms/:id`) with no backend.
 *
 * A room only finishes loading when three things answer: the REST calls, the
 * realtime socket (Azure Web PubSub) and the Yjs sync over it. Each one is
 * faked here, so the real page loads offline with a document of our own:
 *
 *  - `page.route` answers the REST calls the page reads;
 *  - `page.routeWebSocket` stands in for the socket, with a small in-memory
 *    Yjs server that answers the sync of the client;
 *  - the document is seeded with the shapes the test asks for.
 */

export const ROOM_ID = "3f9c2a7e-41d8-4b6e-9a10-5e7d2c8b1f04";
export const ROOM_NAME = "Spring campaign moodboard";
export const PAGE_ID = "pg-0001";

const SOCKET_URL = "wss://mock.local";

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

export type SeedNode = {
  key: string;
  type: string;
  props: { id: string; nodeType: string; [key: string]: Json };
};

export const rectangle = (
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
  fill: string,
): SeedNode => ({
  key: id,
  type: "rectangle",
  props: {
    id,
    nodeType: "rectangle",
    x,
    y,
    width,
    height,
    fill,
    stroke: "#000000",
    strokeWidth: 0,
    rotation: 0,
    opacity: 1,
  },
});

export const text = (
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
  value: string,
  fontSize = 44,
  extra: Record<string, Json> = {},
): SeedNode => ({
  key: id,
  type: "text",
  props: {
    id,
    nodeType: "text",
    text: value,
    x,
    y,
    width,
    height,
    fontSize,
    fontFamily: "Inter",
    fill: "#111111",
    rotation: 0,
    opacity: 1,
    layout: "auto",
    align: "left",
    verticalAlign: "top",
    lineHeight: 1,
    ...extra,
  },
});

// a pixel, so that an image has something to draw with no network
const PIXEL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

export const image = (
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
  extra: Record<string, Json> = {},
): SeedNode => ({
  key: id,
  type: "image",
  props: {
    id,
    nodeType: "image",
    x,
    y,
    width,
    height,
    rotation: 0,
    opacity: 1,
    imageId: id,
    imageURL: PIXEL,
    imageWidth: width,
    imageHeight: height,
    imageInfo: { width, height },
    uncroppedImage: { width, height },
    ...extra,
  },
});

/** A card of three shapes and a title, in the lower right of the page. */
export const DEFAULT_NODES: SeedNode[] = [
  rectangle("r1", 300, 250, 900, 500, "#e8e3da"),
  rectangle("r2", 400, 350, 300, 300, "#3d3fa5"),
  rectangle("r3", 760, 520, 340, 130, "#2a9d8f"),
  text("t1", 760, 360, 340, 60, "Spring edit"),
];

const toYjs = (value: Json): unknown => {
  if (Array.isArray(value)) {
    const array = new Y.Array();
    array.push(value.map(toYjs));
    return array;
  }
  if (value && typeof value === "object") {
    const map = new Y.Map();
    for (const [key, item] of Object.entries(value)) map.set(key, toYjs(item));
    return map;
  }
  return value;
};

const layer = (id: string, children: SeedNode[] = []) => ({
  key: id,
  type: "layer",
  props: { id, nodeType: "layer", children },
});

/** The document of a page: the stage, its layers and the shapes in the main one. */
export function seedDocument(nodes: SeedNode[]) {
  const doc = new Y.Doc();
  doc.transact(() => {
    const root = doc.getMap("weave");
    root.set("key", "stage");
    root.set("type", "stage");
    root.set(
      "props",
      toYjs({
        id: "stage",
        children: [
          layer("gridLayer"),
          layer("mainLayer", nodes),
          layer("selectionLayer"),
          layer("usersPointersLayer"),
          layer("utilityLayer"),
        ],
      }),
    );
  });
  return doc;
}

// The sync messages are lib0 varints followed by byte arrays.
const writeVarUint = (out: number[], value: number) => {
  let rest = value;
  while (rest > 0x7f) {
    out.push(0x80 | (rest & 0x7f));
    rest = Math.floor(rest / 128);
  }
  out.push(rest);
};

const readVarUint = (bytes: Uint8Array, cursor: { at: number }) => {
  let value = 0;
  let scale = 1;
  let byte: number;
  do {
    byte = bytes[cursor.at++];
    value += (byte & 0x7f) * scale;
    scale *= 128;
  } while (byte & 0x80);
  return value;
};

const MESSAGE_SYNC = 0;
const SYNC_STEP_1 = 0;
const SYNC_STEP_2 = 1;

async function mockSocket(page: Page, doc: Y.Doc) {
  await page.routeWebSocket(/mock\.local/, (socket) => {
    socket.onMessage((raw) => {
      let message: {
        type?: string;
        group?: string;
        data?: { c?: string; f?: string };
      };
      try {
        message = JSON.parse(raw.toString());
      } catch {
        return;
      }
      if (message.type !== "sendToGroup" || !message.data?.c) return;

      const bytes = new Uint8Array(Buffer.from(message.data.c, "base64"));
      const cursor = { at: 0 };
      if (readVarUint(bytes, cursor) !== MESSAGE_SYNC) return;
      const kind = readVarUint(bytes, cursor);
      const length = readVarUint(bytes, cursor);
      const payload = bytes.subarray(cursor.at, cursor.at + length);

      if (kind === SYNC_STEP_1) {
        const state = Y.encodeStateAsUpdate(doc, payload);
        const head: number[] = [MESSAGE_SYNC, SYNC_STEP_2];
        writeVarUint(head, state.length);
        const frame = Buffer.concat([Buffer.from(head), Buffer.from(state)]);
        socket.send(
          JSON.stringify({
            type: "message",
            from: "group",
            group: message.group,
            data: { t: message.data.f, c: frame.toString("base64") },
          }),
        );
        return;
      }
      try {
        Y.applyUpdate(doc, payload);
      } catch {
        // an update the server cannot read is not worth failing the page for
      }
    });
  });
}

async function mockBackend(page: Page, doc: Y.Doc) {
  const now = new Date().toISOString();
  const pageElement = (index: number, id: string, name: string) => ({
    pageId: id,
    name,
    index,
    roomId: ROOM_ID,
    status: "active",
  });

  await page.route("**/weavebff/**", (route) => {
    const { pathname } = new URL(route.request().url());
    const json = (body: unknown, status = 200) =>
      route.fulfill({ status, json: body });

    if (pathname.endsWith("/auth/get-session")) {
      return json({
        session: {
          id: "session-1",
          userId: "user-1",
          token: "token",
          expiresAt: new Date(Date.now() + 864e5).toISOString(),
          createdAt: now,
          updatedAt: now,
        },
        user: {
          id: "user-1",
          name: "Ana Torres",
          email: "ana.torres@example.com",
          emailVerified: true,
          image: null,
          createdAt: now,
          updatedAt: now,
        },
      });
    }
    if (/\/bus\//.test(pathname)) return json({ url: `${SOCKET_URL}/bus` });
    if (pathname.endsWith("/connect")) return json({ url: `${SOCKET_URL}/ws` });
    if (pathname.endsWith(`/api/v1/rooms/${ROOM_ID}`)) {
      return json({
        room: {
          roomId: ROOM_ID,
          name: ROOM_NAME,
          status: "active",
          kind: "showcase",
          createdAt: now,
          updatedAt: now,
          ownerId: "user-1",
        },
        roomUser: { role: "owner" },
      });
    }
    if (/\/rooms\/[^/]+\/pages$/.test(pathname)) {
      return json({
        items: [
          pageElement(1, PAGE_ID, "Cover"),
          pageElement(2, "pg-0002", "Layouts"),
        ],
        total: 2,
      });
    }
    if (/\/pages\/\d+\/index$/.test(pathname)) {
      return json(pageElement(1, PAGE_ID, "Cover"));
    }
    if (/\/pages\/[^/]+\/image-fallback$/.test(pathname)) return json({});
    if (/\/rooms\/[^/]+\/pages\/[^/]+$/.test(pathname)) {
      return json(pageElement(1, PAGE_ID, "Cover"));
    }
    if (pathname.endsWith(`/weavejs/rooms/${PAGE_ID}`)) {
      return route.fulfill({
        body: Buffer.from(Y.encodeStateAsUpdate(doc)),
        contentType: "application/octet-stream",
      });
    }
    if (/\/(images|videos|templates|threads)/.test(pathname)) {
      return json({ items: [], total: 0, images: [], videos: [] });
    }
    return json({}, 404);
  });
}

type RoomFixtures = {
  /**
   * The shapes on the page. They are in an object because `test.use` would
   * read a list of them as the values of the fixture, not as one value.
   */
  scene: { nodes: SeedNode[] };
  /** What the session of the browser holds when the room opens, such as the AI chat being on. */
  initialSession: Record<string, string>;
  /** The page of a room that has loaded, the loader gone. */
  room: Page;
};

export const test = base.extend<RoomFixtures>({
  scene: [{ nodes: DEFAULT_NODES }, { option: true }],
  initialSession: [{}, { option: true }],
  room: async ({ page, scene, initialSession }, provide) => {
    await page.addInitScript((entries) => {
      for (const [key, value] of Object.entries(entries)) {
        window.sessionStorage.setItem(key, value);
      }
    }, initialSession);
    const doc = seedDocument(scene.nodes);
    await mockBackend(page, doc);
    await mockSocket(page, doc);
    await page.goto(`/rooms/${ROOM_ID}`);
    // The loader plays for a while and then leaves; wait for it to be there
    // first, or "gone" would be true before the page has rendered anything.
    const loader = page.locator("#room-loader-animation");
    await loader.waitFor({ state: "attached", timeout: 30_000 });
    await loader.waitFor({ state: "detached", timeout: 45_000 });
    await provide(page);
  },
});
