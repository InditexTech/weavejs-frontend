// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  WEAVE_IMAGE_ADJUSTMENT_PROPS,
  type Weave,
} from "@inditextech/weave-sdk";
import type Konva from "konva";

export const COPY_GAP = 24;

/**
 * Adds a copy of the image beside it, with those properties changed (undefined
 * removes one), and selects it. It is one undo step.
 */
export const addImageCopy = (
  instance: Weave,
  node: Konva.Group,
  props: Record<string, unknown>,
) =>
  instance.duplicateNode(node.getAttrs().id ?? "", {
    offset: { x: node.width() * node.scaleX() + COPY_GAP, y: 0 },
    props: {
      // a copy starts clean: no original to go back to and no settings of its own
      ...Object.fromEntries(
        WEAVE_IMAGE_ADJUSTMENT_PROPS.map((key) => [key, undefined]),
      ),
      transactionId: undefined,
      ...props,
    },
  });

export const flipImage = (
  instance: Weave,
  node: Konva.Group,
  axis: "horizontal" | "vertical",
  copy: boolean,
) => {
  if (!copy) {
    instance.flipImage(node, { axis });
    return;
  }

  const prop = axis === "horizontal" ? "flipX" : "flipY";
  addImageCopy(instance, node, { [prop]: !node.getAttrs()[prop] });
};
