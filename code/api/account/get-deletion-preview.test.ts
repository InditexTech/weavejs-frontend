// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DeletionPreviewError,
  deletionPreviewUrl,
  getDeletionPreview,
  toPreview,
} from "./get-deletion-preview";

const respond = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status });

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getDeletionPreview", () => {
  it("asks the backend with the cookies and reads the owned rooms", async () => {
    fetchMock.mockResolvedValue(
      respond(200, {
        count: 2,
        rooms: [
          { roomId: "r1", name: "Playground" },
          { roomId: "r2", name: "Board" },
        ],
      }),
    );
    const preview = await getDeletionPreview();
    expect(fetchMock).toHaveBeenCalledWith(deletionPreviewUrl(), {
      credentials: "include",
    });
    expect(preview).toEqual({
      count: 2,
      rooms: [
        { roomId: "r1", name: "Playground" },
        { roomId: "r2", name: "Board" },
      ],
    });
  });

  it("reads no rooms as an empty list", async () => {
    fetchMock.mockResolvedValue(respond(200, { count: 0, rooms: [] }));
    expect(await getDeletionPreview()).toEqual({ count: 0, rooms: [] });
  });

  it("fails with the status when the backend refuses", async () => {
    fetchMock.mockResolvedValue(respond(401, { error: "Unauthorized" }));
    await expect(getDeletionPreview()).rejects.toMatchObject({
      name: "DeletionPreviewError",
      status: 401,
    });
    await expect(getDeletionPreview()).rejects.toBeInstanceOf(
      DeletionPreviewError,
    );
  });
});

describe("toPreview", () => {
  it("keeps only entries that are rooms and counts those", () => {
    expect(
      toPreview({
        count: 5,
        rooms: [{ roomId: "r1", name: "A" }, { roomId: 1 }, null, "x"],
      }),
    ).toEqual({ count: 1, rooms: [{ roomId: "r1", name: "A" }] });
  });

  it("reads anything else as no rooms", () => {
    expect(toPreview(null)).toEqual({ count: 0, rooms: [] });
    expect(toPreview({ rooms: "nope" })).toEqual({ count: 0, rooms: [] });
  });
});
