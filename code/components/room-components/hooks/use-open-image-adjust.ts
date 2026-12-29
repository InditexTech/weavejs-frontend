// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useWeave } from "@inditextech/weave-react";
import { WEAVE_IMAGE_CROP_END_TYPE } from "@inditextech/weave-sdk";
import { useCollaborationRoom } from "@/store/store";
import { SIDEBAR_ELEMENTS } from "@/lib/constants";
import { getAdjustTarget } from "@/lib/image-adjustments/adjustments";

/** Brings the Adjust section of an image into view, showing the properties if
 * they are hidden. */
export const useOpenImageAdjust = () => {
  const instance = useWeave((state) => state.instance);

  return React.useCallback(
    (nodeId: string) => {
      const room = useCollaborationRoom.getState();

      const imageNode = instance
        ? getAdjustTarget(instance, nodeId)?.imageNode
        : undefined;
      imageNode?.closeCrop?.(WEAVE_IMAGE_CROP_END_TYPE.CANCEL);

      room.setAdjustingNodeId(nodeId);
      room.setUiHidden(false);
      room.setMinimalUi(false);
      room.setShowRightSidebar(true);
      if (room.layoutMode !== "docked") {
        room.setSidebarActive(SIDEBAR_ELEMENTS.nodeProperties);
      }
    },
    [instance],
  );
};
