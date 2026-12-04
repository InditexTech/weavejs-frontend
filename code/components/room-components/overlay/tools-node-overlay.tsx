// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { ToolbarButton } from "../toolbar/toolbar-button";
import { X, Check } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import {
  WEAVE_IMAGE_CROP_END_TYPE,
  WEAVE_IMAGE_TOOL_ACTION_NAME,
} from "@inditextech/weave-sdk";
import { SIDEBAR_ELEMENTS } from "@/lib/constants";
import { SelectionBar } from "../context-bar/selection-bar";

export function ToolsNodeOverlay() {
  const instance = useWeave((state) => state.instance);
  const weaveConnectionStatus = useWeave((state) => state.connection.status);
  const node = useWeave((state) => state.selection.node);
  const nodes = useWeave((state) => state.selection.nodes);
  const actualAction = useWeave((state) => state.actions.actual);
  const selectedGuide = useCollaborationRoom((state) => state.guides.selected);
  const imageCroppingEnabled = useCollaborationRoom(
    (state) => state.images.cropping.enabled,
  );
  const imageCroppingNode = useCollaborationRoom(
    (state) => state.images.cropping.node,
  );
  const nodePropertiesAction: "create" | "update" | undefined =
    useCollaborationRoom((state) => state.nodeProperties.action);
  const nodeCreateProps = useCollaborationRoom(
    (state) => state.nodeProperties.createProps,
  );
  // docked, what the left shows is the user's, and the properties have their own sidebar
  const docked = useCollaborationRoom((state) => state.layoutMode) === "docked";
  const setSidebarActive = useCollaborationRoom(
    (state) => state.setSidebarActive,
  );
  const setNodePropertiesAction = useCollaborationRoom(
    (state) => state.setNodePropertiesAction,
  );

  React.useEffect(() => {
    if (
      actualAction &&
      [
        "rectangleTool",
        "ellipseTool",
        "stickyNoteTool",
        "regularPolygonTool",
        "polygonTool",
        "brushTool",
        WEAVE_IMAGE_TOOL_ACTION_NAME,
        "videoTool",
        "starTool",
        "strokeTool",
        "arrowTool",
        "colorTokenTool",
        "frameTool",
        "textTool",
        "richTextTool",
        "fuzzyMaskTool",
      ].includes(actualAction)
    ) {
      setNodePropertiesAction("create");
      if (!docked) setSidebarActive(SIDEBAR_ELEMENTS.nodeProperties);
      return;
    }

    if ((!actualAction || !node) && nodes.length === 0 && !selectedGuide) {
      setNodePropertiesAction(undefined);
      // floating, the panel goes back to the properties of the page
      if (!docked) setSidebarActive(SIDEBAR_ELEMENTS.nodeProperties);
      return;
    }

    if (node) {
      setNodePropertiesAction("update");
      if (!docked) setSidebarActive(SIDEBAR_ELEMENTS.nodeProperties);
    }
  }, [
    docked,
    actualAction,
    selectedGuide,
    node,
    nodes,
    setSidebarActive,
    setNodePropertiesAction,
  ]);

  const actualNode = React.useMemo(() => {
    if (!node && actualAction && nodePropertiesAction === "create") {
      return {
        key: "creating",
        type: "undefined",
        props: {
          ...nodeCreateProps,
        },
      };
    }
    if (node && nodePropertiesAction === "update") {
      return node;
    }
    return undefined;
  }, [actualAction, node, nodePropertiesAction, nodeCreateProps]);

  const croppingTools = React.useMemo(() => {
    if (!imageCroppingEnabled || !imageCroppingNode) return null;

    const disabled =
      weaveConnectionStatus !== WEAVE_STORE_CONNECTION_STATUS.CONNECTED;

    return (
      <div className="pointer-events-auto flex gap-0 justify-center items-center bg-white border rounded-none border-zinc-200 shadow-[0_1px_4px_rgba(0,0,0,0.12)]">
        <div className="flex gap-[2px] h-[26px] justify-end items-center px-0.5 my-0.5">
          <ToolbarButton
            className="rounded-none"
            size="mini"
            tone="soft"
            icon={<Check className="px-0" size={16} strokeWidth={1.25} />}
            disabled={disabled}
            onClick={() => {
              if (!instance) return;
              imageCroppingNode.closeCrop(WEAVE_IMAGE_CROP_END_TYPE.ACCEPT);
            }}
            label={
              <div className="flex gap-3 justify-start items-center">
                <p>Apply</p>
              </div>
            }
            tooltipSide="top"
            tooltipAlign="center"
          />
          <ToolbarButton
            className="rounded-none"
            size="mini"
            tone="soft"
            icon={<X className="px-0" size={16} strokeWidth={1.25} />}
            disabled={disabled}
            onClick={() => {
              if (!instance) return;
              imageCroppingNode.closeCrop(WEAVE_IMAGE_CROP_END_TYPE.CANCEL);
            }}
            label={
              <div className="flex gap-3 justify-start items-center">
                <p>Cancel</p>
              </div>
            }
            tooltipSide="top"
            tooltipAlign="center"
          />
        </div>
      </div>
    );
  }, [
    instance,
    weaveConnectionStatus,
    imageCroppingEnabled,
    imageCroppingNode,
  ]);

  if (!actualNode && !imageCroppingEnabled && actualAction !== "commentTool") {
    return null;
  }

  if (!croppingTools || !imageCroppingNode) {
    return null;
  }

  if (nodes.length >= 2) {
    return null;
  }

  return (
    <SelectionBar target={imageCroppingNode} shiftX={-8}>
      {croppingTools}
    </SelectionBar>
  );
}
