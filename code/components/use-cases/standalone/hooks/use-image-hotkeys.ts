// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useHotkey } from "@tanstack/react-hotkeys";
import { useWeave } from "@inditextech/weave-react";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import type { WeaveNodesSelectionPlugin } from "@inditextech/weave-sdk";

const ZOOM_ALLOWED = ["selectionTool", "moveTool", "eraserTool"];

/**
 * The keys of the room that an image of a standalone room has too: zoom, selection,
 * edit and arrange. As in the room, they only work while the selection tool is the one
 * in use, and the same keys do the same. The tools have their own in `useToolbarHotkeys`.
 */
export function useImageHotkeys() {
  const instance = useWeave((state) => state.instance);
  const actualAction = useWeave((state) => state.actions.actual);
  const selectedNodes = useWeave((state) => state.selection.nodes);
  const connected =
    useWeave((state) => state.connection.status) ===
    WEAVE_STORE_CONNECTION_STATUS.CONNECTED;

  const enabled = connected && actualAction === "selectionTool";
  const zoomEnabled = enabled && ZOOM_ALLOWED.includes(actualAction ?? "");

  const trigger = React.useCallback(
    (actionName: string, params: unknown) => {
      if (!instance) return;
      instance.triggerAction(actionName, params);
      if (actualAction === "selectionTool") {
        instance.triggerAction("selectionTool");
      }
    },
    [instance, actualAction],
  );

  // ZOOM
  const zoomIn = () => trigger("zoomInTool", { previousAction: actualAction });
  const zoomOut = () =>
    trigger("zoomOutTool", { previousAction: actualAction });

  useHotkey({ key: "ArrowDown", alt: true, mod: false, shift: false }, zoomIn, {
    enabled: zoomEnabled,
  });
  useHotkey({ key: "ArrowUp", alt: true, mod: false, shift: false }, zoomOut, {
    enabled: zoomEnabled,
  });
  // the plus key shares its key with the equals sign
  useHotkey({ key: "=", mod: true, shift: false }, zoomIn, {
    enabled: zoomEnabled,
  });
  useHotkey({ key: "=", mod: true, shift: true }, zoomIn, {
    enabled: zoomEnabled,
  });
  useHotkey({ key: "-", mod: true, shift: false }, zoomOut, {
    enabled: zoomEnabled,
  });
  useHotkey(
    { key: "1", mod: false, shift: true },
    () =>
      trigger("fitToScreenTool", {
        previousAction: actualAction,
        overrideZoom: false,
      }),
    { enabled: zoomEnabled },
  );
  useHotkey(
    { key: "2", mod: false, shift: true },
    () =>
      trigger("fitToSelectionTool", {
        previousAction: actualAction,
        overrideZoom: false,
      }),
    { enabled: zoomEnabled },
  );

  // SELECTION
  useHotkey(
    { key: "A", mod: true, shift: true },
    () =>
      instance
        ?.getPlugin<WeaveNodesSelectionPlugin>("nodesSelection")
        ?.selectAll(),
    { enabled },
  );
  useHotkey(
    { key: "Escape", mod: false, shift: true },
    () =>
      instance
        ?.getPlugin<WeaveNodesSelectionPlugin>("nodesSelection")
        ?.selectNone(),
    { enabled, preventDefault: false, stopPropagation: false },
  );

  // EDIT
  const undo = () => instance?.getStore().undoStateStep();
  const redo = () => instance?.getStore().redoStateStep();
  useHotkey({ key: "Z", mod: true, shift: false }, undo, { enabled });
  useHotkey({ key: "Y", mod: true, shift: false }, redo, { enabled });
  useHotkey({ key: ",", mod: true, shift: true }, undo, { enabled });
  useHotkey({ key: ".", mod: true, shift: true }, redo, { enabled });

  // ARRANGE
  const arrange =
    (action: "bringToFront" | "moveUp" | "moveDown" | "sendToBack") => () => {
      if (!instance || selectedNodes.length !== 1) return;
      instance[action](selectedNodes[0].instance);
    };
  useHotkey({ key: "]", mod: false, shift: false }, arrange("bringToFront"), {
    enabled,
  });
  useHotkey({ key: "]", mod: true, shift: false }, arrange("moveUp"), {
    enabled,
  });
  useHotkey({ key: "[", mod: true, shift: false }, arrange("moveDown"), {
    enabled,
  });
  useHotkey({ key: "[", mod: false, shift: false }, arrange("sendToBack"), {
    enabled,
  });
}
