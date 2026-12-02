// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useCollaborationRoom, type LayoutMode } from "@/store/store";
import {
  getSessionConfig,
  setSessionConfig,
} from "@/components/utils/session-config";

/** Changes the layout of the room, and keeps the choice for the room. */
export function useChooseLayout() {
  const roomInfo = useCollaborationRoom((state) => state.roomInfo.data);
  const layoutMode = useCollaborationRoom((state) => state.layoutMode);
  const setLayoutMode = useCollaborationRoom((state) => state.setLayoutMode);

  return (
    mode: LayoutMode = layoutMode === "docked" ? "floating" : "docked",
  ) => {
    if (roomInfo) {
      const room = roomInfo.room.roomId;
      const sessionConfig = getSessionConfig(room);
      sessionConfig.layoutMode = mode;
      setSessionConfig(room, sessionConfig);
    }
    setLayoutMode(mode);
  };
}
