// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useWeave } from "@inditextech/weave-react";
import {
  WEAVE_STORE_CONNECTION_STATUS,
  type WeaveStateElement,
} from "@inditextech/weave-types";
import { useCollaborationRoom } from "@/store/store";
import { getRefusal } from "@/lib/image-adjustments/refusal";
import { getAdjustTarget } from "@/lib/image-adjustments/adjustments";

export const ADJUSTABLE_NODE_TYPES = ["image", "image-with-title"];

export const findStateNode = (
  node: WeaveStateElement | undefined,
  key: string,
): WeaveStateElement | undefined => {
  if (!node) return undefined;
  if (node.key === key) return node;

  for (const child of node.props?.children ?? []) {
    const found = findStateNode(child, key);
    if (found) return found;
  }

  return undefined;
};

/** The element with that id, as it is in the shared state right now. */
export const useStateNode = (nodeId: string | undefined) => {
  const appState = useWeave((state) => state.appState);

  return React.useMemo(() => {
    if (!nodeId) return undefined;

    const layers: WeaveStateElement[] =
      (appState.weave?.props as { children?: WeaveStateElement[] } | undefined)
        ?.children ?? [];
    for (const layer of layers) {
      const found = findStateNode(layer, nodeId);
      if (found) return found;
    }

    return undefined;
  }, [appState, nodeId]);
};

const useLockedByOther = (nodeId: string | undefined) => {
  const instance = useWeave((state) => state.instance);
  const [locked, setLocked] = React.useState(false);

  React.useEffect(() => {
    if (!instance || !nodeId) {
      setLocked(false);
      return;
    }

    const check = () => {
      const lock = instance.getNodeMutexLock(nodeId);
      setLocked(!!lock && lock.user.id !== instance.getStore().getUser().id);
    };

    check();
    instance.addEventListener("onMutexLockChange", check);

    return () => {
      instance.removeEventListener("onMutexLockChange", check);
    };
  }, [instance, nodeId]);

  return locked;
};

// a GIF, too many pixels or a file that cannot be loaded
const useRefusal = (nodeId: string | undefined, url: string | undefined) => {
  const instance = useWeave((state) => state.instance);
  const [refusal, setRefusal] = React.useState<{
    url: string;
    reason: string;
  }>();

  React.useEffect(() => {
    if (!instance || !nodeId || !url) return;
    const imageNode = getAdjustTarget(instance, nodeId)?.imageNode;
    if (!imageNode) return;

    let active = true;
    getRefusal(instance, imageNode)
      .then((reason) => {
        if (active && reason) setRefusal({ url, reason });
      })
      .catch(console.error);

    return () => {
      active = false;
    };
  }, [instance, nodeId, url]);

  return refusal && refusal.url === url ? refusal.reason : undefined;
};

/** Why the image cannot be adjusted now, if it cannot. */
export const useAdjustAvailability = (nodeId: string | undefined) => {
  const connection = useWeave((state) => state.connection.status);
  const selected = useWeave((state) => state.selection.nodes.length);
  const workloads = useCollaborationRoom((state) => state.features.workloads);
  const node = useStateNode(nodeId);
  const lockedByOther = useLockedByOther(nodeId);
  const imageURL = node?.props.imageURL as string | undefined;
  const refusal = useRefusal(
    nodeId,
    (node?.props.originalImageURL as string | undefined) ?? imageURL,
  );

  const adjustable =
    workloads &&
    !!node &&
    ADJUSTABLE_NODE_TYPES.includes(node.props.nodeType ?? "") &&
    selected <= 1;

  let reason: string | undefined;
  if (connection !== WEAVE_STORE_CONNECTION_STATUS.CONNECTED) {
    reason = "Reconnect to the room to adjust this image";
  } else if (node?.props.locked) {
    reason = "Unlock the image to adjust it";
  } else if (lockedByOther) {
    reason = "Someone else is adjusting this image. Wait until they finish.";
  } else {
    reason = refusal;
  }

  return { adjustable, reason, node };
};
