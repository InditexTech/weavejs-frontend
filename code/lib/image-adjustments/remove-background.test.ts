// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Weave } from "@inditextech/weave-sdk";
import { removeImageBackground } from "./remove-background";

let status = "completed";

const post = vi.fn<(...args: unknown[]) => Promise<{ jobId: string }>>(
  async () => ({ jobId: "job-1" }),
);

vi.mock("@/api/v2/post-remove-background", () => ({
  postRemoveBackground: (...args: unknown[]) => post(...args),
}));
vi.mock("@/api/v2/get-task", () => ({
  getTask: async () => ({ status, metadata: { newImageId: "cut" } }),
}));

let attrs: Record<string, unknown>;
const updateNode = vi.fn(({ props }) => {
  attrs = props;
});
const instance = {
  getStage: () => ({ findOne: () => ({ getAttrs: () => attrs }) }),
  getNodeHandler: () => ({
    saveImageFallback: vi.fn(),
    serialize: () => ({ key: "n1", type: "image", props: { ...attrs } }),
  }),
  updateNode,
} as unknown as Weave;

const run = async () => {
  const result = removeImageBackground({
    instance,
    nodeId: "n1",
    roomId: "room",
    userId: "user",
    clientId: "client",
  });
  result.catch(() => {});
  await vi.advanceTimersByTimeAsync(5000);
  return result;
};

describe("remove background", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    status = "completed";
    attrs = {
      id: "n1",
      nodeType: "image",
      imageURL: "/old",
      imageId: "old",
      flipX: true,
      adjustments: { negate: true },
      originalImageURL: "/first",
    };
    vi.stubGlobal("fetch", async () => new Response("x"));
    vi.stubGlobal("createImageBitmap", async () => ({
      width: 1,
      height: 1,
      close: () => {},
    }));
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue(
      "data:image/png;base64,AAAA",
    );
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it("puts the result on the image, keeping the flip", async () => {
    await expect(run()).resolves.toMatchObject({ status: "applied" });

    expect(attrs.imageId).toBe("cut");
    expect(attrs.imageURL).toContain("/rooms/room/images/cut");
    expect(attrs.flipX).toBe(true);
    expect(attrs).not.toHaveProperty("adjustments");
    expect(attrs).not.toHaveProperty("originalImageURL");
  });

  it("sends only the id of a picture stored in the room", async () => {
    attrs.imageURL = "/api/weavejs/rooms/room/images/stored";

    await run();

    expect(post).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith("user", "client", "room", "stored");
  });

  it("sends the picture when the server has no file for it", async () => {
    attrs.imageURL = "/api/weavejs/rooms/room/images/stored";
    post.mockRejectedValueOnce(new Error("gone", { cause: 404 }));

    await run();

    expect(post).toHaveBeenLastCalledWith(
      "user",
      "client",
      "room",
      expect.any(String),
      { dataBase64: "AAAA", contentType: "image/png" },
    );
  });

  it("leaves the image alone when the job fails", async () => {
    status = "failed";

    await expect(run()).rejects.toThrow();
    expect(updateNode).not.toHaveBeenCalled();
  });
});
