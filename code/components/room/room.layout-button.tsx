// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { Maximize2, Minimize2 } from "lucide-react";
import { formatForDisplay } from "@tanstack/react-hotkeys";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { useChooseLayout } from "../room-components/hooks/use-choose-layout";
import { ToolbarButton } from "../room-components/toolbar/toolbar-button";

/**
 * Minimizes the interface to leave the canvas the room, or expands it back:
 * docked it is the first, floating the second.
 */
export const RoomLayoutButton = ({
  tooltipSide = "bottom",
}: Readonly<{ tooltipSide?: "bottom" | "right" | "left" | "top" }>) => {
  const isRoomSwitching = useWeave((state) => state.room.switching);
  const docked = useCollaborationRoom((state) => state.layoutMode) === "docked";
  const choose = useChooseLayout();

  const label = docked ? "Minimize UI" : "Expand UI";

  return (
    <ToolbarButton
      icon={
        docked ? <Minimize2 strokeWidth={1} /> : <Maximize2 strokeWidth={1} />
      }
      ariaLabel={label}
      disabled={isRoomSwitching}
      onClick={() => choose()}
      label={
        <div className="flex gap-3 justify-start items-center">
          <p>{label}</p>
          <span className="text-xs opacity-70">
            {formatForDisplay("Mod+Shift+\\\\")}
          </span>
        </div>
      }
      size="small"
      variant="squared"
      tooltipSideOffset={8}
      tooltipSide={tooltipSide}
      tooltipAlign="center"
    />
  );
};
