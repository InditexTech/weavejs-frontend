// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useCollaborationRoom, type LayoutMode } from "@/store/store";
import {
  getSessionConfig,
  setSessionConfig,
} from "@/components/utils/session-config";

/**
 * Changes the layout of the room, and keeps the choice for the room. `minimal`
 * only counts floating: the right sidebar is then just its first line.
 */
export function useChooseLayout() {
  const roomInfo = useCollaborationRoom((state) => state.roomInfo.data);
  const layoutMode = useCollaborationRoom((state) => state.layoutMode);
  const setLayoutMode = useCollaborationRoom((state) => state.setLayoutMode);
  const setMinimalUi = useCollaborationRoom((state) => state.setMinimalUi);

  return (
    mode: LayoutMode = layoutMode === "docked" ? "floating" : "docked",
    minimal = false,
  ) => {
    const minimalUi = mode === "floating" && minimal;
    if (roomInfo) {
      const room = roomInfo.room.roomId;
      const sessionConfig = getSessionConfig(room);
      sessionConfig.layoutMode = mode;
      sessionConfig.minimalUi = minimalUi;
      setSessionConfig(room, sessionConfig);
    }
    // No view transition: the canvas resizes after the commit, so the "new" snapshot
    // would hold it blank and the cross-fade reads as a flash to white.
    setLayoutMode(mode);
    setMinimalUi(minimalUi);
  };
}
