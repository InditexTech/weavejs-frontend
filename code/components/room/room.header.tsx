// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { cn } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import { useWeave } from "@inditextech/weave-react";
import { Badge } from "@/components/ui/badge";
import { useCollaborationRoom } from "@/store/store";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuShortcut,
  DropdownMenuPortal,
  DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";
import { Logo } from "@/components/utils/logo";
import {
  ChevronDown,
  ChevronUp,
  Check,
  ExternalLink,
  SquarePen,
} from "lucide-react";
import { DOCUMENTATION_URL, GITHUB_URL } from "@/lib/constants";
import {
  getSessionConfig,
  setSessionConfig,
} from "@/components/utils/session-config";
import { useIAChat } from "@/store/ia-chat";
import { useExportPageToImageServerSide } from "../room-components/hooks/use-export-page-to-image-server-side";
import { HelpDrawerTrigger } from "../room-components/help/help-drawer";
import { Divider } from "../room-components/overlay/divider";
import { RightSidebarToolbar } from "../room-components/toolbars/right-sidebar.toolbar";
import { LeftSidebarToolbar } from "../room-components/toolbars/left-sidebar.toolbar";
import { ToolbarButton } from "../room-components/toolbar/toolbar-button";
import { RoomUser } from "./room.user";
import { RoomActions } from "./room.actions";
import { useLoadRoomUserConfig } from "../room-components/hooks/use-load-room-user-config";
import { useIsRoomReady } from "../room-components/hooks/use-is-room-ready";
import { formatForDisplay } from "@tanstack/react-hotkeys";
import { isBrushLabEnabled } from "@/lib/brush-lab/flag";

