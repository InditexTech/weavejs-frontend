// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { toast } from "sonner";
import { LEFT_TABS, LEFT_TAB_ORDER, type LeftTab } from "@/lib/left-tabs";
import { useChooseLayout } from "./use-choose-layout";
import { useRoomView } from "./use-room-view";
import { useHotkey } from "@tanstack/react-hotkeys";
import { useWeave } from "@inditextech/weave-react";
import { SidebarActive, useCollaborationRoom } from "@/store/store";
import {
  WEAVE_IMAGE_TOOL_ACTION_NAME,
  WEAVE_IMAGES_TOOL_ACTION_NAME,
  WEAVE_NODES_SELECTION_KEY,
  WeaveNodesSelectionPlugin,
  GUIDE_ORIENTATION,
  WEAVE_IMAGE_NODE_TYPE,
  WeaveImageNode,
  WeavePolygonToolAction,
  WeaveCopyPasteNodesPlugin,
} from "@inditextech/weave-sdk";
import { getPastePoints, pasteAtPoint } from "@/lib/paste-at-pointer";
import { SIDEBAR_ELEMENTS } from "@/lib/constants";
import { useImageShortcuts } from "./use-image-shortcuts";
import { useGuidesLock } from "./guides-lock";
import { useHandleGuides } from "./use-handle-guides";
import Konva from "konva";
import type { WeaveElementInstance } from "@inditextech/weave-types";
import { STICKY_NOTE_ENABLED } from "@/lib/sticky-note";
import { isZoomingAllowed as isZoomingAllowedFor } from "@/lib/pens-eraser/tool";
import { useStrokeEraserHotkey } from "@/lib/pens-eraser/use-stroke-eraser-hotkey";

/** Opens a tab of the strip with Alt and a number, when the sidebars are docked. */
function useTabHotkey(key: string, tab: LeftTab) {
  useHotkey({ key, alt: true } as Parameters<typeof useHotkey>[0], (e) => {
    e.preventDefault();
    const { layoutMode, sidebar, setSidebarActive } =
      useCollaborationRoom.getState();
    if (layoutMode !== "docked") return;
    setSidebarActive(LEFT_TABS[tab].open(sidebar.active));
  });
}

