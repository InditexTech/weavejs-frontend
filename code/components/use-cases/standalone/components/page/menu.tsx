// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { Hotkey } from "@/components/ui/hotkey";
import React from "react";
import { cn } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import { useWeave } from "@inditextech/weave-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuShortcut,
} from "@/components/ui/dropdown-menu";
import { Logo } from "@/components/utils/logo";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import { useStandaloneUseCase } from "../../store/store";
import { useCollaborationRoom } from "@/store/store";
import {
  WEAVE_NODES_SELECTION_KEY,
  type WeaveNodesSelectionPlugin,
} from "@inditextech/weave-sdk";
import { DOCUMENTATION_URL, GITHUB_URL } from "@/lib/constants";
import { LEGAL_PAGES } from "@/lib/legal-pages";
import { openCookieSettings } from "@/lib/onetrust";
import { useRoomView } from "@/components/room-components/hooks/use-room-view";
import { HelpDrawerTrigger } from "@/components/room-components/help/help-drawer";
import { MENU_ITEM, MENU_SURFACE } from "@/components/room/room.menu-style";

/** The menu of the logo, at the top of the strip: the same trigger as the room's. */
export function Menu() {
  const navigate = useNavigate();

  const instance = useWeave((state) => state.instance);
  const weaveConnectionStatus = useWeave((state) => state.connection.status);

  const canUndo = useWeave((state) => state.undoRedo.canUndo);
  const canRedo = useWeave((state) => state.undoRedo.canRedo);
  const view = useRoomView();

  const instanceId = useStandaloneUseCase((state) => state.instanceId);
  const setUser = useStandaloneUseCase((state) => state.setUser);
  const setInstanceId = useStandaloneUseCase((state) => state.setInstanceId);
  const setManagingImageId = useStandaloneUseCase(
    (state) => state.setManagingImageId,
  );

  const room = useCollaborationRoom((state) => state.room);
  const roomInfo = useCollaborationRoom((state) => state.roomInfo.data);
  const setRoomsRoomId = useCollaborationRoom((state) => state.setRoomsRoomId);
  const setRoomsDeleteVisible = useCollaborationRoom(
    (state) => state.setRoomsDeleteVisible,
  );

  const [menuOpen, setMenuOpen] = React.useState(false);

  const handleExitRoom = React.useCallback(async () => {
    sessionStorage.removeItem(`weave.js_standalone_${instanceId}`);
    setMenuOpen(false);
    await instance?.getStore().disconnect();
    setUser(undefined);
    setInstanceId("undefined");
    setManagingImageId(null);
    navigate({
      to: "/use-cases/design-review",
      viewTransition: { types: ["back-to-rooms"] },
    });
  }, [
    instance,
    instanceId,
    navigate,
    setInstanceId,
    setManagingImageId,
    setUser,
  ]);

  const handleDeleteRoom = React.useCallback(() => {
    setMenuOpen(false);
    setRoomsRoomId(room ?? "");
    setRoomsDeleteVisible(true);
  }, [room, setRoomsRoomId, setRoomsDeleteVisible]);

  const handlePrintToConsoleState = React.useCallback(() => {
    if (instance) {
      // eslint-disable-next-line no-console
      console.log({
        appState: JSON.parse(JSON.stringify(instance.getStore().getState())),
      });
    }
    setMenuOpen(false);
  }, [instance]);

  const handleSelectAll = React.useCallback(() => {
    instance
      ?.getPlugin<WeaveNodesSelectionPlugin>(WEAVE_NODES_SELECTION_KEY)
      ?.selectAll();
  }, [instance]);

  const connected =
    weaveConnectionStatus === WEAVE_STORE_CONNECTION_STATUS.CONNECTED;

  return (
    <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
      <DropdownMenuTrigger
        aria-label="Image menu"
        className={cn(
          "group rounded-none cursor-pointer outline-none",
          "transition-[background-color,transform] duration-100 motion-reduce:transition-none hover:bg-[#f2f2f2] aria-expanded:bg-[#e5e5e5] active:scale-[0.96]",
          "focus-visible:ring-2 focus-visible:ring-[#0d99ff] focus-visible:ring-offset-1",
        )}
      >
        <div className="flex gap-[2px] justify-center items-center size-[40px]">
          <span className="[&_img]:!w-[26px] [&_img]:!h-[19px] block origin-center">
            <Logo kind="only-logo" variant="no-text" />
          </span>
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        onCloseAutoFocus={(e) => {
          e.preventDefault();
        }}
        align="start"
        side="bottom"
        alignOffset={0}
        sideOffset={4}
        className={MENU_SURFACE}
      >
        <DropdownMenuItem className={MENU_ITEM} onSelect={handleExitRoom}>
          Back to rooms
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {roomInfo?.roomUser?.role === "owner" &&
          roomInfo?.room.status !== "archived" && (
            <>
              <DropdownMenuItem
                variant="destructive"
                className={MENU_ITEM}
                onSelect={handleDeleteRoom}
              >
                Delete room
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </>
          )}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className={MENU_ITEM}>
            Edit
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className={MENU_SURFACE}>
              <DropdownMenuItem
                className={MENU_ITEM}
                disabled={!connected || !canUndo}
                onSelect={() => instance?.getStore().undoStateStep()}
              >
                Undo
              </DropdownMenuItem>
              <DropdownMenuItem
                className={MENU_ITEM}
                disabled={!connected || !canRedo}
                onSelect={() => instance?.getStore().redoStateStep()}
              >
                Redo
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className={MENU_ITEM}
                disabled={!connected}
                onSelect={handleSelectAll}
              >
                Select all
                <DropdownMenuShortcut>
                  <Hotkey keys={"Mod+Shift+A"} />
                </DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className={MENU_ITEM}>
            View
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className={MENU_SURFACE}>
              <DropdownMenuCheckboxItem
                className={MENU_ITEM}
                disabled={!connected}
                checked={view.commentsVisible}
                onCheckedChange={() => view.toggleComments()}
              >
                Comments
              </DropdownMenuCheckboxItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className={MENU_ITEM}>
            Extra
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className={MENU_SURFACE}>
              <DropdownMenuItem
                className={MENU_ITEM}
                disabled={!connected}
                onSelect={handlePrintToConsoleState}
              >
                Print state to console
                <DropdownMenuShortcut>
                  <Hotkey keys={"Alt+Mod+C"} />
                </DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <HelpDrawerTrigger onClick={() => setMenuOpen(false)} />
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className={MENU_ITEM}
          onSelect={() =>
            window.open(GITHUB_URL, "_blank", "noopener,noreferrer")
          }
        >
          Github repo
        </DropdownMenuItem>
        <DropdownMenuItem
          className={MENU_ITEM}
          onSelect={() =>
            window.open(DOCUMENTATION_URL, "_blank", "noopener,noreferrer")
          }
        >
          Documentation
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {LEGAL_PAGES.map((page) => (
          <DropdownMenuItem key={page.to} asChild className={MENU_ITEM}>
            <a href={page.to} target="_blank" rel="noopener noreferrer">
              {page.title}
            </a>
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem className={MENU_ITEM} onSelect={openCookieSettings}>
          Cookie settings
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
