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
  Cookie,
  DoorOpen,
  ExternalLink,
  Link2,
  Pencil,
  Scale,
  Settings2,
  ShieldCheck,
} from "lucide-react";
import { DOCUMENTATION_URL, GITHUB_URL } from "@/lib/constants";
import { LEGAL_PAGES } from "@/lib/legal-pages";
import {
  getSessionConfig,
  setSessionConfig,
} from "@/components/utils/session-config";
import { useIAChat } from "@/store/ia-chat";
import { useExportPageToImageServerSide } from "../room-components/hooks/use-export-page-to-image-server-side";
import { HelpDrawerTrigger } from "../room-components/help/help-drawer";
import { useIsRoomReady } from "../room-components/hooks/use-is-room-ready";
import { formatForDisplay } from "@tanstack/react-hotkeys";
import { MENU_ITEM, MENU_SURFACE } from "./room.menu-style";
import { isBrushLabEnabled } from "@/lib/brush-lab/flag";

const ITEM = MENU_ITEM;
const SURFACE = MENU_SURFACE;
const SUB = MENU_ITEM;

const LEGAL_ICONS: Record<string, React.ReactNode> = {
  "/cookies-policy": <Cookie strokeWidth={1.25} />,
  "/legal-notice": <Scale strokeWidth={1.25} />,
  "/privacy-policy": <ShieldCheck strokeWidth={1.25} />,
};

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
          "group rounded-none cursor-pointer outline-none",
          "focus-visible:ring-2 focus-visible:ring-[#0d99ff] focus-visible:ring-offset-1",
        )}
      >
        <div className="flex gap-[2px] justify-center items-center w-[40px] h-[32px]">
          <span
            className={cn(
              "[&_img]:!w-[26px] [&_img]:!h-[19px] block origin-center transition-transform duration-150 ease-out motion-reduce:transition-none",
              "group-hover:scale-110 group-active:scale-95",
              { ["scale-110"]: menuOpen },
            )}
          >
            <Logo kind="only-logo" variant="no-text" />
          </span>
          <span
            className={cn(
              "flex transition-transform duration-150 ease-out motion-reduce:transition-none",
              "group-hover:translate-y-[1px]",
              { ["translate-y-[1px]"]: menuOpen },
            )}
          >
            {menuOpen ? (
              <ChevronUp size={10} strokeWidth={1.5} />
            ) : (
              <ChevronDown size={10} strokeWidth={1.5} />
            )}
          </span>
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        onCloseAutoFocus={(e) => {
          e.preventDefault();
        }}
        align="start"
        side="bottom"
        alignOffset={1}
        sideOffset={4}
        className={SURFACE}
      >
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
                variant="destructive"
                className={ITEM}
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
            <DropdownMenuSubContent className={SURFACE}>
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
                <ExternalLink strokeWidth={1.25} /> GitHub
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
                <ExternalLink strokeWidth={1.25} /> Documentation
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className={SUB}>
            <Settings2 strokeWidth={1.25} /> Extra
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className={SURFACE}>
              <DropdownMenuItem
                className={ITEM}
                onPointerDown={handleToggleDiagnostics}
              >
                Diagnostics
                {diagnosticsVisible && (
                  <Check strokeWidth={1.5} className="ml-auto" />
                )}
              </DropdownMenuItem>
              <DropdownMenuItem
                className={ITEM}
                onPointerDown={() => {
                  setConnectionTestsShow(!connectionTestsShow);
                  setMenuOpen(false);
                }}
              >
                Connection testing
                {connectionTestsShow && (
                  <Check strokeWidth={1.5} className="ml-auto" />
                )}
              </DropdownMenuItem>
              {isBrushLabEnabled() && (
                <DropdownMenuItem
                  className={ITEM}
                  onPointerDown={() => {
                    setBrushLabShow(!brushLabShow);
                    setMenuOpen(false);
                  }}
                >
                  Brush Lab
                  {brushLabShow && (
                    <Check strokeWidth={1.5} className="ml-auto" />
                  )}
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
                  IA Capabilities
                  {aiChatEnabled && (
                    <Check strokeWidth={1.5} className="ml-auto" />
                  )}
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                className={ITEM}
                disabled={!isRoomReady}
                onPointerDown={handlePrintToConsoleState}
              >
                Print state to console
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
                Set state snapshot to clipboard
                <DropdownMenuShortcut>
                  {formatForDisplay("Mod+S")}
                </DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        {LEGAL_PAGES.map((page) => (
          <DropdownMenuItem key={page.to} asChild className={ITEM}>
            <a href={page.to} target="_blank" rel="noopener noreferrer">
              {LEGAL_ICONS[page.to]} {page.title}
            </a>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem className={ITEM} onPointerDown={handleExitRoom}>
          <DoorOpen strokeWidth={1.25} /> Exit
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
