// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { changeGuides } from "../room-components/hooks/guides-preference";
import { useGuidesLock } from "../room-components/hooks/guides-lock";
import { markRoomLeft } from "@/lib/just-left";
import { Hotkey } from "@/components/ui/hotkey";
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
  DropdownMenuCheckboxItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuShortcut,
  DropdownMenuPortal,
  DropdownMenuSubContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import { useTextToolPref, type TextToolKind } from "@/store/text-tool-pref";
import { Logo } from "@/components/utils/logo";
import { Check } from "lucide-react";
import { DOCUMENTATION_URL, GITHUB_URL } from "@/lib/constants";
import { LEGAL_PAGES } from "@/lib/legal-pages";
import { openCookieSettings } from "@/lib/onetrust";
import {
  getSessionConfig,
  setSessionConfig,
} from "@/components/utils/session-config";
import { useExportPageToImageServerSide } from "../room-components/hooks/use-export-page-to-image-server-side";
import { HelpDrawerTrigger } from "../room-components/help/help-drawer";
import { useIsRoomReady } from "../room-components/hooks/use-is-room-ready";
import { toggleAllGuides } from "../room-components/hooks/toggle-all-guides";
import { MENU_ITEM, MENU_SURFACE } from "./room.menu-style";
import { useChooseLayout } from "../room-components/hooks/use-choose-layout";
import { useToolHintPrefs } from "@/store/tool-hint";
import { useRoomView } from "../room-components/hooks/use-room-view";
import { useDuplicatePage } from "../room-components/hooks/use-duplicate-page";
import { useCreatePage } from "../room-components/hooks/use-create-page";
import { useSwitchPage } from "../room-components/hooks/use-switch-page";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  WEAVE_NODES_SELECTION_KEY,
  WEAVE_NODES_SNAPPING_PLUGIN_KEY,
  type WeaveNodesSelectionPlugin,
  type WeaveNodesSnappingPlugin,
} from "@inditextech/weave-sdk";

const ITEM = MENU_ITEM;
const SURFACE = MENU_SURFACE;
const SUB = MENU_ITEM;

