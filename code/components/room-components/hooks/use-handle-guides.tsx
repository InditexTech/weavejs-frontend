// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { changeGuides } from "./guides-preference";
import { toast } from "sonner";
import { useWeave } from "@inditextech/weave-react";
import React from "react";
import {
  WEAVE_NODES_SELECTION_KEY,
  WeaveNodesSelectionPlugin,
  WEAVE_NODES_SNAPPING_PLUGIN_KEY,
  WeaveNodesSnappingPlugin,
} from "@inditextech/weave-sdk";
import { SidebarActive, useCollaborationRoom } from "@/store/store";
import { SIDEBAR_ELEMENTS } from "@/lib/constants";

export const useHandleGuides = () => {
  const instance = useWeave((state) => state.instance);

  const setShowRightSidebar = useCollaborationRoom(
    (state) => state.setShowRightSidebar,
  );
  const setSidebarActive = useCollaborationRoom(
    (state) => state.setSidebarActive,
  );

  const sidebarToggle = React.useCallback(
    (element: SidebarActive) => {
      setShowRightSidebar(true);
      setSidebarActive(element);
    },
    [setSidebarActive, setShowRightSidebar],
  );

  const copyGuides = React.useCallback(
    async (containerId?: string) => {
      if (!instance) {
        return;
      }

      const nodesSelectionPlugin =
        instance.getPlugin<WeaveNodesSelectionPlugin>(
          WEAVE_NODES_SELECTION_KEY,
        );

      if (!nodesSelectionPlugin) {
        return;
      }

      const snappingManagerPlugin =
        instance.getPlugin<WeaveNodesSnappingPlugin>(
          WEAVE_NODES_SNAPPING_PLUGIN_KEY,
        );

      if (!snappingManagerPlugin) {
        return;
      }

      let selectedContainerId: string = instance.getMainLayer()?.id() ?? "";
      if (!containerId) {
        const selectedNodes = nodesSelectionPlugin.getSelectedNodes();

        if (selectedNodes.length > 1) {
          toast.error("Select only one container to copy its guides");
          return;
        }

        if (
          selectedNodes.length === 1 &&
          selectedNodes[0].getAttrs().nodeType !== "frame"
        ) {
          toast.error("Select a container to copy its guides");
          return;
        }

        if (selectedNodes.length === 1) {
          selectedContainerId = selectedNodes[0].id();
        }
      } else {
        const container = instance.getStage().findOne(`#${containerId}`);

        if (!container) {
          toast.error("Container not found. Select another one.");
          return;
        }

        if (
          container.id() !== instance.getMainLayer()?.id() &&
          container.getAttrs().nodeType !== "frame"
        ) {
          toast.error("Select a container to copy its guides");
          return;
        }

        selectedContainerId = container.id();
      }

      try {
        await snappingManagerPlugin.copyContainerGuidesToClipboard(
          selectedContainerId,
        );
        toast.success("Guides copied");
      } catch (err) {
        const e = err as Error;
        if (e.message === "There are no guides to copy") {
          toast.error("This container has no guides. Select another one.");
          return;
        }
        if (e.message === "Container not found") {
          toast.error("Container not found. Select another one.");
          return;
        }
        toast.error("Couldn't copy guides. Try again.");
        return;
      }
    },
    [instance],
  );

  const pasteGuides = React.useCallback(
    async (containerId?: string) => {
      if (!instance) {
        return;
      }

      const nodesSelectionPlugin =
        instance.getPlugin<WeaveNodesSelectionPlugin>(
          WEAVE_NODES_SELECTION_KEY,
        );

      if (!nodesSelectionPlugin) {
        return;
      }

      const snappingManagerPlugin =
        instance.getPlugin<WeaveNodesSnappingPlugin>(
          WEAVE_NODES_SNAPPING_PLUGIN_KEY,
        );

      if (!snappingManagerPlugin) {
        return;
      }

      let selectedContainerId: string = instance.getMainLayer()?.id() ?? "";
      if (!containerId) {
        const selectedNodes = nodesSelectionPlugin.getSelectedNodes();

        if (selectedNodes.length > 1) {
          toast.error("Select only one container to copy its guides");
          return;
        }

        if (
          selectedNodes.length === 1 &&
          selectedNodes[0].getAttrs().nodeType !== "frame"
        ) {
          toast.error("Select a container to copy its guides");
          return;
        }

        if (selectedNodes.length === 1) {
          selectedContainerId = selectedNodes[0].id();
        }
      } else {
        const container = instance.getStage().findOne(`#${containerId}`);

        if (!container) {
          toast.error("Container not found. Select another one.");
          return;
        }

        if (
          container.id() !== instance.getMainLayer()?.id() &&
          container.getAttrs().nodeType !== "frame"
        ) {
          toast.error("Select a container to copy its guides");
          return;
        }

        selectedContainerId = container.id();
      }

      try {
        await snappingManagerPlugin.pasteGuidesFromClipboard(
          selectedContainerId,
        );

        toast.success("Guides pasted");

        if (
          !snappingManagerPlugin
            .getGuidesManager()
            .isCustomGuidesVisible(selectedContainerId)
        ) {
          const manager = snappingManagerPlugin.getGuidesManager();
          changeGuides(manager, () =>
            manager.toggleCustomGuides(selectedContainerId),
          );
        }

        sidebarToggle(SIDEBAR_ELEMENTS.guides);
      } catch (err) {
        const e = err as Error;
        if (e.message === "Clipboard does not contain valid guides data") {
          toast.error(
            "No guides in the clipboard. Copy guides from a container first.",
          );
          return;
        }
        if (e.message === "Cannot parse clipboard data as guides") {
          toast.error("Couldn't read guides from the clipboard. Try again.");
          return;
        }
        toast.error("Couldn't paste guides. Try again.");
      }
    },
    [sidebarToggle, instance],
  );
  const toggleContainerGuides = React.useCallback(
    (containerId: string) => {
      if (!instance) {
        return;
      }

      const nodesSelectionPlugin =
        instance.getPlugin<WeaveNodesSelectionPlugin>(
          WEAVE_NODES_SELECTION_KEY,
        );

      if (!nodesSelectionPlugin) {
        return;
      }

      const snappingManagerPlugin =
        instance.getPlugin<WeaveNodesSnappingPlugin>(
          WEAVE_NODES_SNAPPING_PLUGIN_KEY,
        );

      if (!snappingManagerPlugin) {
        return;
      }

      const container = instance.getStage().findOne(`#${containerId}`);

      if (!container) {
        toast.error("Container not found. Select another one.");
        return;
      }

      if (
        container.id() !== instance.getMainLayer()?.id() &&
        container.getAttrs().nodeType !== "frame"
      ) {
        toast.error("Select a container to toggle its guides");
        return;
      }

      const manager = snappingManagerPlugin.getGuidesManager();
      changeGuides(manager, () => manager.toggleCustomGuides(containerId));
      sidebarToggle(SIDEBAR_ELEMENTS.guides);
    },
    [instance],
  );

  return {
    copyGuides,
    pasteGuides,
    toggleContainerGuides,
  };
};
