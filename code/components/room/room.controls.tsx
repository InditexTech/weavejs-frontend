// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useIAChat } from "@/store/ia-chat";
import { Divider } from "../room-components/overlay/divider";
import { ZoomToolbar } from "../room-components/toolbars/zoom.toolbar";
import { ViewToolbar } from "../room-components/toolbars/view.toolbar";
import { AIToolbar } from "../room-components/toolbars/ai.toolbar";
import { GroupsContextToolbar } from "../room-components/toolbars/groups-context.toolbar";
import { ExportToolbar } from "../room-components/toolbars/export.toolbar";
import { RoomUser } from "./room.user";
import { RoomActions } from "./room.actions";

/** Who is in the room, what is made of it, and the account. */
export const RoomAccountBar = ({
  children,
  withExport = true,
}: Readonly<{ children?: React.ReactNode; withExport?: boolean }>) => (
  <div className="flex justify-end items-center gap-3 [&>div:first-child:empty]:hidden">
    <RoomActions withExport={withExport} />
    <Divider className="h-[20px]" />
    <RoomUser />
    {children}
  </div>
);

/** What of the canvas can be changed: the AI prompt, the groups, the view and the zoom. */
export const RoomViewControls = ({
  withExport = false,
}: Readonly<{ withExport?: boolean }>) => {
  const aiEnabled = useIAChat((state) => state.enabled);

  return (
    <div className="flex justify-end items-center gap-1">
      {aiEnabled && <AIToolbar />}
      <GroupsContextToolbar />
      {withExport && <ExportToolbar side="bottom" />}
      <ViewToolbar />
      <ZoomToolbar />
    </div>
  );
};
