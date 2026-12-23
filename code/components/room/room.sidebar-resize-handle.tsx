// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { cn } from "@/lib/utils";
import {
  clampSidebarWidth,
  ROOM_LEFT_WIDTH,
  ROOM_RAIL_WIDTH,
  ROOM_RIGHT_WIDTH,
} from "@/lib/room-layout";
import { useRoomSidebars } from "@/store/room-sidebars";

type SidebarResizeHandleProps = {
  side: "left" | "right";
};

/** The edge of a sidebar that is dragged to make it wider or narrower. */
export const SidebarResizeHandle = ({
  side,
}: Readonly<SidebarResizeHandleProps>) => {
  const setWidth = useRoomSidebars((state) =>
    side === "left" ? state.setLeftWidth : state.setRightWidth,
  );
  const width = useRoomSidebars((state) =>
    side === "left" ? state.leftWidth : state.rightWidth,
  );
  const [dragging, setDragging] = React.useState(false);

  const widthAt = React.useCallback(
    (clientX: number) =>
      side === "left" ? clientX - ROOM_RAIL_WIDTH : window.innerWidth - clientX,
    [side],
  );

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label={side === "left" ? "Resize layers" : "Resize properties"}
      aria-valuenow={width}
      tabIndex={0}
      className={cn(
        "absolute top-0 bottom-0 z-[3] w-[8px] cursor-col-resize touch-none focus-visible:outline-none",
        "after:absolute after:top-0 after:bottom-0 after:w-[2px] after:bg-transparent hover:after:bg-[#0d99ff] focus-visible:after:bg-[#0d99ff]",
        side === "left"
          ? "right-[-4px] after:left-[3px]"
          : "left-[-4px] after:left-[3px]",
        { "after:!bg-[#0d99ff]": dragging },
      )}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        setDragging(true);
      }}
      onPointerMove={(event) => {
        if (!dragging) return;
        setWidth(widthAt(event.clientX));
      }}
      onPointerUp={(event) => {
        event.currentTarget.releasePointerCapture(event.pointerId);
        setDragging(false);
      }}
      onDoubleClick={() =>
        setWidth(side === "left" ? ROOM_LEFT_WIDTH : ROOM_RIGHT_WIDTH)
      }
      onKeyDown={(event) => {
        const step = event.shiftKey ? 32 : 8;
        const toward = side === "left" ? 1 : -1;
        if (event.key === "ArrowLeft") {
          setWidth(clampSidebarWidth(width - step * toward));
        } else if (event.key === "ArrowRight") {
          setWidth(clampSidebarWidth(width + step * toward));
        }
      }}
    />
  );
};
