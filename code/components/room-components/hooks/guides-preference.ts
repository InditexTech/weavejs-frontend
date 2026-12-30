// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useWeave } from "@inditextech/weave-react";
import {
  WEAVE_NODES_SNAPPING_PLUGIN_KEY,
  type WeaveNodesSnappingPlugin,
} from "@inditextech/weave-sdk";
import { useCollaborationRoom } from "@/store/store";
import {
  getSessionConfig,
  setSessionConfig,
} from "@/components/utils/session-config";

type GuidesManager = ReturnType<WeaveNodesSnappingPlugin["getGuidesManager"]>;

const remember = (roomId: string, visible: boolean) => {
  const config = getSessionConfig(roomId);
  config.ui.guides.visible = visible;
  setSessionConfig(roomId, config);
};

/**
 * Shows or hides guides as the person asked, and keeps it for the room. Every
 * control of the guides goes through here.
 */
export function changeGuides(manager: GuidesManager, change: () => void) {
  const roomId = useCollaborationRoom.getState().roomInfo.data?.room.roomId;
  // kept as shown meanwhile, so that what is being shown is not hidden again
  if (roomId) remember(roomId, true);
  change();
  if (roomId) {
    const visibility = manager.getAllCustomGuidesVisible();
    remember(roomId, Object.values(visibility).some(Boolean));
  }
}

/**
 * The rulers show the guides of every container when they come up. When the
 * person left them hidden, hides each container's once; what is shown after
 * that stays.
 */
export function useKeepGuidesHidden() {
  const instance = useWeave((state) => state.instance);
  const status = useWeave((state) => state.status);
  const roomId = useCollaborationRoom(
    (state) => state.roomInfo.data?.room.roomId,
  );
  // turning the rulers on shows the guides again, so this starts over
  const rulersVisible = useCollaborationRoom(
    (state) => state.ui.rulers.visible,
  );

  React.useEffect(() => {
    if (!instance || !roomId || status !== "running") return;

    const hidden = new Set<string>();
    const hide = () => {
      if (getSessionConfig(roomId).ui.guides.visible) return;
      const manager = instance
        .getPlugin<WeaveNodesSnappingPlugin>(WEAVE_NODES_SNAPPING_PLUGIN_KEY)
        ?.getGuidesManager();
      const visibility = manager?.getAllCustomGuidesVisible() ?? {};

      for (const [containerId, visible] of Object.entries(visibility)) {
        if (!visible || hidden.has(containerId)) continue;
        hidden.add(containerId);
        manager?.setCustomGuidesVisible(containerId, false);
      }
    };

    hide();
    instance.addEventListener("snappingManager:onCustomGuidesChange", hide);
    return () => {
      instance.removeEventListener(
        "snappingManager:onCustomGuidesChange",
        hide,
      );
    };
  }, [instance, status, roomId, rulersVisible]);
}