export function RoomHeader() {
  const navigate = useNavigate();

  const AI_AVAILABLE = import.meta.env.VITE_AI_AVAILABLE === "true";

  const instance = useWeave((state) => state.instance);
  const selectionActive = useWeave((state) => state.selection.active);
  const isRoomSwitching = useWeave((state) => state.room.switching);

  const room = useCollaborationRoom((state) => state.room);
  const roomInfo = useCollaborationRoom((state) => state.roomInfo.data);
  const actualPageElement = useCollaborationRoom(
    (state) => state.pages.actualPageElement,
  );
  const pagesListVisible = useCollaborationRoom(
    (state) => state.pages.listVisible,
  );
  const setPagesListVisible = useCollaborationRoom(
    (state) => state.setPagesListVisible,
  );
  const setPagesGridVisible = useCollaborationRoom(
    (state) => state.setPagesGridVisible,
  );

  const brushLabShow = useCollaborationRoom((state) => state.brushLab.show);
  const setBrushLabShow = useCollaborationRoom(
    (state) => state.setBrushLabShow,
  );
  const connectionTestsShow = useCollaborationRoom(
    (state) => state.connection.tests.show,
  );
  const setConnectionTestsShow = useCollaborationRoom(
    (state) => state.setConnectionTestsShow,
  );
  const setRoomsRoomId = useCollaborationRoom((state) => state.setRoomsRoomId);
  const setRoomsPageId = useCollaborationRoom((state) => state.setRoomsPageId);
  const setRoomsPageEditVisible = useCollaborationRoom(
    (state) => state.setRoomsPageEditVisible,
  );
  const setRoomsAccessVisible = useCollaborationRoom(
    (state) => state.setRoomsAccessVisible,
  );
  const setRoomsEditVisible = useCollaborationRoom(
    (state) => state.setRoomsEditVisible,
  );
  const setRoomsDeleteVisible = useCollaborationRoom(
    (state) => state.setRoomsDeleteVisible,
  );

  const viewType = useCollaborationRoom((state) => state.viewType);
  const showLeftSidebarFloating = useCollaborationRoom(
    (state) => state.showLeftSidebarFloating,
  );

  const diagnosticsVisible = useCollaborationRoom(
    (state) => state.ui.diagnostics.visible,
  );
  const setUIDiagnosticsVisible = useCollaborationRoom(
    (state) => state.setUIDiagnosticsVisible,
  );

  const aiChatEnabled = useIAChat((state) => state.enabled);
  const setAiChatSetupVisible = useIAChat((state) => state.setSetupVisible);

  const [menuOpen, setMenuOpen] = React.useState(false);

  const { handlePrintStateSnapshotToClipboard } =
    useExportPageToImageServerSide();

  useLoadRoomUserConfig();

  const isRoomReady = useIsRoomReady();

  const handleToggleDiagnostics = React.useCallback(() => {
    if (!roomInfo) {
      return;
    }

    const roomId = roomInfo.room.roomId;

    const sessionConfig = getSessionConfig(roomId);
    sessionConfig.ui.diagnostics.visible = !diagnosticsVisible;
    setSessionConfig(roomId, sessionConfig);

    setUIDiagnosticsVisible(!diagnosticsVisible);
    setMenuOpen(false);
  }, [roomInfo, diagnosticsVisible, setUIDiagnosticsVisible]);

  const handleEditRoom = React.useCallback(async () => {
    setMenuOpen(false);
    setRoomsRoomId(room ?? "");
    setRoomsEditVisible(true);
  }, [room, setRoomsRoomId, setRoomsEditVisible]);

  const handleAccessLinkRoom = React.useCallback(async () => {
    setMenuOpen(false);
    setRoomsRoomId(room ?? "");
    setRoomsAccessVisible(true);
  }, [room, setRoomsRoomId, setRoomsAccessVisible]);

  const handleArchiveRoom = React.useCallback(async () => {
    setMenuOpen(false);
    setRoomsRoomId(room ?? "");
    setRoomsDeleteVisible(true);
  }, [room, setRoomsRoomId, setRoomsDeleteVisible]);

  const handleExitRoom = React.useCallback(async () => {
    sessionStorage.removeItem(`weave.js_${room}`);
    await instance?.getStore().disconnect();
    setMenuOpen(false);
    navigate({ to: "/rooms" });
  }, [instance, room, navigate]);

  const handlePrintToConsoleState = React.useCallback(() => {
    if (instance) {
      // eslint-disable-next-line no-console
      console.log({
        appState: JSON.parse(JSON.stringify(instance.getStore().getState())),
      });
    }
    setMenuOpen(false);
  }, [instance]);

  return (
    <>
      <div
        className={cn("w-auto z-2 flex gap-1 justify-start items-center", {
          ["pointer-events-none"]: selectionActive,
          ["pointer-events-auto"]: !selectionActive,
          ["absolute top-0 left-0 right-0 bg-white border-b-[0.5px] border-[#c9c9c9]"]:
            viewType === "floating",
          ["h-[57px] border-b-[0.5px] border-[#c9c9c9]"]: viewType === "fixed",
        })}
      >
        <div
          className={cn(
            "w-full bg-white flex justify-between items-center gap-0 py-0",
            {
              ["px-[16px]"]: viewType === "floating",
              ["px-[24px]"]: viewType === "fixed",
            },
          )}
        >
          <div className="w-full flex justify-start items-center gap-3">
            <DropdownMenu
              open={menuOpen}
              onOpenChange={(open: boolean) => {
                setMenuOpen(open);
              }}
            >
              <DropdownMenuTrigger
                className={cn(
                  "rounded-none cursor-pointer focus:outline-none",
                  {
                    ["font-normal"]: menuOpen,
                    ["font-extralight"]: !menuOpen,
                  },
                )}
              >
                <div className="flex gap-1 justify-start items-center min-w-[50px]">
                  <div className="h-[54px] flex justify-start items-center">
                    <Logo kind="only-logo" variant="no-text" />
                  </div>
                  {menuOpen ? (
                    <ChevronUp size={16} strokeWidth={1} />
                  ) : (
                    <ChevronDown size={16} strokeWidth={1} />
                  )}
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                onCloseAutoFocus={(e) => {
                  e.preventDefault();
                }}
                align="start"
                side="bottom"
                alignOffset={-8}
                sideOffset={8}
                className="font-inter rounded-none !shadow-none !drop-shadow"
              >
                {roomInfo?.roomUser?.role === "owner" && (
                  <DropdownMenuItem
                    disabled={!isRoomReady}
                    className="text-xs cursor-pointer hover:rounded-none"
                    onPointerDown={handleEditRoom}
                  >
                    Edit
                  </DropdownMenuItem>
                )}
                {/* <DropdownMenuItem
                  className="text-xs cursor-pointer hover:rounded-none"
                  disabled={
                    weaveConnectionStatus !==
                    WEAVE_STORE_CONNECTION_STATUS.CONNECTED
                  }
                  onPointerDown={() => {
                    setConfigurationOpen(true);
                    setMenuOpen(false);
                  }}
                >
                  Configuration
                </DropdownMenuItem> */}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  disabled={!isRoomReady}
                  className="text-xs cursor-pointer hover:rounded-none"
                  onPointerDown={handleAccessLinkRoom}
                >
                  Access link
                </DropdownMenuItem>
                {roomInfo?.roomUser?.role === "owner" &&
                  roomInfo?.room.status !== "archived" && (
                    <>
                      <DropdownMenuItem
                        disabled={!isRoomReady}
                        className="text-xs cursor-pointer text-[#ff2c2c] hover:rounded-none"
                        onPointerDown={handleArchiveRoom}
                      >
                        Archive
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  )}
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger className="text-xs rounded-none">
                    Help
                  </DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent className="rounded-none">
                      <HelpDrawerTrigger
                        onClick={() => {
                          setMenuOpen(false);
                        }}
                      />
                      <DropdownMenuItem
                        className="text-xs cursor-pointer hover:rounded-none"
                        onPointerDown={() => {
                          window.open(
                            GITHUB_URL,
                            "_blank",
                            "noopener,noreferrer",
                          );
                        }}
                      >
                        <ExternalLink size={16} strokeWidth={1} /> GitHub
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-xs cursor-pointer hover:rounded-none"
                        onPointerDown={() => {
                          window.open(
                            DOCUMENTATION_URL,
                            "_blank",
                            "noopener,noreferrer",
                          );
                        }}
                      >
                        <ExternalLink size={16} strokeWidth={1} /> Documentation
                      </DropdownMenuItem>
                    </DropdownMenuSubContent>
                  </DropdownMenuPortal>
                </DropdownMenuSub>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger className="text-xs rounded-none">
                    Extra
                  </DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent className="rounded-none">
                      <DropdownMenuItem
                        className="text-xs cursor-pointer hover:rounded-none"
                        onPointerDown={handleToggleDiagnostics}
                      >
                        {diagnosticsVisible ? (
                          <Check size={16} strokeWidth={1} />
                        ) : (
                          <div className="w-[16px] h-[16px]" />
                        )}
                        Diagnostics
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-xs cursor-pointer hover:rounded-none"
                        onPointerDown={() => {
                          setConnectionTestsShow(!connectionTestsShow);
                          setMenuOpen(false);
                        }}
                      >
                        {connectionTestsShow ? (
                          <Check size={16} strokeWidth={1} />
                        ) : (
                          <div className="w-[16px] h-[16px]" />
                        )}
                        Connection testing
                      </DropdownMenuItem>
                      {isBrushLabEnabled() && (
                        <DropdownMenuItem
                          className="text-xs cursor-pointer hover:rounded-none"
                          onPointerDown={() => {
                            setBrushLabShow(!brushLabShow);
                            setMenuOpen(false);
                          }}
                        >
                          {brushLabShow ? (
                            <Check size={16} strokeWidth={1} />
                          ) : (
                            <div className="w-[16px] h-[16px]" />
                          )}
                          Brush Lab
                        </DropdownMenuItem>
                      )}
                      {AI_AVAILABLE && (
                        <DropdownMenuItem
                          className="text-xs cursor-pointer hover:rounded-none"
                          disabled={
                            !isRoomReady || (isRoomReady && aiChatEnabled)
                          }
                          onPointerDown={() => {
                            setAiChatSetupVisible(true);
                            setMenuOpen(false);
                          }}
                        >
                          {aiChatEnabled ? (
                            <Check size={16} strokeWidth={1} />
                          ) : (
                            <div className="w-[16px] h-[16px]" />
                          )}
                          IA Capabilities
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem
                        className="text-xs cursor-pointer hover:rounded-none w-full"
                        disabled={!isRoomReady}
                        onPointerDown={handlePrintToConsoleState}
                      >
                        <div className="w-[16px] h-[16px]" /> Print state to
                        console
                        <DropdownMenuShortcut>
                          {formatForDisplay("Alt+Mod+C")}
                        </DropdownMenuShortcut>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-xs cursor-pointer hover:rounded-none w-full"
                        disabled={!isRoomReady}
                        onPointerDown={() => {
                          handlePrintStateSnapshotToClipboard();
                          setMenuOpen(false);
                        }}
                      >
                        <div className="w-[16px] h-[16px]" /> Set state snapshot
                        to clipboard
                        <DropdownMenuShortcut>
                          {formatForDisplay("Mod+S")}
                        </DropdownMenuShortcut>
                      </DropdownMenuItem>
                    </DropdownMenuSubContent>
                  </DropdownMenuPortal>
                </DropdownMenuSub>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-xs cursor-pointer hover:rounded-none"
                  onPointerDown={handleExitRoom}
                >
                  Exit
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {/* <Divider className="h-[20px]" /> */}
            {/* <Badge variant="outline" className="cursor-pointer ml-1 text-base">
              {room}
            </Badge> */}
            {viewType === "floating" && (
              <>
                <div className="flex justify-start w-auto max-w-[400px] items-center gap-2 whitespace-nowrap font-inter text-lg overflow-hidden text-ellipsis">
                  <Badge variant="secondary" className="text-sm font-mono">
                    Room
                  </Badge>
                  <div className="font-light max-w-[calc(100%-52px)] truncate">
                    {roomInfo?.room?.name || room}
                  </div>
                </div>
                <ToolbarButton
                  icon={<SquarePen strokeWidth={1} />}
                  onClick={() => {
                    setRoomsRoomId(actualPageElement.roomId ?? "");
                    setRoomsPageId(actualPageElement.pageId ?? "");
                    setRoomsEditVisible(true);
                  }}
                  disabled={isRoomSwitching || !isRoomReady}
                  label={
                    <div className="flex gap-3 justify-start items-center">
                      <p>Edit room</p>
                    </div>
                  }
                  size="small"
                  variant="squared"
                  tooltipSideOffset={14}
                  tooltipSide="top"
                  tooltipAlign="center"
                />
                {actualPageElement && (
                  <>
                    <Divider className="h-[20px]" />
                    <div
                      role="button"
                      className={cn(
                        "cursor-pointer w-auto max-w-[400px] flex justify-start whitespace-nowrap items-center gap-2 text-lg focus:outline-none",
                        {
                          ["hover:text-muted-foreground"]: !(
                            isRoomSwitching || !isRoomReady
                          ),
                          ["pointer-events-none cursor-default text-black opacity-50"]:
                            isRoomSwitching || !isRoomReady,
                        },
                      )}
                      onClick={() => {
                        setPagesGridVisible(false);
                        setPagesListVisible(!pagesListVisible);
                      }}
                    >
                      <Badge variant="secondary" className="text-sm font-mono">
                        Page
                      </Badge>
                      <div className="font-light max-w-[calc(100%-52px)] truncate">
                        {actualPageElement.name}
                      </div>
                    </div>
                    <ToolbarButton
                      icon={<SquarePen strokeWidth={1} />}
                      onClick={(e) => {
                        e.stopPropagation();
                        setRoomsRoomId(actualPageElement.roomId ?? "");
                        setRoomsPageId(actualPageElement.pageId ?? "");
                        setRoomsPageEditVisible(true);
                      }}
                      disabled={isRoomSwitching || !isRoomReady}
                      label={
                        <div className="flex gap-3 justify-start items-center">
                          <p>Edit page</p>
                        </div>
                      }
                      size="small"
                      variant="squared"
                      tooltipSideOffset={14}
                      tooltipSide="top"
                      tooltipAlign="center"
                    />
                  </>
                )}
              </>
            )}
            {viewType === "floating" &&
              !showLeftSidebarFloating &&
              isRoomReady &&
              !isRoomSwitching && (
                <>
                  <LeftSidebarToolbar />
                </>
              )}
          </div>
          {viewType === "floating" && (
            <div className="w-full flex justify-end items-center gap-3 [&>div:first-child:empty]:hidden">
              <RoomActions />
              <Divider className="h-[20px]" />
              <RoomUser />
              <RightSidebarToolbar />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
