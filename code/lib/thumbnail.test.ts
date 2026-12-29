// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { Weave } from "@inditextech/weave-sdk";
import { describe, expect, it, vi } from "vitest";
import { exportPageThumbnail } from "./thumbnail";

const AREA = { x: 0, y: 0, width: 100, height: 50 };

const instanceWriting = (supported: string[]) => {
  const exportThumbnail = vi.fn(async ({ mimeType }) => ({
    blob: new Blob([], {
      type: supported.includes(mimeType) ? mimeType : "image/png",
    }),
  }));
  return { exportThumbnail } as unknown as Weave;
};

describe("exportPageThumbnail", () => {
  it("takes it as WebP", async () => {
    const blob = await exportPageThumbnail(
      instanceWriting(["image/webp"]),
      AREA,
    );

    expect(blob?.type).toBe("image/webp");
  });

  it("takes JPEG where WebP cannot be written", async () => {
    const blob = await exportPageThumbnail(
      instanceWriting(["image/jpeg"]),
      AREA,
    );

    expect(blob?.type).toBe("image/jpeg");
  });
});
