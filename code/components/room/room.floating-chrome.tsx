// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useCollaborationRoom } from "@/store/store";
import { ROOM_FLOAT_GAP } from "@/lib/room-layout";
import { RoomMenu } from "./room.menu";
import { RoomFloatingTitle } from "./room.floating-title";
import { RoomLayoutButton } from "./room.layout-button";
import { RoomConnectionRibbon } from "./room.connection-ribbon";

const CARD =
  "absolute z-[3] bg-white border-[0.5px] border-[#c9c9c9] shadow-surface";

/**
 * What stays on the canvas when the interface is minimized, at its left: the
 * logo menu, the room name and the button that expands the interface back.
 * Room status (memory, build) is not shown here. The strip and the panel are gone. Who is in the room, the share, the zoom and the rest are in the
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
      <RoomConnectionRibbon />
      <div
        data-room-ui=""
        aria-label="Room"
        role="group"
        style={{
          top: `calc(${ROOM_FLOAT_GAP}px + var(--room-ruler, 0px))`,
          left: `calc(${ROOM_FLOAT_GAP}px + var(--room-ruler, 0px))`,
          width: "max-content",
          maxWidth: 320,
        }}
        className={`${CARD} flex h-[44px] items-center overflow-hidden`}
      >
        <RoomMenu />
        <div className="min-w-0 flex-1 flex items-stretch self-stretch px-[8px]">
          <RoomFloatingTitle />
        </div>
        <div className="flex self-stretch">
          <RoomLayoutButton tooltipSide="right" className="h-full w-[44px]" />
        </div>
      </div>
    </>
  );
};
