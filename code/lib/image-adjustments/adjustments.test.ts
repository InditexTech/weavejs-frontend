// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Weave } from "@inditextech/weave-sdk";
import {
  applyAdjustments,
  resetAdjustments,
  sameAdjustments,
  withDefaults,
} from "./adjustments";

type Attrs = Record<string, unknown>;

let attrs: Attrs | undefined;
const updateNode = vi.fn(({ props }: { props: Attrs }) => {
  attrs = { ...props };
});
const renderAdjustedImage = vi.fn(
  async () => new Blob(["x"], { type: "image/jpeg" }),
);

const node = {
  getAttrs: () => attrs,
  x: () => 0,
  width: () => 10,
  scaleX: () => 1,
};
const addNode = vi.fn<(state: { props: Attrs }) => void>();
const instance = {
  getStage: () => ({ findOne: () => (attrs ? node : undefined) }),
  getNodeHandler: () => ({
    renderAdjustedImage,
    saveImageFallback: vi.fn(),
    serialize: () => ({ key: "n1", type: "image", props: { ...attrs } }),
  }),
  updateNode,
  addNode,
  getStore: () => ({ getState: () => ({}) }),
  addEventListener: vi.fn(),
} as unknown as Weave;

const upload = vi.fn(async () => ({ imageId: "v1", imageURL: "/v1" }));
const brighter = withDefaults({ brightness: 10 });
const apply = (values = brighter) =>
  applyAdjustments({ instance, nodeId: "n1", values, upload });

describe("image adjustments", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    attrs = { id: "n1", nodeType: "image", imageId: "o1", imageURL: "/o1" };
  });

  it("uploads a version of the original and swaps it in one update", async () => {
    await expect(apply()).resolves.toMatchObject({ status: "applied" });

    expect(upload).toHaveBeenCalledWith(
      expect.any(String),
      expect.any(File),
      "o1",
    );
    expect(updateNode).toHaveBeenCalledTimes(1);
    expect(attrs).toMatchObject({
      imageId: "v1",
      imageURL: "/v1",
      originalImageId: "o1",
      originalImageURL: "/o1",
      adjustments: brighter,
    });
  });

  it("keeps the first original when applied again", async () => {
    Object.assign(attrs!, {
      imageId: "v0",
      imageURL: "/v0",
      originalImageId: "o1",
      originalImageURL: "/o1",
    });

    await apply();

    expect(upload).toHaveBeenCalledWith(
      expect.any(String),
      expect.any(File),
      "o1",
    );
    expect(attrs).toMatchObject({ originalImageURL: "/o1" });
  });

  it("leaves the room unchanged when the upload fails", async () => {
    upload.mockRejectedValueOnce(new Error("500"));

    await expect(apply()).rejects.toThrow("500");
    expect(updateNode).not.toHaveBeenCalled();
  });

  it("makes a copy an image of its own, leaving this one as it is", async () => {
    Object.assign(attrs!, {
      originalImageId: "o0",
      originalImageURL: "/o0",
      adjustments: { negate: true },
    });
    const before = { ...attrs };

    await applyAdjustments({
      instance,
      nodeId: "n1",
      values: brighter,
      upload,
      copy: true,
    });

    expect(upload).toHaveBeenCalledWith(
      expect.any(String),
      expect.any(File),
      undefined,
    );
    const { props } = addNode.mock.calls[0][0];
    expect(props).toMatchObject({ imageId: "v1", imageURL: "/v1" });
    expect(props).not.toHaveProperty("adjustments");
    expect(props).not.toHaveProperty("originalImageId");
    expect(props).not.toHaveProperty("originalImageURL");
    expect(attrs).toEqual(before);
  });

  it("discards the result when the element is removed meanwhile", async () => {
    upload.mockImplementationOnce(async () => {
      attrs = undefined;
      return { imageId: "v1", imageURL: "/v1" };
    });

    await expect(apply()).resolves.toEqual({ status: "discarded" });
    expect(updateNode).not.toHaveBeenCalled();
  });

  it("discards the result when the picture is replaced meanwhile", async () => {
    upload.mockImplementationOnce(async () => {
      attrs!.imageURL = "/other";
      return { imageId: "v1", imageURL: "/v1" };
    });

    await expect(apply()).resolves.toEqual({ status: "discarded" });
    expect(updateNode).not.toHaveBeenCalled();
  });

  it("resets without uploading when the values are neutral", async () => {
    await apply();
    upload.mockClear();

    await expect(apply(withDefaults())).resolves.toEqual({ status: "reset" });
    expect(upload).not.toHaveBeenCalled();
    expect(attrs).toEqual({
      id: "n1",
      nodeType: "image",
      imageId: "o1",
      imageURL: "/o1",
      listening: true,
    });
  });

  it("does nothing to reset an image never adjusted", () => {
    expect(resetAdjustments(instance, "n1")).toBe(false);
    expect(updateNode).not.toHaveBeenCalled();
  });

  it("compares values ignoring what is left neutral", () => {
    expect(sameAdjustments(undefined, withDefaults())).toBe(true);
    expect(
      sameAdjustments(
        { recolor: { type: "tint", color: "#AABBCC" } },
        { recolor: { type: "tint", color: "#aabbcc" } },
      ),
    ).toBe(true);
    expect(sameAdjustments({ recolor: { type: "sepia" } }, {})).toBe(false);
    expect(sameAdjustments({ negate: true }, {})).toBe(false);
    expect(sameAdjustments({ negate: false }, {})).toBe(true);
  });
});
