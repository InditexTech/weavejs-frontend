// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type {
  Weave,
  WeaveImageAdjustmentErrorCause,
  WeaveImageNode,
} from "@inditextech/weave-sdk";
import type Konva from "konva";

const MESSAGES: Partial<Record<WeaveImageAdjustmentErrorCause, string>> = {
  UnsupportedImageFormat: "Color adjustments don't work on animated images",
  ImageTooLarge: "This image is too large to adjust",
  ErrorLoadingImage: "The image could not be loaded",
};

/** Why the image cannot be adjusted, if the SDK says it cannot. */
export const getRefusal = async (instance: Weave, imageNode: Konva.Group) => {
  const result = await instance
    .getNodeHandler<WeaveImageNode>("image")
    ?.canAdjust(imageNode);
  if (!result || result.canAdjust) return undefined;

  return MESSAGES[result.reason] ?? "This image cannot be adjusted";
};
