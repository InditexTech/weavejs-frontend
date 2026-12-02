// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { cn } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuShortcut,
  DropdownMenuPortal,
  DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";
import { Logo } from "@/components/utils/logo";
import {
  Archive,
  Check,
  ChevronDown,
  ChevronUp,
  CircleHelp,
  DoorOpen,
  ExternalLink,
  Link2,
  LogOut,
  Pencil,
  Settings2,
} from "lucide-react";
import { DOCUMENTATION_URL, GITHUB_URL } from "@/lib/constants";
import {
  getSessionConfig,
  setSessionConfig,
} from "@/components/utils/session-config";
import { useIAChat } from "@/store/ia-chat";
import { useExportPageToImageServerSide } from "../room-components/hooks/use-export-page-to-image-server-side";
import { HelpDrawerTrigger } from "../room-components/help/help-drawer";
import { useGetSession } from "../room-components/hooks/use-get-session";
import { useSignOut } from "@/store/sign-out";
import { useIsRoomReady } from "../room-components/hooks/use-is-room-ready";
import { formatForDisplay } from "@tanstack/react-hotkeys";
import { isBrushLabEnabled } from "@/lib/brush-lab/flag";

// The items share one size, with an icon at the left of the same size
const ITEM =
  "gap-2 rounded-[4px] text-[13px] cursor-pointer [&_svg]:size-[16px] [&_svg]:shrink-0";
const SUB = `${ITEM} data-[state=open]:bg-accent`;

export function RoomMenu() {
  const navigate = useNavigate();

  const AI_AVAILABLE = import.meta.env.VITE_AI_AVAILABLE === "true";

  const instance = useWeave((state) => state.instance);

  const room = useCollaborationRoom((state) => state.room);
  const roomInfo = useCollaborationRoom((state) => state.roomInfo.data);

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
  const setRoomsAccessVisible = useCollaborationRoom(
    (state) => state.setRoomsAccessVisible,
  );
  const setRoomsEditVisible = useCollaborationRoom(
    (state) => state.setRoomsEditVisible,
  );
  const setRoomsDeleteVisible = useCollaborationRoom(
    (state) => state.setRoomsDeleteVisible,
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

  const { session } = useGetSession();
  const askSignOut = useSignOut((state) => state.ask);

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
    <DropdownMenu
      open={menuOpen}
      onOpenChange={(open: boolean) => {
        setMenuOpen(open);
      }}
    >
      <DropdownMenuTrigger
        aria-label="Room menu"
        className={cn(
          "rounded-[6px] cursor-pointer outline-none transition-colors duration-100 motion-reduce:transition-none",
          "hover:bg-[#f2f2f2] focus-visible:ring-2 focus-visible:ring-[#0d99ff] focus-visible:ring-offset-1",
          { ["bg-[#f2f2f2]"]: menuOpen },
        )}
      >
        <div className="flex gap-[2px] justify-center items-center min-w-0 px-[4px] h-[32px]">
          <span className="[&_img]:!w-[26px] [&_img]:!h-[19px]">
            <Logo kind="only-logo" variant="no-text" />
          </span>
          {menuOpen ? (
            <ChevronUp size={10} strokeWidth={1.5} />
          ) : (
            <ChevronDown size={10} strokeWidth={1.5} />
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
        className="font-inter min-w-[220px] rounded-[8px] border-[0.5px] border-[#c9c9c9] p-[4px] shadow-md"
      >
        {session?.user && (
          <>
            <DropdownMenuLabel className="flex flex-col px-2 py-[6px] font-normal leading-tight">
              <span className="truncate text-[13px] font-normal">
                {session.user.name}
              </span>
              <span className="truncate text-xs font-light text-[#757575]">
                {session.user.email}
              </span>
            </DropdownMenuLabel>
            <DropdownMenuItem
              className={ITEM}
              onSelect={() => {
                setMenuOpen(false);
                askSignOut(async () => {
                  sessionStorage.removeItem(`weave.js_${room}`);
                  await instance?.getStore().disconnect();
                });
              }}
            >
              <LogOut strokeWidth={1.25} /> Sign out
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        {roomInfo?.roomUser?.role === "owner" && (
          <DropdownMenuItem
            disabled={!isRoomReady}
            className={ITEM}
            onPointerDown={handleEditRoom}
          >
            <Pencil strokeWidth={1.25} /> Edit
          </DropdownMenuItem>
        )}
        {/* <DropdownMenuItem
                  className={ITEM}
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
          className={ITEM}
          onPointerDown={handleAccessLinkRoom}
        >
          <Link2 strokeWidth={1.25} /> Access link
        </DropdownMenuItem>
        {roomInfo?.roomUser?.role === "owner" &&
          roomInfo?.room.status !== "archived" && (
            <>
              <DropdownMenuItem
                disabled={!isRoomReady}
                className={cn(ITEM, "text-[#ff2c2c] focus:text-[#ff2c2c]")}
                onPointerDown={handleArchiveRoom}
              >
                <Archive strokeWidth={1.25} /> Archive
              </DropdownMenuItem>
              <DropdownMenuSeparator />
            </>
          )}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className={SUB}>
            <CircleHelp strokeWidth={1.25} /> Help
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className="rounded-[8px] border-[0.5px] border-[#c9c9c9] p-[4px] shadow-md">
              <HelpDrawerTrigger
                onClick={() => {
                  setMenuOpen(false);
                }}
              />
              <DropdownMenuItem
                className={ITEM}
                onPointerDown={() => {
                  window.open(GITHUB_URL, "_blank", "noopener,noreferrer");
                }}
              >
                <ExternalLink size={16} strokeWidth={1} /> GitHub
              </DropdownMenuItem>
              <DropdownMenuItem
                className={ITEM}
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
          <DropdownMenuSubTrigger className={SUB}>
            <Settings2 strokeWidth={1.25} /> Extra
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className="rounded-[8px] border-[0.5px] border-[#c9c9c9] p-[4px] shadow-md">
              <DropdownMenuItem
                className={ITEM}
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
                className={ITEM}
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
                  className={ITEM}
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
                  className={ITEM}
                  disabled={!isRoomReady || (isRoomReady && aiChatEnabled)}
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
                className={ITEM}
                disabled={!isRoomReady}
                onPointerDown={handlePrintToConsoleState}
              >
                <div className="w-[16px] h-[16px]" /> Print state to console
                <DropdownMenuShortcut>
                  {formatForDisplay("Alt+Mod+C")}
                </DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem
                className={ITEM}
                disabled={!isRoomReady}
                onPointerDown={() => {
                  handlePrintStateSnapshotToClipboard();
                  setMenuOpen(false);
                }}
              >
                <div className="w-[16px] h-[16px]" /> Set state snapshot to
                clipboard
                <DropdownMenuShortcut>
                  {formatForDisplay("Mod+S")}
                </DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem className={ITEM} onPointerDown={handleExitRoom}>
          <DoorOpen strokeWidth={1.25} /> Exit
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