export function useKeyboardHandler() {
  useImageShortcuts();

  const instance = useWeave((state) => state.instance);
  const selectedNodes = useWeave((state) => state.selection.nodes);
  const actualAction = useWeave((state) => state.actions.actual);

  const [guidesSequence, setGuidesSequence] = React.useState<boolean>(false);

  const setShowRightSidebar = useCollaborationRoom(
    (state) => state.setShowRightSidebar,
  );
  const chooseLayout = useChooseLayout();
  const {
    toggleUsersPointers,
    toggleComments,
    toggleReferenceArea,
    toggleGuides,
  } = useRoomView();
  const setSidebarActive = useCollaborationRoom(
    (state) => state.setSidebarActive,
  );
  const setShowSelectFileImage = useCollaborationRoom(
    (state) => state.setShowSelectFileImage,
  );
  const setExportNodes = useCollaborationRoom((state) => state.setExportNodes);
  const setExportConfigVisible = useCollaborationRoom(
    (state) => state.setExportPageToImageConfigVisible,
  );
  const threadsEnabled = useCollaborationRoom(
    (state) => state.features.threads,
  );

  const triggerTool = React.useCallback(
    (toolName: string, params?: unknown, forceExecution?: boolean) => {
      if (instance && actualAction !== toolName) {
        instance.triggerAction(toolName, params, forceExecution);
      }
      if (instance && actualAction === toolName) {
        instance.cancelAction(toolName);
      }
    },
    [instance, actualAction],
  );

  const keysEnabled = React.useMemo(() => {
    return actualAction !== undefined && actualAction === "selectionTool";
  }, [actualAction]);

  const sidebarToggle = React.useCallback(
    (element: SidebarActive) => {
      setShowRightSidebar(true);
      setSidebarActive(element);
    },
    [setSidebarActive, setShowRightSidebar],
  );

  const handleTriggerAction = React.useCallback(
    (actionName: string, actionParams: unknown) => {
      if (instance) {
        const triggerSelection = actualAction === "selectionTool";
        instance.triggerAction(actionName, actionParams);
        if (triggerSelection) {
          instance.triggerAction("selectionTool", actionParams);
        }
      }
    },
    [instance, actualAction],
  );

  const handlePrintToConsoleState = React.useCallback(() => {
    if (instance) {
      // eslint-disable-next-line no-console
      console.log({
        appState: JSON.parse(JSON.stringify(instance.getStore().getState())),
      });
    }
  }, [instance]);

  const isZoomingAllowed = React.useMemo(() => {
    return isZoomingAllowedFor(actualAction);
  }, [actualAction]);

  const { toggleLock: toggleGuidesLock } = useGuidesLock();
  const { copyGuides, pasteGuides, toggleContainerGuides } = useHandleGuides();

  // GUIDES HOTKEYS

  // The tabs of the strip, as in Figma: Alt 1 is the room, 2 the assets, and so on in its order.
  LEFT_TAB_ORDER.forEach((tab, index) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useTabHotkey(`${index + 1}`, tab);
  });

  // Hides every bar and panel, or brings them back, to leave the canvas alone.
  useHotkey({ key: "\\", mod: true }, (e) => {
    e.preventDefault();
    const { uiHidden, setUiHidden } = useCollaborationRoom.getState();
    setUiHidden(!uiHidden);
  });

  // Minimizes the interface to the canvas and what floats over it, or expands it.
  useHotkey({ key: "\\", mod: true, shift: true }, (e) => {
    e.preventDefault();
    chooseLayout();
  });

  useHotkey({ key: "G" }, () => {
    setGuidesSequence(true);
  });

  useHotkey(
    { key: "C", mod: true },
    async (e) => {
      if (!guidesSequence) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      setGuidesSequence(false);

      await copyGuides();
    },
    {
      preventDefault: false,
      stopPropagation: false,
    },
  );

  useHotkey(
    { key: "V", mod: true },
    async (e) => {
      if (!guidesSequence) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      setGuidesSequence(false);

      await pasteGuides();
    },
    {
      preventDefault: false,
      stopPropagation: false,
    },
  );

  useHotkey({ key: "H" }, () => {
    if (!guidesSequence) {
      return;
    }
    setGuidesSequence(false);
    triggerTool("guideTool", { orientation: GUIDE_ORIENTATION.HORIZONTAL });
  });

  useHotkey({ key: "V" }, () => {
    if (!guidesSequence) {
      return;
    }
    setGuidesSequence(false);
    triggerTool("guideTool", { orientation: GUIDE_ORIENTATION.VERTICAL });
  });

  useHotkey({ key: "T" }, () => {
    if (!guidesSequence) {
      return;
    }

    if (!instance) {
      return;
    }

    const nodesSelectionPlugin = instance?.getPlugin<WeaveNodesSelectionPlugin>(
      WEAVE_NODES_SELECTION_KEY,
    );

    if (nodesSelectionPlugin) {
      const mainLayer = instance.getMainLayer();
      let containerId = mainLayer?.id() ?? "";
      let performToggle = true;
      if (
        nodesSelectionPlugin.getSelectedNodes().length === 1 &&
        nodesSelectionPlugin.getSelectedNodes()[0].getAttrs().nodeType ===
          "frame"
      ) {
        containerId = nodesSelectionPlugin.getSelectedNodes()[0].id();
      }
      if (
        nodesSelectionPlugin.getSelectedNodes().length === 1 &&
        nodesSelectionPlugin.getSelectedNodes()[0].getAttrs().nodeType !==
          "frame"
      ) {
        performToggle = false;
      }

      if (performToggle) {
        toggleContainerGuides(containerId);
      }
    }

    setGuidesSequence(false);
  });

  // PASTE AT POINTER

  // Listens on document, so it stops the SDK's own Ctrl+V (window) and the browser paste.
  useHotkey(
    { key: "V", mod: true, alt: true },
    async (e) => {
      if (!instance || guidesSequence) {
        return;
      }

      const stage = instance.getStage();
      if (!stage.isFocused()) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      const plugin =
        instance.getPlugin<WeaveCopyPasteNodesPlugin>("copyPasteNodes");
      if (!plugin) {
        return;
      }

      const { pointer, stagePoint } = getPastePoints(stage);
      await pasteAtPoint(plugin, pointer, stagePoint);
    },
    {
      enabled: keysEnabled,
      preventDefault: false,
      stopPropagation: false,
    },
  );

  // TOOLBAR HOTKEYS

  // MOVE, SELECTION AND DELETE TOOLS

  useHotkey(
    { key: "M", mod: false, shift: false },
    () => {
      triggerTool("moveTool");
    },
    {
      enabled: keysEnabled,
    },
  );

  useHotkey(
    { key: "S", mod: false, shift: false },
    () => {
      triggerTool("selectionTool");
    },
    {
      enabled: keysEnabled,
    },
  );

  useHotkey(
    { key: "D", mod: false, shift: false },
    () => {
      if (guidesSequence) {
        return;
      }
      triggerTool("eraserTool");
    },
    {
      enabled: keysEnabled,
    },
  );

  // SHAPES TOOLS

  useStrokeEraserHotkey(
    (toolName) => {
      if (guidesSequence) {
        return;
      }
      triggerTool(toolName);
    },
    { enabled: keysEnabled },
  );

  useHotkey(
    { key: "R", mod: false, shift: false },
    () => {
      triggerTool("rectangleTool");
    },
    {
      enabled: keysEnabled,
    },
  );

  useHotkey(
    { key: "E", mod: false, shift: false },
    () => {
      if (guidesSequence) {
        return;
      }
      triggerTool("ellipseTool");
    },
    {
      enabled: keysEnabled,
      conflictBehavior: "allow",
    },
  );

  useHotkey(
    { key: "P", mod: false, shift: false },
    () => {
      triggerTool("polygonTool");

      // the scale the tool of the bar starts with
      instance
        ?.getActionHandler<WeavePolygonToolAction>("polygonTool")
        ?.updateProps({ scaleFactor: 2 });
    },
    {
      enabled: keysEnabled,
    },
  );

  useHotkey(
    { key: "N", mod: false, shift: false },
    () => triggerTool("stickyNoteTool"),
    { enabled: keysEnabled && STICKY_NOTE_ENABLED },
  );

  useHotkey(
    { key: "J", mod: false, shift: false },
    () => {
      triggerTool("starTool");
    },
    {
      enabled: keysEnabled,
    },
  );

  useHotkey(
    { key: "L", mod: false, shift: false },
    () => {
      triggerTool("strokeTool");
    },
    {
      enabled: keysEnabled,
    },
  );

  useHotkey(
    { key: "B", mod: false, shift: false },
    () => {
      triggerTool("brushTool");
    },
    {
      enabled: keysEnabled,
    },
  );

  useHotkey(
    { key: "Q", mod: false, shift: false },
    () => {
      triggerTool("arrowTool");
    },
    {
      enabled: keysEnabled,
    },
  );

  // MEDIA TOOLS

  useHotkey(
    { key: "I", mod: false, shift: false },
    () => {
      triggerTool(WEAVE_IMAGE_TOOL_ACTION_NAME);
      setShowSelectFileImage(true);
    },
    {
      enabled: keysEnabled,
    },
  );

  useHotkey(
    { key: "O", mod: false, shift: false },
    () => {
      triggerTool(WEAVE_IMAGES_TOOL_ACTION_NAME);
      setShowSelectFileImage(true);
    },
    {
      enabled: keysEnabled,
    },
  );

  // TEXT TOOLS

  useHotkey(
    { key: "T", mod: false, shift: false },
    () => {
      if (guidesSequence) {
        return;
      }
      triggerTool("textTool");
    },
    {
      enabled: keysEnabled,
      conflictBehavior: "allow",
    },
  );

  useHotkey(
    { key: "T", mod: false, shift: true },
    () => {
      if (guidesSequence) {
        return;
      }
      triggerTool("richTextTool");
    },
    {
      enabled: keysEnabled,
      conflictBehavior: "allow",
    },
  );

  // OTHER TOOLS

  useHotkey(
    { key: "F", mod: false, shift: false },
    () => {
      triggerTool("frameTool");
    },
    {
      enabled: keysEnabled,
    },
  );

  useHotkey(
    { key: "K", mod: false, shift: false },
    () => {
      triggerTool("colorTokenTool");
    },
    {
      enabled: keysEnabled,
    },
  );

  useHotkey(
    { key: "X", mod: false, shift: false },
    () => {
      triggerTool("connectorTool");
    },
    {
      enabled: keysEnabled,
    },
  );

  useHotkey(
    { key: "H", mod: false, shift: false },
    () => {
      if (guidesSequence) {
        return;
      }

      if (!threadsEnabled) {
        return;
      }

      triggerTool("commentTool");
      sidebarToggle(SIDEBAR_ELEMENTS.comments);
    },
    {
      enabled: keysEnabled,
      conflictBehavior: "allow",
    },
  );

  // UNDO / REDO

  useHotkey(
    { key: "Z", mod: true, shift: false },
    () => {
      if (!instance) {
        return;
      }

      const actualStore = instance.getStore();
      actualStore.undoStateStep();
    },
    {
      enabled: keysEnabled,
    },
  );

  useHotkey(
    { key: "Y", mod: true, shift: false },
    () => {
      if (!instance) {
        return;
      }

      const actualStore = instance.getStore();
      actualStore.redoStateStep();
    },
    {
      enabled: keysEnabled,
    },
  );

  useHotkey(
    { key: ",", mod: true, shift: true },
    () => instance?.getStore().undoStateStep(),
    { enabled: keysEnabled },
  );

  useHotkey(
    { key: ".", mod: true, shift: true },
    () => instance?.getStore().redoStateStep(),
    { enabled: keysEnabled },
  );

  useHotkey(
    { key: "E", mod: true, shift: true },
    () => {
      if (selectedNodes.length === 0) {
        return;
      }
      setExportNodes(selectedNodes.map((n) => n.node?.key ?? ""));
      setExportConfigVisible(true);
    },
    { enabled: keysEnabled },
  );

  // VISIBILITY HOTKEYS

  useHotkey({ key: "K", mod: true, alt: true }, toggleUsersPointers, {
    enabled: keysEnabled,
  });

  useHotkey({ key: "O", mod: true, alt: true }, toggleComments, {
    enabled: keysEnabled,
  });

  useHotkey({ key: "A", mod: true, alt: true }, toggleReferenceArea, {
    enabled: keysEnabled,
  });

  useHotkey({ key: "G", mod: true, alt: true }, toggleGuides, {
    enabled: keysEnabled,
  });

  useHotkey({ key: "L", mod: true, alt: true }, toggleGuidesLock, {
    enabled: keysEnabled,
  });

  // SELECTION HOTKEYS

  useHotkey(
    { key: "A", mod: true, shift: true },
    () => {
      if (!instance) {
        return;
      }

      const selectionPlugin =
        instance.getPlugin<WeaveNodesSelectionPlugin>("nodesSelection");

      if (!selectionPlugin) {
        return;
      }

      selectionPlugin.selectAll();
    },
    {
      enabled: keysEnabled,
    },
  );

  useHotkey(
    { key: "Escape", mod: false, shift: true },
    () => {
      if (!instance) {
        return;
      }

      const selectionPlugin =
        instance.getPlugin<WeaveNodesSelectionPlugin>("nodesSelection");

      if (!selectionPlugin) {
        return;
      }

      selectionPlugin.selectNone();
    },
    {
      enabled: keysEnabled,
      preventDefault: false,
      stopPropagation: false,
    },
  );

  // Z-INDEX HOTKEYS

  const arrange = (action: (node: WeaveElementInstance) => void) => () => {
    if (!instance || selectedNodes.length !== 1) {
      return;
    }
    action(selectedNodes[0].instance);
  };

  useHotkey(
    { key: "]", mod: false, shift: false },
    arrange((node) => instance?.bringToFront(node)),
    { enabled: keysEnabled },
  );

  useHotkey(
    { key: "]", mod: true, shift: false },
    arrange((node) => instance?.moveUp(node)),
    { enabled: keysEnabled },
  );

  useHotkey(
    { key: "[", mod: true, shift: false },
    arrange((node) => instance?.moveDown(node)),
    { enabled: keysEnabled },
  );

  useHotkey(
    { key: "[", mod: false, shift: false },
    arrange((node) => instance?.sendToBack(node)),
    { enabled: keysEnabled },
  );

  // GROUPING HOTKEYS

  const groupSelection = () => {
    if (!instance || selectedNodes.length <= 1) {
      return;
    }

    instance.group(
      selectedNodes
        .map((n) => n?.node)
        .filter((node) => typeof node !== "undefined"),
    );
  };

  const ungroupSelection = () => {
    if (
      !instance ||
      selectedNodes.length !== 1 ||
      selectedNodes[0].node?.type !== "group"
    ) {
      return;
    }

    instance.unGroup(selectedNodes[0].node);
  };

  useHotkey({ key: "G", mod: true, shift: false }, groupSelection, {
    enabled: keysEnabled,
    conflictBehavior: "allow",
  });

  useHotkey({ key: "G", mod: true, shift: true }, groupSelection, {
    enabled: keysEnabled,
    conflictBehavior: "allow",
  });

  useHotkey({ key: "U", mod: true, shift: false }, ungroupSelection, {
    enabled: keysEnabled,
  });

  useHotkey({ key: "U", mod: true, shift: true }, ungroupSelection, {
    enabled: keysEnabled,
  });

  // SIDEBARS HOTKEYS

  useHotkey(
    { key: "I", mod: false, alt: false, shift: true },
    () => {
      sidebarToggle(SIDEBAR_ELEMENTS.images);
    },
    {
      enabled: keysEnabled,
    },
  );

  useHotkey(
    { key: "V", mod: false, alt: false, shift: true },
    () => {
      // with an image selected, Shift+V flips it
      const { nodes } = useWeave.getState().selection;
      if (nodes.length === 1 && nodes[0].node?.type === "image") return;

      sidebarToggle(SIDEBAR_ELEMENTS.videos);
    },
    {
      enabled: keysEnabled,
      conflictBehavior: "allow",
    },
  );

  useHotkey(
    { key: "C", mod: false, alt: false, shift: true },
    () => {
      sidebarToggle(SIDEBAR_ELEMENTS.colorTokens);
    },
    {
      enabled: keysEnabled,
    },
  );

  useHotkey(
    { key: "F", mod: false, alt: false, shift: true },
    () => {
      sidebarToggle(SIDEBAR_ELEMENTS.frames);
    },
    {
      enabled: keysEnabled,
    },
  );

  // useHotkey(
  //   { key: "T", mod: false, alt: false, shift: true },
  //   () => {
  //     sidebarToggle(SIDEBAR_ELEMENTS.templates);
  //   },
  //   {
  //     enabled: keysEnabled,
  //   },
  // );

  useHotkey(
    { key: "O", mod: false, alt: false, shift: true },
    () => {
      sidebarToggle(SIDEBAR_ELEMENTS.comments);
    },
    {
      enabled: keysEnabled,
    },
  );

  useHotkey(
    { key: "G", mod: false, alt: false, shift: true },
    () => {
      sidebarToggle(SIDEBAR_ELEMENTS.guides);
    },
    {
      enabled: keysEnabled,
    },
  );

  useHotkey(
    { key: "E", mod: false, alt: false, shift: true },
    () => {
      sidebarToggle(SIDEBAR_ELEMENTS.nodesTree);
    },
    {
      enabled: keysEnabled,
      conflictBehavior: "allow",
    },
  );

  // ZOOM HOTKEYS

  useHotkey(
    { key: "ArrowDown", mod: false, alt: true, shift: false },
    () => {
      if (!isZoomingAllowed) {
        return;
      }

      handleTriggerAction("zoomInTool", { previousAction: actualAction });
    },
    {
      enabled: keysEnabled,
    },
  );

  useHotkey(
    { key: "ArrowUp", mod: false, alt: true, shift: false },
    () => {
      if (!isZoomingAllowed) {
        return;
      }

      handleTriggerAction("zoomOutTool", { previousAction: actualAction });
    },
    {
      enabled: keysEnabled,
    },
  );

  const zoomIn = () => {
    if (!isZoomingAllowed) {
      return;
    }
    handleTriggerAction("zoomInTool", { previousAction: actualAction });
  };

  const zoomOut = () => {
    if (!isZoomingAllowed) {
      return;
    }
    handleTriggerAction("zoomOutTool", { previousAction: actualAction });
  };

  // Mod and plus is Mod, Shift and equals: the plus key shares its key with the equals sign.
  useHotkey({ key: "=", mod: true, shift: false }, zoomIn, {
    enabled: keysEnabled,
  });
  useHotkey({ key: "=", mod: true, shift: true }, zoomIn, {
    enabled: keysEnabled,
  });
  useHotkey({ key: "-", mod: true, shift: false }, zoomOut, {
    enabled: keysEnabled,
  });

  useHotkey(
    { key: "1", mod: false, shift: true },
    () => {
      if (!isZoomingAllowed) {
        return;
      }

      handleTriggerAction("fitToScreenTool", {
        previousAction: actualAction,
        overrideZoom: false,
      });
    },
    {
      enabled: keysEnabled,
    },
  );

  useHotkey(
    { key: "2", mod: false, shift: true },
    () => {
      if (!isZoomingAllowed) {
        return;
      }

      handleTriggerAction("fitToSelectionTool", {
        previousAction: actualAction,
        overrideZoom: false,
      });
    },
    {
      enabled: keysEnabled,
    },
  );

  useHotkey(
    { key: "3", mod: false, shift: true },
    () => {
      if (!isZoomingAllowed) {
        return;
      }

      handleTriggerAction("fitToPageTool", {
        previousAction: actualAction,
        overrideZoom: false,
      });
    },
    {
      enabled: keysEnabled,
      // the zoom bar has the same key to fit an image, and is on only when there is one
      conflictBehavior: "allow",
    },
  );

  // OTHER HOTKEYS

  useHotkey(
    { key: "L", mod: true, alt: false, shift: true },
    () => {
      handlePrintToConsoleState();
    },
    {
      enabled: keysEnabled,
    },
  );

  useHotkey(
    { key: "7", mod: true, alt: false, shift: false },
    () => {
      if (!instance) {
        return;
      }

      if (selectedNodes.length === 2) {
        const image = selectedNodes.find(
          (n) => n.node?.type === WEAVE_IMAGE_NODE_TYPE,
        );
        const reference = selectedNodes.find(
          (n) => n.node?.type !== WEAVE_IMAGE_NODE_TYPE,
        );

        if (image && reference) {
          const imageHandler = instance.getNodeHandler<WeaveImageNode>(
            WEAVE_IMAGE_NODE_TYPE,
          );

          if (imageHandler) {
            try {
              imageHandler.cropImageWithReference(
                image.instance as Konva.Group,
                reference.instance,
              );
            } catch (e) {
              if (e instanceof Error && e.cause === "RotationNotAligned") {
                toast.error(
                  "Can't crop this image. The image and its reference must have the same rotation angle.",
                );
              }
              if (e instanceof Error && e.cause === "InvalidImageNode") {
                toast.error("The selected element isn't a valid image.");
              }
            }
          }
        } else {
          toast.error(
            "To crop with a reference, select the image and the reference element.",
          );
        }
      } else {
        toast.error(
          "To crop with a reference, select the image and the reference element.",
        );
      }
    },
    {
      enabled: keysEnabled,
    },
  );
}
