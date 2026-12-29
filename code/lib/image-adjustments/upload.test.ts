// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it, vi } from "vitest";
import { uploadTo } from "./upload";

const postImage = vi.fn<(...args: unknown[]) => Promise<object>>();
vi.mock("@/api/v2/post-image", () => ({
  postImage: (...args: unknown[]) => postImage(...args),
}));

const file = new File(["x"], "a.png");

describe("uploading an adjusted image", () => {
  it("uploads it on its own when the parent is not in the room", async () => {
    postImage
      .mockRejectedValueOnce(new Error("400", { cause: 400 }))
      .mockResolvedValueOnce({ image: { roomId: "room", imageId: "v1" } });

    await expect(uploadTo("room")("v1", file, "elsewhere")).resolves.toEqual(
      expect.objectContaining({ imageId: "v1" }),
    );
    expect(postImage).toHaveBeenLastCalledWith("room", "v1", file);
  });

  it("fails on any other error", async () => {
    postImage.mockRejectedValueOnce(new Error("500", { cause: 500 }));

    await expect(uploadTo("room")("v1", file, "parent")).rejects.toThrow("500");
  });
});
