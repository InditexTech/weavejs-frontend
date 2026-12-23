// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import type { WeaveStateElement } from "@inditextech/weave-types";
import { getImageUsage, isImageProtected, listedImages } from "./library";

const images = [
  { imageId: "original", parentImageId: null },
  { imageId: "first", parentImageId: "original" },
  { imageId: "second", parentImageId: "original" },
];

const page = (...props: Record<string, string>[]) =>
  getImageUsage(
    props.map(
      (p) => ({ key: "n", type: "image", props: p }) as never,
    ) as WeaveStateElement[],
  );

const ids = (list: typeof images) => list.map((image) => image.imageId);

describe("images library versions", () => {
  it("lists the original and the version in use", () => {
    const usage = page({ imageId: "second", originalImageId: "original" });

    expect(ids(listedImages(images, usage))).toEqual(["original", "second"]);
  });

  it("lists only the original after a reset", () => {
    const usage = page({ imageId: "original" });

    expect(ids(listedImages(images, usage))).toEqual(["original"]);
  });

  it("protects an original whose version is in use", () => {
    const usage = page({ imageId: "second", originalImageId: "original" });

    expect(isImageProtected("original", usage)).toBe(true);
    expect(isImageProtected("first", usage)).toBe(false);
  });
});
