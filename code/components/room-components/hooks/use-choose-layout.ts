// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { flushSync } from "react-dom";
import { useCollaborationRoom, type LayoutMode } from "@/store/store";
import {
  getSessionConfig,
  setSessionConfig,
} from "@/components/utils/session-config";

type TransitionDocument = Document & {
  startViewTransition?: (update: () => void) => unknown;
};

/** Runs the change inside a cross-fade of the page, when the browser can and the user allows it. */
const withTransition = (update: () => void) => {
  const doc = document as TransitionDocument;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!doc.startViewTransition || reduced) {
    update();
    return;
  }

  doc.startViewTransition(() => flushSync(update));
};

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
    withTransition(() => {
      setLayoutMode(mode);
      setMinimalUi(minimalUi);
    });
  };
}
