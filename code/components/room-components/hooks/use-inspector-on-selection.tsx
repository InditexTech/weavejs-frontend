// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { SIDEBAR_ELEMENTS } from "@/lib/constants";
import { inspectorOnSelection } from "@/lib/inspector-auto";

export const useInspectorOnSelection = () => {
  const roomLoaded = useWeave((state) => state.room.loaded);
  const hasSelection = useWeave((state) => state.selection.nodes.length > 0);

  const docked = useCollaborationRoom((state) => state.layoutMode) === "docked";
  const open = useCollaborationRoom((state) => state.showRightSidebar);
  const setOpen = useCollaborationRoom((state) => state.setShowRightSidebar);
  const setSidebarActive = useCollaborationRoom(
    (state) => state.setSidebarActive,
  );

  const hadSelection = React.useRef(false);
  const autoOpened = React.useRef(false);

  React.useEffect(() => {
    if (!roomLoaded) return;

    // Docked, the properties are always there.
    if (docked) {
      hadSelection.current = hasSelection;
      autoOpened.current = false;
      return;
    }

    const change = inspectorOnSelection({
      hadSelection: hadSelection.current,
      hasSelection,
      open,
      autoOpened: autoOpened.current,
    });
    hadSelection.current = hasSelection;
    autoOpened.current = change.autoOpened;

    if (change.open !== open) setOpen(change.open);
    if (change.showProperties) {
      setSidebarActive(SIDEBAR_ELEMENTS.nodeProperties);
    }
  }, [roomLoaded, docked, hasSelection, open, setOpen, setSidebarActive]);
};
