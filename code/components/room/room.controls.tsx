// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useCollaborationRoom } from "@/store/store";
import { useIAChat } from "@/store/ia-chat";
import { ZoomToolbar } from "../room-components/toolbars/zoom.toolbar";
import { AIToolbar } from "../room-components/toolbars/ai.toolbar";
import { GroupsContextToolbar } from "../room-components/toolbars/groups-context.toolbar";
import { RoomActions } from "./room.actions";

/** Who is in the room, what is made of it, and the account. */
export const RoomAccountBar = ({
  children,
}: Readonly<{ children?: React.ReactNode }>) => (
  <div className="flex justify-between items-center gap-3">
    <RoomActions />
    {children}
  </div>
);

/** What of the canvas can be changed: the AI prompt, the groups, the view and the zoom. */
export const RoomViewControls = () => {
  const aiEnabled = useIAChat((state) => state.enabled);
  const floating =
    useCollaborationRoom((state) => state.layoutMode) === "floating";

  return (
    <div className="flex justify-end items-center gap-1 empty:hidden">
      {aiEnabled && <AIToolbar />}
      <GroupsContextToolbar />
      {!floating && <ZoomToolbar />}
    </div>
  );
};
