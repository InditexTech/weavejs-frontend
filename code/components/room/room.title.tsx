// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { cn } from "@/lib/utils";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";

/** The name of the room. */
export function RoomTitle() {
  const selectionActive = useWeave((state) => state.selection.active);

  const room = useCollaborationRoom((state) => state.room);
  const roomInfo = useCollaborationRoom((state) => state.roomInfo.data);

  return (
    <div
      className={cn(
        "w-full min-w-0 flex flex-nowrap items-center gap-x-2 cursor-default",
        {
          ["pointer-events-none"]: selectionActive,
          ["pointer-events-auto"]: !selectionActive,
        },
      )}
    >
      <>
        <div className="flex flex-1 min-w-0 justify-start items-center gap-2 whitespace-nowrap font-inter text-sm overflow-hidden">
          <div className="font-light min-w-0 truncate">
            {roomInfo?.room?.name || room}
          </div>
        </div>
      </>
    </div>
  );
}
