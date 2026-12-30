// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { Hotkey } from "@/components/ui/hotkey";
import React from "react";
import { ToolbarButton } from "@/components/room-components/toolbar/toolbar-button";
import {
  Brush,
  Square,
  Type,
  MousePointer,
  Eraser,
  MessageSquare,
  RulerDimensionLine,
  PenLine,
  Image,
} from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import { useMeasureToolPref } from "@/store/measure-tool-pref";
import { Toolbar } from "@/components/room-components/toolbar/toolbar";
import { ToolbarDivider } from "@/components/room-components/toolbar/toolbar-divider";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import { MoveToolTrigger } from "@/components/room-components/overlay/tools-triggers/move-tool";
import { WEAVE_IMAGE_TOOL_ACTION_NAME } from "@inditextech/weave-sdk";
import { useStrokeEraserHotkey } from "@/lib/pens-eraser/use-stroke-eraser-hotkey";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { PENS_AND_ERASER_AVAILABLE } from "@/lib/pens-eraser/availability";
import { isPenBarTool } from "@/lib/pens-eraser/pen-bar";
import {
  TOOLBAR_SHORTCUTS,
  useToolbarHotkeys,
} from "../../hooks/use-toolbar-hotkeys";

export function Tools() {
  const instance = useWeave((state) => state.instance);
  const actualAction = useWeave((state) => state.actions.actual);
  const weaveConnectionStatus = useWeave((state) => state.connection.status);
  const penBarActive = PENS_AND_ERASER_AVAILABLE && isPenBarTool(actualAction);

  const triggerTool = React.useCallback(
    (toolName: string, params?: unknown) => {
      if (instance && actualAction !== toolName) {
        instance.triggerAction(toolName, params);
        return;
      }
      if (instance && actualAction === toolName) {
        instance.cancelAction(toolName);
      }
    },
    [instance, actualAction],
  );

  // The standalone use case has no keyboard handler of its own.
  useStrokeEraserHotkey(triggerTool, {
    enabled: weaveConnectionStatus === WEAVE_STORE_CONNECTION_STATUS.CONNECTED,
  });

  useToolbarHotkeys(triggerTool, {
    connected:
      weaveConnectionStatus === WEAVE_STORE_CONNECTION_STATUS.CONNECTED,
    actualAction,
  });

  return (
    <div
      data-room-ui=""
      className={cn(
        "absolute left-0 right-0 flex justify-center items-end bottom-[8px] pointer-events-none z-[10]",
      )}
    >
      <motion.div
        data-main-toolbar=""
        initial={false}
        animate={
          penBarActive
            ? { opacity: 0, y: 16, scale: 0.96, filter: "blur(4px)" }
            : { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }
        }
        transition={
          penBarActive
            ? { duration: 0.16, ease: [0.23, 1, 0.32, 1] }
            : { duration: 0.28, ease: [0.23, 1, 0.32, 1], delay: 0.06 }
        }
        style={{ pointerEvents: penBarActive ? "none" : undefined }}
        aria-hidden={penBarActive || undefined}
        {...(penBarActive ? ({ inert: "" } as object) : {})}
      >
        <Toolbar
          label="Tools"
          orientation="horizontal"
          className="!p-0 !gap-0 !h-[44px] !border-[0.5px] !border-[#c9c9c9] shadow-[0_8px_24px_-12px_rgba(0,0,0,0.28)]"
        >
          <MoveToolTrigger tooltipSide="top" />
          <ToolbarButton
            className="rounded-none !w-[44px]"
            icon={<MousePointer className="px-2" size={44} strokeWidth={1} />}
            disabled={
              weaveConnectionStatus !== WEAVE_STORE_CONNECTION_STATUS.CONNECTED
            }
            active={actualAction === "selectionTool"}
            pressed={actualAction === "selectionTool"}
            onClick={() => triggerTool("selectionTool")}
            label={
              <div className="flex gap-3 justify-start items-center">
                <p>Select</p>
                <Hotkey keys={TOOLBAR_SHORTCUTS.selectionTool} />
              </div>
            }
            tooltipSide="top"
            tooltipAlign="center"
            size="compact"
          />
          <ToolbarDivider full orientation="vertical" />
          <ToolbarButton
            className="rounded-none !w-[44px]"
            icon={<Square className="px-2" size={44} strokeWidth={1} />}
            disabled={
              weaveConnectionStatus !== WEAVE_STORE_CONNECTION_STATUS.CONNECTED
            }
            active={actualAction === "rectangleTool"}
            pressed={actualAction === "rectangleTool"}
            onClick={() => triggerTool("rectangleTool")}
            label={
              <div className="flex gap-3 justify-start items-center">
                <p>Rectangle</p>
                <Hotkey keys={TOOLBAR_SHORTCUTS.rectangleTool} />
              </div>
            }
            tooltipSide="top"
            tooltipAlign="center"
            size="compact"
          />
          <ToolbarButton
            className="rounded-none !w-[44px]"
            icon={<PenLine className="px-2" size={44} strokeWidth={1} />}
            disabled={
              weaveConnectionStatus !== WEAVE_STORE_CONNECTION_STATUS.CONNECTED
            }
            active={actualAction === "strokeTool"}
            pressed={actualAction === "strokeTool"}
            onClick={() => triggerTool("strokeTool")}
            label={
              <div className="flex gap-3 justify-start items-center">
                <p>Line</p>
                <Hotkey keys={TOOLBAR_SHORTCUTS.strokeTool} />
              </div>
            }
            tooltipSide="top"
            tooltipAlign="center"
            size="compact"
          />
          <ToolbarButton
            className="rounded-none !w-[44px]"
            icon={<Brush className="px-2" size={44} strokeWidth={1} />}
            disabled={
              weaveConnectionStatus !== WEAVE_STORE_CONNECTION_STATUS.CONNECTED
            }
            active={actualAction === "brushTool"}
            pressed={actualAction === "brushTool"}
            onClick={() => triggerTool("brushTool")}
            label={
              <div className="flex gap-3 justify-start items-center">
                <p>Brush</p>
                <Hotkey keys={TOOLBAR_SHORTCUTS.brushTool} />
              </div>
            }
            tooltipSide="top"
            tooltipAlign="center"
            size="compact"
          />
          <ToolbarButton
            className="rounded-none !w-[44px]"
            icon={<Image className="px-2" size={44} strokeWidth={1} />}
            disabled={
              weaveConnectionStatus !== WEAVE_STORE_CONNECTION_STATUS.CONNECTED
            }
            active={actualAction === WEAVE_IMAGE_TOOL_ACTION_NAME}
            pressed={actualAction === WEAVE_IMAGE_TOOL_ACTION_NAME}
            onClick={() => triggerTool(WEAVE_IMAGE_TOOL_ACTION_NAME)}
            label={
              <div className="flex gap-3 justify-start items-center">
                <p>Image</p>
                <Hotkey keys={TOOLBAR_SHORTCUTS.imageTool} />
              </div>
            }
            tooltipSide="top"
            tooltipAlign="center"
            size="compact"
          />
          <ToolbarButton
            className="rounded-none !w-[44px]"
            icon={<Type className="px-2" size={44} strokeWidth={1} />}
            disabled={
              weaveConnectionStatus !== WEAVE_STORE_CONNECTION_STATUS.CONNECTED
            }
            active={actualAction === "richTextTool"}
            pressed={actualAction === "richTextTool"}
            onClick={() => triggerTool("richTextTool")}
            label={
              <div className="flex gap-3 justify-start items-center">
                <p>Rich Text</p>
                <Hotkey keys={TOOLBAR_SHORTCUTS.richTextTool} />
              </div>
            }
            tooltipSide="top"
            tooltipAlign="center"
            size="compact"
          />
          <ToolbarDivider full orientation="vertical" />
          <ToolbarButton
            className="rounded-none !w-[44px]"
            icon={
              <RulerDimensionLine className="px-2" size={44} strokeWidth={1} />
            }
            disabled={
              weaveConnectionStatus !== WEAVE_STORE_CONNECTION_STATUS.CONNECTED
            }
            active={actualAction === "measureTool"}
            pressed={actualAction === "measureTool"}
            onClick={() => {
              if (!instance) {
                return;
              }
              if (actualAction === "measureTool") {
                return;
              }
              triggerTool("measureTool", {
                direction: useMeasureToolPref.getState().direction,
              });
            }}
            label={
              <div className="flex gap-3 justify-start items-center">
                <p>Measure</p>
                <Hotkey keys={TOOLBAR_SHORTCUTS.measureTool} />
              </div>
            }
            tooltipSide="top"
            tooltipAlign="center"
            size="compact"
          />
          <ToolbarButton
            className="rounded-none !w-[44px]"
            icon={<MessageSquare className="px-2" size={44} strokeWidth={1} />}
            disabled={
              weaveConnectionStatus !== WEAVE_STORE_CONNECTION_STATUS.CONNECTED
            }
            active={actualAction === "commentTool"}
            pressed={actualAction === "commentTool"}
            onClick={() => {
              triggerTool("commentTool", {});
            }}
            label={
              <div className="flex gap-3 justify-start items-center">
                <p>Comment</p>
                <Hotkey keys={TOOLBAR_SHORTCUTS.commentTool} />
              </div>
            }
            tooltipSide="top"
            tooltipAlign="center"
            size="compact"
          />
          <ToolbarDivider full orientation="vertical" />
          <ToolbarButton
            className="rounded-none !w-[44px]"
            icon={<Eraser className="px-2" size={44} strokeWidth={1} />}
            disabled={
              weaveConnectionStatus !== WEAVE_STORE_CONNECTION_STATUS.CONNECTED
            }
            active={actualAction === "eraserTool"}
            pressed={actualAction === "eraserTool"}
            onClick={() => triggerTool("eraserTool")}
            label={
              <div className="flex gap-3 justify-start items-center">
                <p>Eraser</p>
                <Hotkey keys={TOOLBAR_SHORTCUTS.eraserTool} />
              </div>
            }
            tooltipSide="top"
            tooltipAlign="center"
            size="compact"
          />
        </Toolbar>
      </motion.div>
    </div>
  );
}
