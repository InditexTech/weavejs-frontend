// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useKeepGuidesHidden } from "./guides-preference";
import { useKeepGuidesLocked } from "./guides-lock";
import { setStaticGuidesAlways } from "@/lib/static-guides";
import { getSessionConfig } from "@/components/utils/session-config";
import { useCollaborationRoom } from "@/store/store";
import { useWeave } from "@inditextech/weave-react";
import {
  WeaveStageGridPlugin,
  WeaveUsersPointersPlugin,
} from "@inditextech/weave-sdk";
import React from "react";
import { useIAChat } from "@/store/ia-chat";
import { EXPORT_AREA_REFERENCE_PLUGIN_KEY } from "@/components/plugins/export-area-reference/constants";

export const useLoadRoomUserConfig = () => {
  const instance = useWeave((state) => state.instance);
  const status = useWeave((state) => state.status);

  const roomInfo = useCollaborationRoom((state) => state.roomInfo.data);
  const setGridEnabled = useCollaborationRoom((state) => state.setGridEnabled);
  const setGridType = useCollaborationRoom((state) => state.setGridType);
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
  const setUIDiagnosticsVisible = useCollaborationRoom(
    (state) => state.setUIDiagnosticsVisible,
  );
  const setUIRulersVisible = useCollaborationRoom(
    (state) => state.setUIRulersVisible,
  );

  const setUIStaticGuidesAlways = useCollaborationRoom(
    (state) => state.setUIStaticGuidesAlways,
  );

  const setLayoutMode = useCollaborationRoom((state) => state.setLayoutMode);
  const setMinimalUi = useCollaborationRoom((state) => state.setMinimalUi);
  const setAiChatHidden = useIAChat((state) => state.setHidden);

  useKeepGuidesHidden();
  useKeepGuidesLocked();

  React.useEffect(() => {
    if (!instance) {
      return;
    }

    if (!roomInfo) {
      return;
    }

    if (status !== "running") {
      return;
    }

    const sessionConfig = getSessionConfig(roomInfo.room.roomId);

    setLayoutMode(sessionConfig.layoutMode);
    setMinimalUi(
      sessionConfig.layoutMode === "floating" && !!sessionConfig.minimalUi,
    );

    // Set AI prompt visibility
    setAiChatHidden(sessionConfig.ai.prompt.hidden);

    // Set UI users pointers visibility
    const userPointersPlugin =
      instance.getPlugin<WeaveUsersPointersPlugin>("usersPointers");

    if (userPointersPlugin && sessionConfig.ui.usersPointers.visible) {
      setUIUsersPointersVisible(true);
      userPointersPlugin.enable();
    }
    if (userPointersPlugin && !sessionConfig.ui.usersPointers.visible) {
      setUIUsersPointersVisible(false);
      userPointersPlugin.disable();
    }

    // Set UI comments visibility
    if (sessionConfig.ui.comments.visible) {
      setUICommentsVisible(true);
      instance.enablePlugin("commentsRenderer");
    }
    if (!sessionConfig.ui.comments.visible) {
      setUICommentsVisible(false);
      instance.disablePlugin("commentsRenderer");
    }

    // Set UI reference area visibility
    if (sessionConfig.ui.referenceArea.visible) {
      setUIReferenceAreaVisible(true);
      instance.enablePlugin(EXPORT_AREA_REFERENCE_PLUGIN_KEY);
    }
    if (!sessionConfig.ui.referenceArea.visible) {
      setUIReferenceAreaVisible(false);
      instance.disablePlugin(EXPORT_AREA_REFERENCE_PLUGIN_KEY);
    }

    // Set the diagnostics visibility
    setUIDiagnosticsVisible(sessionConfig.ui.diagnostics.visible);

    setUIStaticGuidesAlways(sessionConfig.ui.staticGuides.always);
    setStaticGuidesAlways(instance, sessionConfig.ui.staticGuides.always);

    // Set the rulers visibility
    setUIRulersVisible(sessionConfig.ui.rulers.visible);
    if (sessionConfig.ui.rulers.visible) {
      instance.enablePlugin("stageRulers");
    } else {
      instance.disablePlugin("stageRulers");
    }

    // Set stage grid plugin config
    const stageGridPlugin = instance.getPlugin(
      "stageGrid",
    ) as WeaveStageGridPlugin;

    stageGridPlugin?.setType(sessionConfig.grid.type);
    setGridType(sessionConfig.grid.type);
    stageGridPlugin?.setDotsType(sessionConfig.grid.dotsKind);
    setGridDotsKind(sessionConfig.grid.dotsKind);
    stageGridPlugin?.setSpacingMode(sessionConfig.grid.spacingMode);
    setGridSpacingMode(sessionConfig.grid.spacingMode);
    stageGridPlugin?.setGridSize(sessionConfig.grid.size);
    setGridSize(sessionConfig.grid.size);

    if (sessionConfig.grid.enabled) {
      instance.enablePlugin("stageGrid");
    } else {
      instance.disablePlugin("stageGrid");
    }
    setGridEnabled(sessionConfig.grid.enabled);

    setBackgroundColor(sessionConfig.backgroundColor);
  }, [
    instance,
    status,
    roomInfo,
    setAiChatHidden,
    setLayoutMode,
    setMinimalUi,
    setUIUsersPointersVisible,
    setUICommentsVisible,
    setUIReferenceAreaVisible,
    setUIDiagnosticsVisible,
    setUIRulersVisible,
    setUIStaticGuidesAlways,
    setGridEnabled,
    setGridType,
    setGridSpacingMode,
    setGridSize,
    setGridDotsKind,
    setBackgroundColor,
  ]);
};