export function RoomMenu() {
  const setLeavingRoom = useCollaborationRoom((state) => state.setLeavingRoom);
  const leaving = useCollaborationRoom((state) => state.leavingRoom);
  const navigate = useNavigate();

  const instance = useWeave((state) => state.instance);

  const room = useCollaborationRoom((state) => state.room);
  const roomInfo = useCollaborationRoom((state) => state.roomInfo.data);

  const connectionTestsShow = useCollaborationRoom(
    (state) => state.connection.tests.show,
  );
  const setConnectionTestsShow = useCollaborationRoom(
    (state) => state.setConnectionTestsShow,
  );
  const setRoomsRoomId = useCollaborationRoom((state) => state.setRoomsRoomId);
  const setRoomsDeleteVisible = useCollaborationRoom(
    (state) => state.setRoomsDeleteVisible,
  );

  const diagnosticsVisible = useCollaborationRoom(
    (state) => state.ui.diagnostics.visible,
  );
  const setUIDiagnosticsVisible = useCollaborationRoom(
    (state) => state.setUIDiagnosticsVisible,
  );

  const textToolPref = useTextToolPref((state) => state.tool);
  const setTextToolPref = useTextToolPref((state) => state.setTool);

  const minimalUi = useCollaborationRoom((state) => state.minimalUi);
  const docked = useCollaborationRoom((state) => state.layoutMode) === "docked";
  const chooseLayout = useChooseLayout();

  const [menuOpen, setMenuOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const [anchor, setAnchor] = React.useState({ align: 0, side: 4 });

  const view = useRoomView();
  const hintsMuted = useToolHintPrefs((state) => state.muted);
  const setHintsMuted = useToolHintPrefs((state) => state.setMuted);
  const canUndo = useWeave((state) => state.undoRedo.canUndo);
  const canRedo = useWeave((state) => state.undoRedo.canRedo);
  const isRoomSwitching = useWeave((state) => state.room.switching);
  const pageAdding = useCollaborationRoom((state) => state.pages.adding);
  const pagesCount = useCollaborationRoom((state) => state.pages.amount);
  const setRoomPageAdding = useCollaborationRoom(
    (state) => state.setRoomPageAdding,
  );
  const duplicatePage = useDuplicatePage();
  const switchPage = useSwitchPage();
  const queryClient = useQueryClient();
  const createToastRef = React.useRef<string | number | null>(null);
  const createPage = useCreatePage({
    roomId: room,
    toastRef: createToastRef,
    onCreated: async (page) => {
      queryClient.invalidateQueries({ queryKey: ["getPages", room ?? ""] });
      queryClient.invalidateQueries({
        queryKey: ["getPagesInfiniteList", room ?? ""],
      });
      await queryClient.invalidateQueries({
        queryKey: ["getAllPages", room ?? ""],
      });
      await switchPage(pagesCount + 1, page.pageId);
      setRoomPageAdding(false);
    },
  });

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

  const handleDeleteRoom = React.useCallback(async () => {
    setMenuOpen(false);
    setRoomsRoomId(room ?? "");
    setRoomsDeleteVisible(true);
  }, [room, setRoomsRoomId, setRoomsDeleteVisible]);

  const handleExitRoom = React.useCallback(async () => {
    sessionStorage.removeItem(`weave.js_${room}`);
    markRoomLeft(room);
    // the connection is closed on purpose: the room must not draw itself as disconnected
    setLeavingRoom(true);
    const disconnecting = instance?.getStore().disconnect();
    navigate({ to: "/rooms", viewTransition: { types: ["back-to-rooms"] } });
    await disconnecting;
  }, [instance, room, navigate, setLeavingRoom]);

  const canDelete =
    roomInfo?.roomUser?.role === "owner" &&
    roomInfo?.room.status !== "archived";
  const pageBusy =
    !isRoomReady || isRoomSwitching || pageAdding || createPage.isPending;

  const handleNewPage = React.useCallback(() => {
    createToastRef.current = toast.loading("Creating page…", {
      duration: Infinity,
    });
    createPage.mutate({ name: "New page", thumbnail: "" });
  }, [createPage]);

  const handleSelectAll = React.useCallback(() => {
    instance
      ?.getPlugin<WeaveNodesSelectionPlugin>(WEAVE_NODES_SELECTION_KEY)
      ?.selectAll();
  }, [instance]);

  const guidesLock = useGuidesLock();

  const getGuidesManager = () =>
    instance
      ?.getPlugin<WeaveNodesSnappingPlugin>(WEAVE_NODES_SNAPPING_PLUGIN_KEY)
      ?.getGuidesManager();

  const guidesVisible = Object.values(
    getGuidesManager()?.getAllCustomGuidesVisible() ?? {},
  ).some(Boolean);

  const handleToggleGuides = React.useCallback(() => {
    const manager = instance
      ?.getPlugin<WeaveNodesSnappingPlugin>(WEAVE_NODES_SNAPPING_PLUGIN_KEY)
      ?.getGuidesManager();
    if (!manager) return;
    if (instance) {
      changeGuides(manager, () => toggleAllGuides(instance, manager));
    }
  }, [instance]);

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
        if (open) {
          // floating: the menu hangs from the white card, not from the logo
          const trigger = triggerRef.current;
          const card = trigger?.closest<HTMLElement>(
            '[data-room-ui][aria-label="Room"]',
          );
          if (trigger && card) {
            const t = trigger.getBoundingClientRect();
            const c = card.getBoundingClientRect();
            setAnchor({
              align: Math.round(c.left - t.left),
              side: Math.round(c.bottom - t.bottom) + 4,
            });
          } else {
            setAnchor({ align: 0, side: 4 });
          }
        }
        setMenuOpen(open);
      }}
    >
      <DropdownMenuTrigger
        ref={triggerRef}
        aria-label="Room menu"
        className={cn(
          "group rounded-none cursor-pointer outline-none",
          "transition-[background-color,transform] duration-100 motion-reduce:transition-none hover:bg-[#f2f2f2] aria-expanded:bg-[#e5e5e5] active:scale-[0.96]",
          {
            ["[[data-room-ui]_&]:h-full [[data-room-ui]_&]:active:scale-100"]:
              !docked,
          },
          "focus-visible:ring-2 focus-visible:ring-[#0d99ff] focus-visible:ring-offset-1",
        )}
      >
        <div
          className={cn(
            "flex gap-[2px] justify-center items-center size-[40px]",
            {
              ["[[data-room-ui]_&]:h-full [[data-room-ui]_&]:w-[44px]"]:
                !docked,
            },
          )}
        >
          <span
            className={cn(
              "[&_img]:!w-[26px] [&_img]:!h-[19px] block origin-center",
              "[[data-room-ui]_&]:transition-transform [[data-room-ui]_&]:duration-150 [[data-room-ui]_&]:ease-out motion-reduce:transition-none",
              "[[data-room-ui]_&]:group-hover:scale-110 [[data-room-ui]_&]:group-active:scale-95",
              { ["[[data-room-ui]_&]:scale-110"]: menuOpen },
            )}
          >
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
        alignOffset={anchor.align}
        sideOffset={anchor.side}
        className={SURFACE}
      >
        <DropdownMenuItem
          className={ITEM}
          disabled={leaving}
          onSelect={(e) => {
            // the menu stays, to say that it is happening
            e.preventDefault();
            handleExitRoom();
          }}
        >
          {leaving ? "Leaving…" : "Back to rooms"}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className={SUB}>File</DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className={SURFACE}>
              {canDelete && (
                <>
                  <DropdownMenuItem
                    disabled={!isRoomReady}
                    className={ITEM}
                    onSelect={handleDeleteRoom}
                  >
                    Delete room
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuItem
                className={ITEM}
                disabled={pageBusy}
                onSelect={handleNewPage}
              >
                New page
              </DropdownMenuItem>
              <DropdownMenuItem
                className={ITEM}
                disabled={pageBusy}
                onSelect={() => {
                  duplicatePage();
                }}
              >
                Duplicate
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className={SUB}>Edit</DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className={SURFACE}>
              <DropdownMenuItem
                className={ITEM}
                disabled={!isRoomReady || !canUndo}
                onSelect={() => instance?.getStore().undoStateStep()}
              >
                Undo
                <DropdownMenuShortcut>
                  <Hotkey keys={"Mod+Z"} />
                </DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem
                className={ITEM}
                disabled={!isRoomReady || !canRedo}
                onSelect={() => instance?.getStore().redoStateStep()}
              >
                Redo
                <DropdownMenuShortcut>
                  <Hotkey keys={"Mod+Y"} />
                </DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className={ITEM}
                disabled={!isRoomReady}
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
          <DropdownMenuSubTrigger className={SUB}>View</DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className={SURFACE}>
              <DropdownMenuCheckboxItem
                className={ITEM}
                disabled={!isRoomReady}
                checked={view.gridEnabled}
                onCheckedChange={() => view.toggleGrid()}
              >
                Grid
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                className={ITEM}
                disabled={!isRoomReady}
                checked={view.rulersVisible}
                onCheckedChange={() => view.toggleRulers()}
              >
                Rulers
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                className={ITEM}
                disabled={!isRoomReady}
                checked={guidesVisible}
                onCheckedChange={handleToggleGuides}
              >
                Guides
                <DropdownMenuShortcut>
                  <Hotkey keys={"Alt+Mod+G"} />
                </DropdownMenuShortcut>
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                className={ITEM}
                disabled={!isRoomReady}
                checked={guidesLock.locked}
                onCheckedChange={guidesLock.toggleLock}
              >
                Lock guides
                <DropdownMenuShortcut>
                  <Hotkey keys={"Alt+Mod+L"} />
                </DropdownMenuShortcut>
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                className={ITEM}
                disabled={!isRoomReady}
                checked={view.staticGuidesAlways}
                onCheckedChange={() => view.toggleStaticGuides()}
              >
                Always show static guides
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                className={ITEM}
                disabled={!isRoomReady}
                checked={view.referenceAreaVisible}
                onCheckedChange={() => view.toggleReferenceArea()}
              >
                Page bounds
                <DropdownMenuShortcut>
                  <Hotkey keys={"Alt+Mod+A"} />
                </DropdownMenuShortcut>
              </DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                className={ITEM}
                disabled={!isRoomReady}
                checked={view.commentsVisible}
                onCheckedChange={() => view.toggleComments()}
              >
                Comments
                <DropdownMenuShortcut>
                  <Hotkey keys={"Alt+Mod+O"} />
                </DropdownMenuShortcut>
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                className={ITEM}
                disabled={!isRoomReady}
                checked={view.usersPointersVisible}
                onCheckedChange={() => view.toggleUsersPointers()}
              >
                Collaborator cursors
                <DropdownMenuShortcut>
                  <Hotkey keys={"Alt+Mod+K"} />
                </DropdownMenuShortcut>
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                className={ITEM}
                checked={!hintsMuted}
                onCheckedChange={(checked: boolean) => setHintsMuted(!checked)}
              >
                Tool hints
              </DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem
                className={ITEM}
                disabled={!isRoomReady}
                checked={minimalUi}
                onCheckedChange={() =>
                  chooseLayout(minimalUi ? "docked" : "floating", !minimalUi)
                }
              >
                Minimal UI
              </DropdownMenuCheckboxItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className={SUB}>Extra</DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className={SURFACE}>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger className={SUB}>
                  Text Node Kind
                </DropdownMenuSubTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuSubContent className={SURFACE}>
                    <DropdownMenuRadioGroup
                      value={textToolPref}
                      onValueChange={(value) =>
                        setTextToolPref(value as TextToolKind)
                      }
                    >
                      <DropdownMenuRadioItem className={ITEM} value="textTool">
                        Text
                      </DropdownMenuRadioItem>
                      <DropdownMenuRadioItem
                        className={ITEM}
                        value="richTextTool"
                      >
                        Rich Text
                      </DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                  </DropdownMenuSubContent>
                </DropdownMenuPortal>
              </DropdownMenuSub>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger className={SUB}>
                  Diagnostics
                </DropdownMenuSubTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuSubContent className={SURFACE}>
                    <DropdownMenuItem
                      className={ITEM}
                      onSelect={handleToggleDiagnostics}
                    >
                      Memory usage
                      {diagnosticsVisible && (
                        <Check strokeWidth={1.5} className="ml-auto" />
                      )}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className={ITEM}
                      onSelect={() =>
                        setConnectionTestsShow(!connectionTestsShow)
                      }
                    >
                      Connection tester
                      {connectionTestsShow && (
                        <Check strokeWidth={1.5} className="ml-auto" />
                      )}
                    </DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuPortal>
              </DropdownMenuSub>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger className={SUB}>
                  State
                </DropdownMenuSubTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuSubContent className={SURFACE}>
                    <DropdownMenuItem
                      className={ITEM}
                      disabled={!isRoomReady}
                      onSelect={handlePrintToConsoleState}
                    >
                      Print to console
                      <DropdownMenuShortcut>
                        <Hotkey keys={"Alt+Mod+C"} />
                      </DropdownMenuShortcut>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className={ITEM}
                      disabled={!isRoomReady}
                      onSelect={() => handlePrintStateSnapshotToClipboard()}
                    >
                      Copy to clipboard
                      <DropdownMenuShortcut>
                        <Hotkey keys={"Mod+S"} />
                      </DropdownMenuShortcut>
                    </DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuPortal>
              </DropdownMenuSub>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <HelpDrawerTrigger onClick={() => setMenuOpen(false)} />
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className={ITEM}
          onSelect={() =>
            window.open(GITHUB_URL, "_blank", "noopener,noreferrer")
          }
        >
          Github repo
        </DropdownMenuItem>
        <DropdownMenuItem
          className={ITEM}
          onSelect={() =>
            window.open(DOCUMENTATION_URL, "_blank", "noopener,noreferrer")
          }
        >
          Documentation
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {LEGAL_PAGES.map((page) => (
          <DropdownMenuItem key={page.to} asChild className={ITEM}>
            <a href={page.to} target="_blank" rel="noopener noreferrer">
              {page.title}
            </a>
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem className={ITEM} onSelect={openCookieSettings}>
          Cookie settings
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
