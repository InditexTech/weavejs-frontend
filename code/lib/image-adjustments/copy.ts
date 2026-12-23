// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { Weave, WeaveNode } from "@inditextech/weave-sdk";
import {
  WEAVE_IMAGE_ADJUSTMENT_PROPS,
  WeaveNodesSelectionPlugin,
} from "@inditextech/weave-sdk";
import type {
  WeaveElementInstance,
  WeaveStateElement,
} from "@inditextech/weave-types";
import type Konva from "konva";
import { v4 as uuidv4 } from "uuid";

const COPY_GAP = 24;

const findParentKey = (
  node: WeaveStateElement,
  key: string,
): string | undefined => {
  for (const child of node.props?.children ?? []) {
    if (child.key === key) return node.key;
    const found = findParentKey(child, key);
    if (found) return found;
  }
  return undefined;
};

// listening is turned off while the image is being worked on, and saving that
// would leave the image impossible to hover or select
export const keepSelectable = (props: Record<string, unknown>) => {
  if (!props.locked) props.listening = true;
};

/**
 * Adds a second element beside the image, with the changes `change` makes to
 * its properties, and selects it. It is one undo step.
 */
export const addImageCopy = (
  instance: Weave,
  node: Konva.Group,
  change: (props: Record<string, unknown>) => void,
) => {
  const state = instance
    .getNodeHandler<WeaveNode>(node.getAttrs().nodeType)
    ?.serialize(node as WeaveElementInstance) as WeaveStateElement | undefined;
  if (!state) return undefined;

  const id = uuidv4();
  const props: Record<string, unknown> = {
    ...state.props,
    id,
    x: (node.x() ?? 0) + node.width() * node.scaleX() + COPY_GAP,
  };
  // a copy starts clean: no original to go back to and no settings of its own
  for (const key of WEAVE_IMAGE_ADJUSTMENT_PROPS) delete props[key];
  delete props.transactionId;
  delete props.zIndex;
  change(props);
  keepSelectable(props);

  const root = instance.getStore().getState().weave as
    WeaveStateElement | undefined;
  const parentId = root
    ? (findParentKey(root, node.getAttrs().id ?? "") ?? "mainLayer")
    : "mainLayer";

  const select = (rendered: WeaveElementInstance) => {
    if (rendered.getAttrs().id !== id) return;

    instance.removeEventListener("onNodeRenderedAdded", select);
    instance
      .getPlugin<WeaveNodesSelectionPlugin>("nodesSelection")
      ?.setSelectedNodes([rendered]);
  };
  instance.addEventListener("onNodeRenderedAdded", select);
  instance.addNode({ ...state, key: id, props } as WeaveStateElement, parentId);

  return id;
};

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
  addImageCopy(instance, node, (props) => {
    props[prop] = !props[prop];
  });
};
