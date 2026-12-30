// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useHotkey } from "@tanstack/react-hotkeys";
import { WEAVE_IMAGE_TOOL_ACTION_NAME } from "@inditextech/weave-sdk";
import { useMeasureToolPref } from "@/store/measure-tool-pref";

/** The tools of the main toolbar and the key of each: the one source of the keys and of their labels. */
export const TOOLBAR_SHORTCUTS = {
  moveTool: "M",
  selectionTool: "S",
  rectangleTool: "R",
  strokeTool: "L",
  brushTool: "B",
  [WEAVE_IMAGE_TOOL_ACTION_NAME]: "I",
  richTextTool: "Shift+T",
  measureTool: "A",
  commentTool: "H",
  eraserTool: "D",
} as const;

type ToolbarTool = keyof typeof TOOLBAR_SHORTCUTS;

function useToolHotkey(
  tool: ToolbarTool,
  triggerTool: (toolName: string, params?: unknown) => void,
  enabled: boolean,
  params?: unknown,
) {
  const hotkey = TOOLBAR_SHORTCUTS[tool];
  const shift = hotkey.startsWith("Shift+");
  useHotkey(
    {
      key: shift ? hotkey.slice("Shift+".length) : hotkey,
      mod: false,
      shift,
    },
    () => triggerTool(tool, params),
    { enabled, conflictBehavior: "allow" },
  );
}

/** Activates the tools of the main toolbar with their keys, while the selection tool is the one in use. */
export function useToolbarHotkeys(
  triggerTool: (toolName: string, params?: unknown) => void,
  { connected, actualAction }: { connected: boolean; actualAction?: string },
) {
  const enabled = connected && actualAction === "selectionTool";
  const direction = useMeasureToolPref((state) => state.direction);

  useToolHotkey("moveTool", triggerTool, enabled);
  useToolHotkey("selectionTool", triggerTool, enabled);
  useToolHotkey("rectangleTool", triggerTool, enabled);
  useToolHotkey("strokeTool", triggerTool, enabled);
  useToolHotkey("brushTool", triggerTool, enabled);
  useToolHotkey(WEAVE_IMAGE_TOOL_ACTION_NAME, triggerTool, enabled);
  useToolHotkey("richTextTool", triggerTool, enabled);
  useToolHotkey("measureTool", triggerTool, enabled, { direction });
  useToolHotkey("commentTool", triggerTool, enabled, {});
  useToolHotkey("eraserTool", triggerTool, enabled);
}
