// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useWeave } from "@inditextech/weave-react";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import { useCollaborationRoom } from "@/store/store";
import { ROOM_FLOAT_GAP } from "@/lib/room-layout";
import { PagesToolbar } from "../room-components/toolbars/pages.toolbar";
import { MemoryToolbar } from "../room-components/toolbars/memory.toolbar";
import { AsyncAssetsToolbar } from "../room-components/toolbars/async-assets.toolbar";
import { PresentationBuildStatus } from "../room-components/toolbars/presentation.toolbar";
import { RoomMenu } from "./room.menu";
import { RoomTitle } from "./room.title";
import { RoomLayoutButton } from "./room.layout-button";
import { RoomAccountBar, RoomViewControls } from "./room.controls";

const CARD =
  "absolute z-[3] bg-white border-[0.5px] border-[#c9c9c9] rounded-[8px] drop-shadow";

/**
 * What stays on the canvas when the interface is minimized, in its corners: the
 * room and its pages, who is in it and the account, the zoom, and what is going
 * on in the room. The strip and the panel of the left are gone, and nothing brings them back
 * but expanding the interface.
 */
export const RoomFloatingChrome = () => {
  const connected = useWeave(
    (state) =>
      state.connection.status === WEAVE_STORE_CONNECTION_STATUS.CONNECTED,
  );
  const isRoomSwitching = useWeave((state) => state.room.switching);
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
        style={{ top: ROOM_FLOAT_GAP, left: ROOM_FLOAT_GAP, width: 280 }}
        className={`${CARD} flex items-start gap-1 px-[8px] py-[4px]`}
      >
        <RoomMenu />
        <div className="min-w-0 flex-1 flex flex-col gap-1 py-[8px]">
          <RoomTitle />
          {connected && !isRoomSwitching && (
            <div className="flex items-center gap-1 [&>div:first-child:empty]:hidden">
              <PagesToolbar />
            </div>
          )}
        </div>
      </div>
      <div
        data-room-ui=""
        style={{ top: ROOM_FLOAT_GAP, right: ROOM_FLOAT_GAP }}
        className={`${CARD} px-[12px] py-[8px]`}
      >
        <RoomAccountBar>
          <RoomLayoutButton />
        </RoomAccountBar>
      </div>
      <div
        data-room-ui=""
        style={{ bottom: ROOM_FLOAT_GAP, right: ROOM_FLOAT_GAP }}
        className={`${CARD} px-[8px] py-[4px]`}
      >
        <RoomViewControls />
      </div>
      <div
        data-room-ui=""
        style={{ bottom: ROOM_FLOAT_GAP, left: ROOM_FLOAT_GAP }}
        className={`${CARD} hidden has-[*]:flex items-center gap-3 px-[8px]`}
      >
        <MemoryToolbar />
        <AsyncAssetsToolbar />
        <PresentationBuildStatus />
      </div>
    </>
  );
};
