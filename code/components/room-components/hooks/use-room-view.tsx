// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { changeGuides } from "./guides-preference";
import React from "react";
import { useWeave } from "@inditextech/weave-react";
import {
  WeaveStageGridDotType,
  WeaveStageGridPlugin,
  WeaveStageGridSpacingMode,
  WeaveStageGridType,
  WeaveUsersPointersPlugin,
  WEAVE_NODES_SNAPPING_PLUGIN_KEY,
  WeaveNodesSnappingPlugin,
} from "@inditextech/weave-sdk";
import { BackgroundColor, useCollaborationRoom } from "@/store/store";
import {
  getSessionConfig,
  setSessionConfig,
} from "@/components/utils/session-config";
import { EXPORT_AREA_REFERENCE_PLUGIN_KEY } from "@/components/plugins/export-area-reference/constants";

/**
 * What of the canvas is shown (the grid, the rulers, the pointers of the others, the
 * comments, the area of the page, the background) and how to change it. Every
 * change is kept for the room, in this browser.
 */
import { setStaticGuidesAlways } from "@/lib/static-guides";
import { toggleAllGuides } from "./toggle-all-guides";

export function useRoomView() {
  const instance = useWeave((state) => state.instance);

  const roomInfo = useCollaborationRoom((state) => state.roomInfo.data);
  const gridEnabled = useCollaborationRoom((state) => state.grid.enabled);
  const gridType = useCollaborationRoom((state) => state.grid.type);
  const gridDotsKind = useCollaborationRoom((state) => state.grid.dots.kind);
  const backgroundColor = useCollaborationRoom(
    (state) => state.backgroundColor,
  );
  const usersPointersVisible = useCollaborationRoom(
    (state) => state.ui.usersPointers.visible,
  );
  const commentsVisible = useCollaborationRoom(
    (state) => state.ui.comments.visible,
  );
  const referenceAreaVisible = useCollaborationRoom(
    (state) => state.ui.referenceArea.visible,
  );

  const staticGuidesAlways = useCollaborationRoom(
    (state) => state.ui.staticGuides.always,
  );
  const setUIStaticGuidesAlways = useCollaborationRoom(
    (state) => state.setUIStaticGuidesAlways,
  );
  const rulersVisible = useCollaborationRoom(
    (state) => state.ui.rulers.visible,
  );

  const setUIRulersVisible = useCollaborationRoom(
    (state) => state.setUIRulersVisible,
  );
  const setGridEnabled = useCollaborationRoom((state) => state.setGridEnabled);
  const setGridType = useCollaborationRoom((state) => state.setGridType);
  const gridSpacingMode = useCollaborationRoom(
    (state) => state.grid.spacingMode,
  );
  const gridSize = useCollaborationRoom((state) => state.grid.size);
  const setGridSpacingMode = useCollaborationRoom(
    (state) => state.setGridSpacingMode,
  );
  const setGridSize = useCollaborationRoom((state) => state.setGridSize);
  const setGridDotsKind = useCollaborationRoom(
    (state) => state.setGridDotsKind,
  );
  const setBackgroundColor = useCollaborationRoom(
    (state) => state.setBackgroundColor,
  );
  const setUIUsersPointersVisible = useCollaborationRoom(
    (state) => state.setUIUsersPointersVisible,
  );
  const setUICommentsVisible = useCollaborationRoom(
    (state) => state.setUICommentsVisible,
  );
  const setUIReferenceAreaVisible = useCollaborationRoom(
    (state) => state.setUIReferenceAreaVisible,
  );

  const [guidesVisible, setGuidesVisible] = React.useState(false);

  const roomId = roomInfo?.room.roomId;

  const getGuidesManager = React.useCallback(
    () =>
      instance
        ?.getPlugin<WeaveNodesSnappingPlugin>(WEAVE_NODES_SNAPPING_PLUGIN_KEY)
        ?.getGuidesManager(),
    [instance],
  );

  const remember = React.useCallback(
    (change: (config: ReturnType<typeof getSessionConfig>) => void) => {
      if (!roomId) return;
      const config = getSessionConfig(roomId);
      change(config);
      setSessionConfig(roomId, config);
    },
    [roomId],
  );

  // The store follows the plugins when the instance comes up.
  React.useEffect(() => {
    if (instance) {
      setGridEnabled(instance.isPluginEnabled("stageGrid"));
    }
  }, [instance, setGridEnabled]);

  React.useEffect(() => {
    if (instance) {
      const stageGridPlugin = instance.getPlugin(
        "stageGrid",
      ) as WeaveStageGridPlugin;
      setGridType(stageGridPlugin?.getType());
    }
  }, [instance, setGridType]);

  // Guides count as visible while any container shows its own.
  React.useEffect(() => {
    if (!instance) return;
    const sync = () => {
      setGuidesVisible(
        Object.values(
          getGuidesManager()?.getAllCustomGuidesVisible() ?? {},
        ).some(Boolean),
      );
    };
    sync();
    instance.addEventListener("snappingManager:onInitialized", sync);
    instance.addEventListener("snappingManager:onCustomGuidesChange", sync);
    return () => {
      instance.removeEventListener("snappingManager:onInitialized", sync);
      instance.removeEventListener(
        "snappingManager:onCustomGuidesChange",
        sync,
      );
    };
  }, [instance, getGuidesManager]);

  const toggleGuides = React.useCallback(() => {
    const manager = getGuidesManager();
    if (!manager) return;
    if (instance) {
      changeGuides(manager, () => toggleAllGuides(instance, manager));
    }
  }, [instance, getGuidesManager]);

  const toggleUsersPointers = React.useCallback(() => {
    if (!instance || !roomId) return;
    const visible = !usersPointersVisible;
    remember((config) => {
      config.ui.usersPointers.visible = visible;
    });
    setUIUsersPointersVisible(visible);
    const plugin =
      instance.getPlugin<WeaveUsersPointersPlugin>("usersPointers");
    if (visible) plugin?.enable();
    else plugin?.disable();
  }, [
    instance,
    roomId,
    usersPointersVisible,
    remember,
    setUIUsersPointersVisible,
  ]);

  const toggleComments = React.useCallback(() => {
    if (!instance || !roomId) return;
    const visible = !commentsVisible;
    remember((config) => {
      config.ui.comments.visible = visible;
    });
    setUICommentsVisible(visible);
    if (visible) instance.enablePlugin("commentsRenderer");
    else instance.disablePlugin("commentsRenderer");
  }, [instance, roomId, commentsVisible, remember, setUICommentsVisible]);

  const toggleReferenceArea = React.useCallback(() => {
    if (!instance || !roomId) return;
    const visible = !referenceAreaVisible;
    remember((config) => {
      config.ui.referenceArea.visible = visible;
    });
    setUIReferenceAreaVisible(visible);
    if (visible) instance.enablePlugin(EXPORT_AREA_REFERENCE_PLUGIN_KEY);
    else instance.disablePlugin(EXPORT_AREA_REFERENCE_PLUGIN_KEY);
  }, [
    instance,
    roomId,
    referenceAreaVisible,
    remember,
    setUIReferenceAreaVisible,
  ]);

  const toggleRulers = React.useCallback(() => {
    if (!instance || !roomId) return;
    const visible = !rulersVisible;
    remember((config) => {
      config.ui.rulers.visible = visible;
    });
    setUIRulersVisible(visible);
    if (visible) instance.enablePlugin("stageRulers");
    else instance.disablePlugin("stageRulers");
  }, [instance, roomId, rulersVisible, remember, setUIRulersVisible]);

  const toggleStaticGuides = React.useCallback(() => {
    if (!instance || !roomId) return;
    const always = !staticGuidesAlways;
    remember((config) => {
      config.ui.staticGuides.always = always;
    });
    setUIStaticGuidesAlways(always);
    setStaticGuidesAlways(instance, always);
  }, [instance, roomId, staticGuidesAlways, remember, setUIStaticGuidesAlways]);

  const toggleGrid = React.useCallback(() => {
    if (!instance || !roomId) return;
    const enabled = !gridEnabled;
    remember((config) => {
      config.grid.enabled = enabled;
    });
    setGridEnabled(enabled);
    if (enabled) instance.enablePlugin("stageGrid");
    else instance.disablePlugin("stageGrid");
  }, [instance, roomId, gridEnabled, remember, setGridEnabled]);

  const changeGridType = React.useCallback(
    (type: WeaveStageGridType) => {
      if (!instance || !roomId) return;
      (instance.getPlugin("stageGrid") as WeaveStageGridPlugin)?.setType(type);
      setGridType(type);
      remember((config) => {
        config.grid.type = type;
      });
    },
    [instance, roomId, remember, setGridType],
  );

  const changeGridDotsKind = React.useCallback(
    (kind: WeaveStageGridDotType) => {
      if (!instance || !roomId) return;
      (instance.getPlugin("stageGrid") as WeaveStageGridPlugin)?.setDotsType(
        kind,
      );
      setGridDotsKind(kind);
      remember((config) => {
        config.grid.dotsKind = kind;
      });
    },
    [instance, roomId, remember, setGridDotsKind],
  );

  const changeGridSpacingMode = React.useCallback(
    (mode: WeaveStageGridSpacingMode) => {
      if (!instance || !roomId) return;
      (instance.getPlugin("stageGrid") as WeaveStageGridPlugin)?.setSpacingMode(
        mode,
      );
      setGridSpacingMode(mode);
      remember((config) => {
        config.grid.spacingMode = mode;
      });
    },
    [instance, roomId, remember, setGridSpacingMode],
  );

  const changeGridSize = React.useCallback(
    (size: number) => {
      if (!instance || !roomId) return;
      (instance.getPlugin("stageGrid") as WeaveStageGridPlugin)?.setGridSize(
        size,
      );
      setGridSize(size);
      remember((config) => {
        config.grid.size = size;
      });
    },
    [instance, roomId, remember, setGridSize],
  );

  const changeBackgroundColor = React.useCallback(
    (color: BackgroundColor) => {
      if (!instance || !roomId) return;
      setBackgroundColor(color);
      remember((config) => {
        config.backgroundColor = color;
      });
    },
    [instance, roomId, remember, setBackgroundColor],
  );

  return {
    gridEnabled,
    gridType,
    gridDotsKind,
    gridSpacingMode,
    gridSize,
    backgroundColor,
    usersPointersVisible,
    commentsVisible,
    referenceAreaVisible,
    guidesVisible,
    rulersVisible,
    toggleRulers,
    staticGuidesAlways,
    toggleStaticGuides,
    toggleGuides,
    toggleUsersPointers,
    toggleComments,
    toggleReferenceArea,
    toggleGrid,
    changeGridType,
    changeGridDotsKind,
    changeGridSpacingMode,
    changeGridSize,
    changeBackgroundColor,
  };
}
