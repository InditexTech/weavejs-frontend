// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { FrameTitleProperties } from "./../node-properties/frame-title-properties";
import { PositionProperties } from "./../node-properties/position-properties";
import { SizeProperties } from "./../node-properties/size-properties";
import { AppearanceProperties } from "./../node-properties/appearance-properties";
import { TypographyProperties } from "./../node-properties/typography-properties";
import { FillProperties } from "./../node-properties/fill-properties";
import { StrokeProperties } from "./../node-properties/stroke-properties";
import { EyeOff } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { WeaveSelection } from "@inditextech/weave-types";
import { MetaProperties } from "../node-properties/meta-properties";
import { EllipseProperties } from "../node-properties/ellipse-properties";
import { StarProperties } from "../node-properties/star-properties";
import { PolygonProperties } from "../node-properties/polygon-properties";
import { RegularPolygonProperties } from "../node-properties/regular-polygon-properties";
import { AlignProperties } from "../node-properties/align-properties";
import { useNodeActionName } from "./hooks/use-node-action-name";
import { FrameTemplateProperties } from "../node-properties/frame-template-properties";
import { RoomExportSection } from "@/components/room/room.export-section";
import { SidebarSelector } from "../sidebar-selector";
import { SidebarHeader } from "../sidebar-header";
import { HeaderAction } from "../header-action";
import { SIDEBAR_ELEMENTS } from "@/lib/constants";
import { WEAVE_IMAGE_TOOL_ACTION_NAME } from "@inditextech/weave-sdk";
import { cn } from "@/lib/utils";
import { ToolHint } from "../context-bar/tool-hint";
import { MeasureProperties } from "../measures/measure-properties";
import { ImageWithTitleProperties } from "../node-properties/image-with-title-properties";
import { ImageToolsProperties } from "../node-properties/image-tools-properties";
import { ImageAdjustProperties } from "../node-properties/image-adjust-properties";

export const NodeProperties = () => {
  const instance = useWeave((state) => state.instance);
  const actualAction = useWeave((state) => state.actions.actual);
  const node = useWeave((state) => state.selection.node);
  const nodes = useWeave((state) => state.selection.nodes);
  const setNode = useWeave((state) => state.setNode);

  const sidebarActive = useCollaborationRoom((state) => state.sidebar.active);
  // docked, the properties have a sidebar of their own and what the left shows is left alone
  const docked = useCollaborationRoom((state) => state.layoutMode) === "docked";
  const setSidebarActive = useCollaborationRoom(
    (state) => state.setSidebarActive,
  );
  const setNodePropertiesAction = useCollaborationRoom(
    (state) => state.setNodePropertiesAction,
  );
  const nodePropertiesAction = useCollaborationRoom(
    (state) => state.nodeProperties.action,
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

    if (node) {
      setNodePropertiesAction("update");
      if (!docked) setSidebarActive(SIDEBAR_ELEMENTS.nodeProperties);
    }
  }, [
    actualAction,
    node,
    nodes,
    docked,
    setSidebarActive,
    setNodePropertiesAction,
  ]);

  React.useEffect(() => {
    if (!instance) return;

    function handleOnNodeChange({ node }: WeaveSelection) {
      setNode(node);
    }

    instance.addEventListener("onNodeChange", handleOnNodeChange);

    return () => {
      instance.removeEventListener("onNodeChange", handleOnNodeChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [node, instance]);

  const title = useNodeActionName();

  const isMeasure =
    nodePropertiesAction === "update" && node?.type === "measure";
  const single = nodes.length === 1 ? nodes[0] : undefined;

  if (!docked && sidebarActive !== "nodeProperties") {
    return null;
  }

  return (
    <div
      className={cn("w-full h-full", {
        ["hidden pointer-events-none"]:
          !docked && sidebarActive !== SIDEBAR_ELEMENTS.nodeProperties,
        ["block pointer-events-auto"]:
          docked || sidebarActive === SIDEBAR_ELEMENTS.nodeProperties,
      })}
    >
      <SidebarHeader
        actions={
          nodePropertiesAction === "update" && (
            <>
              <HeaderAction
                icon={<EyeOff />}
                ariaLabel="Hide or show"
                label="Hide or show"
                onClick={() => {
                  if (!instance) return;

                  for (const node of nodes) {
                    const isVisible = instance.allNodesVisible([node.instance]);

                    if (!isVisible) {
                      instance.showNode(node.instance);
                      continue;
                    }
                    if (isVisible) {
                      instance.hideNode(node.instance);
                    }
                  }
                }}
              />
            </>
          )
        }
      >
        {docked ? (
          <span className="font-inter text-[13px] font-normal">{title}</span>
        ) : (
          <SidebarSelector title={title} />
        )}
      </SidebarHeader>
      {/* Radix sizes the content as a table, which a sideways row would widen */}
      <ScrollArea
        className="w-full h-[calc(100%-60px)]"
        viewportClassName="[&>div]:!block"
      >
        <div className="w-full flex flex-col">
          {isMeasure && single ? (
            <MeasureProperties nodeInstance={single.instance} />
          ) : (
            <>
              <ToolHint />
              <MetaProperties />
              <ImageWithTitleProperties />
              <FrameTemplateProperties />
              <PositionProperties />
              <SizeProperties />
              <FrameTitleProperties />
              <AlignProperties />
              <EllipseProperties />
              <StarProperties />
              <PolygonProperties />
              <RegularPolygonProperties />
              <AppearanceProperties />
              <ImageToolsProperties />
              <ImageAdjustProperties />
              <TypographyProperties />
              <FillProperties />
              <StrokeProperties />
            </>
          )}
          <RoomExportSection />
        </div>
      </ScrollArea>
    </div>
  );
};
