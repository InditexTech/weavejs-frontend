// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type {
  Weave,
  WeaveExportThumbnailOptions,
} from "@inditextech/weave-sdk";

/** The picture of a page, as WebP, or JPEG where the browser cannot write it. */
export const exportPageThumbnail = async (
  instance: Weave,
  area: Exclude<WeaveExportThumbnailOptions["area"], string | undefined>,
  timeoutMs?: number,
) => {
  const take = async (mimeType: string) =>
    (
      await instance.exportThumbnail({
        area,
        maxWidth: 1152,
        mimeType,
        quality: 0.85,
        backgroundColor: "#ffffff",
        ...(timeoutMs !== undefined && { timeoutMs }),
      })
    )?.blob;

  const webp = await take("image/webp");
  // an unsupported type gives a PNG instead of failing
  return webp && webp.type !== "image/webp" ? take("image/jpeg") : webp;
};
