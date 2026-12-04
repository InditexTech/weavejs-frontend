// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useCollaborationRoom } from "@/store/store";
import { ROOM_FLOAT_GAP } from "@/lib/room-layout";
import { RoomRailStatus } from "./room.rail-status";
import { RoomMenu } from "./room.menu";
import { RoomTitle } from "./room.title";
import { RoomLayoutButton } from "./room.layout-button";

const CARD =
  "absolute z-[3] bg-white border-[0.5px] border-[#c9c9c9] drop-shadow";

/**
 * What stays on the canvas when the interface is minimized, at its left: the
 * logo menu, the room name and the button that expands the interface back,
 * and what is going on in the room. The strip and the panel are gone. Who is in the room, the share, the zoom and the rest are in the
 * sidebar at the right, as they are when it is docked.
 */
export const RoomFloatingChrome = () => {
  const floating =
    useCollaborationRoom((state) => state.layoutMode) === "floating";
  const uiHidden = useCollaborationRoom((state) => state.uiHidden);
  const imageCroppingEnabled = useCollaborationRoom(
    (state) => state.images.cropping.enabled,
  );

  if (!floating || uiHidden || imageCroppingEnabled) return null;

  return (
    <>
      <div
        data-room-ui=""
        aria-label="Room"
        role="group"
        style={{
          top: ROOM_FLOAT_GAP,
          left: ROOM_FLOAT_GAP,
          width: "max-content",
          maxWidth: 280,
        }}
        className={`${CARD} flex h-[44px] items-center overflow-hidden p-[2px]`}
      >
        <RoomMenu />
        <div className="min-w-0 flex-1 flex items-center px-[8px]">
          <RoomTitle />
        </div>
        <div className="flex items-center">
          <RoomLayoutButton tooltipSide="right" />
        </div>
      </div>
      <div
        data-room-ui=""
        style={{ bottom: ROOM_FLOAT_GAP, left: ROOM_FLOAT_GAP }}
        className="w-[40px] empty:hidden"
      >
        <RoomRailStatus showBuild={false} />
      </div>
    </>
  );
};
