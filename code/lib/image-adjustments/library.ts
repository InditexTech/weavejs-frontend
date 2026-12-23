// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { WeaveStateElement } from "@inditextech/weave-types";

/** The pictures the page uses, and the originals those were adjusted from. */
export const getImageUsage = (pageImages: WeaveStateElement[]) => {
  const used = new Set<string>();
  const originals = new Set<string>();

  for (const { props } of pageImages) {
    if (props.imageId) used.add(props.imageId as string);
    if (props.originalImageId) originals.add(props.originalImageId as string);
  }

  return { used, originals };
};

/** Originals, and the adjusted versions only while the page uses them. */
export const listedImages = <
  T extends { imageId: string; parentImageId?: string | null },
>(
  images: T[],
  { used }: { used: Set<string> },
) => images.filter((image) => !image.parentImageId || used.has(image.imageId));

export const isImageProtected = (
  imageId: string,
  { used, originals }: ReturnType<typeof getImageUsage>,
) => used.has(imageId) || originals.has(imageId);
