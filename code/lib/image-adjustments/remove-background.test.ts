// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Weave } from "@inditextech/weave-sdk";
import { removeImageBackground } from "./remove-background";

let status = "completed";

vi.mock("@/api/v2/post-remove-background", () => ({
  postRemoveBackground: async () => ({ jobId: "job-1" }),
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
      // as the overlay leaves it while the server works
      listening: false,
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
    expect(attrs.listening).toBe(true);
    expect(attrs).not.toHaveProperty("adjustments");
    expect(attrs).not.toHaveProperty("originalImageURL");
  });

  it("leaves the image alone when the job fails", async () => {
    status = "failed";

    await expect(run()).rejects.toThrow();
    expect(updateNode).not.toHaveBeenCalled();
  });
});
