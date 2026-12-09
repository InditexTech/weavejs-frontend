// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { MENU_ITEM, MENU_SURFACE } from "@/components/room/room.menu-style";
import { ChevronDown, ChevronUp } from "lucide-react";
import { SidebarActive, useCollaborationRoom } from "@/store/store";
import { SIDEBAR_ELEMENTS } from "@/lib/constants";
import { useWeave } from "@inditextech/weave-react";
import { useIAChat } from "@/store/ia-chat";
import { formatForDisplay } from "@tanstack/react-hotkeys";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { getTemplates } from "@/api/get-templates";

type SidebarSelectorProps = {
  title: string;
};

export const SidebarSelector = ({ title }: Readonly<SidebarSelectorProps>) => {
  const [menuOpen, setMenuOpen] = React.useState(false);

  const selectedNodes = useWeave((state) => state.selection.nodes);

  const setSidebarActive = useCollaborationRoom(
    (state) => state.setSidebarActive,
  );
  const sidebarActive = useCollaborationRoom((state) => state.sidebar.active);
  const threadsEnabled = useCollaborationRoom(
    (state) => state.features.threads,
  );
  const room = useCollaborationRoom((state) => state.room);
  const docked = useCollaborationRoom((state) => state.layoutMode) === "docked";

  const aiChatEnabled = useIAChat((state) => state.enabled);

  const AI_AVAILABLE = import.meta.env.VITE_AI_AVAILABLE === "true";

  const framesCount = useCollaborationRoom((state) => state.frames.count);
  const { data: templatesCountData } = useQuery({
    queryKey: ["getTemplatesCount", room, "template"],
    queryFn: () => getTemplates(room ?? "", "template", undefined, 0, 1),
    enabled: !!room,
    staleTime: 30_000,
  });
  const templatesTotal =
    (templatesCountData as { total?: number } | undefined)?.total ?? null;

  const formatBadgeCount = (count: number) => (count > 999 ? "+999" : count);

  const sidebarToggle = React.useCallback(
    (element: SidebarActive) => {
      setSidebarActive(element);
    },
    [setSidebarActive],
  );

  // Docked, the strip has a tab for each panel
  if (docked) {
    return (
      <span className="ml-[4px] flex items-center font-inter text-[15px] font-normal leading-[22px]">
        {title}
      </span>
    );
  }

  return (
    <DropdownMenu
      onOpenChange={(open: boolean) => setMenuOpen(open)}
      open={menuOpen}
      modal={false}
    >
      <DropdownMenuTrigger
        className={cn(
          "group flex gap-[6px] rounded-none h-[32px] font-inter font-normal text-[13px] hover:text-[#595959] justify-start items-center cursor-pointer focus:outline-none",
          {
            ["text-[#595959]"]: menuOpen,
          },
        )}
      >
        <span>{title}</span>
        {sidebarActive === SIDEBAR_ELEMENTS.frames && framesCount !== null && (
          <Badge
            variant="secondary"
            className="h-[18px] min-w-[18px] px-1 rounded-none font-inter text-[10px] font-medium tabular-nums transition-colors group-hover:bg-zinc-200 group-hover:text-zinc-500"
          >
            {formatBadgeCount(framesCount)}
          </Badge>
        )}
        {sidebarActive === SIDEBAR_ELEMENTS.templates &&
          templatesTotal !== null && (
            <Badge
              variant="secondary"
              className="h-[18px] min-w-[18px] px-1 rounded-none font-inter text-[10px] font-medium tabular-nums transition-colors group-hover:bg-zinc-200 group-hover:text-zinc-500"
            >
              {formatBadgeCount(templatesTotal)}
            </Badge>
          )}
        {menuOpen ? (
          <ChevronUp size={14} strokeWidth={1.25} />
        ) : (
          <ChevronDown size={14} strokeWidth={1.25} />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        side="bottom"
        alignOffset={0}
        sideOffset={4}
        className={MENU_SURFACE}
      >
        <DropdownMenuGroup>
          {!docked && (
            <>
              <DropdownMenuItem
                className={MENU_ITEM}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setMenuOpen(false);
                  sidebarToggle(SIDEBAR_ELEMENTS.nodeProperties);
                }}
              >
                <span className="flex-1">
                  {selectedNodes.length > 0 ? "Selection" : "Page"}
                </span>
              </DropdownMenuItem>

              <DropdownMenuSeparator />
            </>
          )}
          <DropdownMenuItem
            className={MENU_ITEM}
            onPointerDown={(e) => {
              e.stopPropagation();
              setMenuOpen(false);
              sidebarToggle(SIDEBAR_ELEMENTS.images);
            }}
          >
            <span className="flex-1">Images</span>
            <DropdownMenuShortcut>
              {formatForDisplay("Shift+I")}
            </DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem
            className={MENU_ITEM}
            onPointerDown={(e) => {
              e.stopPropagation();
              setMenuOpen(false);
              sidebarToggle(SIDEBAR_ELEMENTS.videos);
            }}
          >
            <span className="flex-1">Videos</span>
            <DropdownMenuShortcut>
              {formatForDisplay("Shift+V")}
            </DropdownMenuShortcut>
          </DropdownMenuItem>
          {!docked && (
            <DropdownMenuItem
              className={MENU_ITEM}
              onPointerDown={(e) => {
                e.stopPropagation();
                setMenuOpen(false);
                sidebarToggle(SIDEBAR_ELEMENTS.frames);
              }}
            >
              <span className="flex-1">Frames</span>
              <DropdownMenuShortcut>
                {formatForDisplay("Shift+F")}
              </DropdownMenuShortcut>
            </DropdownMenuItem>
          )}
          {!docked && (
            <DropdownMenuItem
              className={MENU_ITEM}
              onPointerDown={(e) => {
                e.stopPropagation();
                setMenuOpen(false);
                sidebarToggle(SIDEBAR_ELEMENTS.guides);
              }}
            >
              <span className="flex-1">Guides</span>
              <DropdownMenuShortcut>
                {formatForDisplay("Shift+G")}
              </DropdownMenuShortcut>
            </DropdownMenuItem>
          )}
          {!docked && (
            <DropdownMenuItem
              className={MENU_ITEM}
              onPointerDown={(e) => {
                e.stopPropagation();
                setMenuOpen(false);
                sidebarToggle(SIDEBAR_ELEMENTS.templates);
              }}
            >
              <span className="flex-1">Templates</span>
              <DropdownMenuShortcut>
                {formatForDisplay("Shift+T")}
              </DropdownMenuShortcut>
            </DropdownMenuItem>
          )}
          {!docked && (
            <DropdownMenuItem
              className={MENU_ITEM}
              onPointerDown={(e) => {
                e.stopPropagation();
                setMenuOpen(false);
                sidebarToggle(SIDEBAR_ELEMENTS.colorTokens);
              }}
            >
              <span className="flex-1">Color tokens</span>
              <DropdownMenuShortcut>
                {formatForDisplay("Shift+C")}
              </DropdownMenuShortcut>
            </DropdownMenuItem>
          )}
          {!docked && threadsEnabled && (
            <DropdownMenuItem
              className={MENU_ITEM}
              onPointerDown={(e) => {
                e.stopPropagation();
                setMenuOpen(false);
                sidebarToggle(SIDEBAR_ELEMENTS.comments);
              }}
            >
              <span className="flex-1">Comments</span>
              <DropdownMenuShortcut>
                {formatForDisplay("Shift+O")}
              </DropdownMenuShortcut>
            </DropdownMenuItem>
          )}
          {!docked && (
            <DropdownMenuItem
              className={MENU_ITEM}
              onPointerDown={(e) => {
                e.stopPropagation();
                setMenuOpen(false);
                sidebarToggle(SIDEBAR_ELEMENTS.measures);
              }}
            >
              <span className="flex-1">Measures</span>
            </DropdownMenuItem>
          )}
          {!docked && aiChatEnabled && AI_AVAILABLE && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className={MENU_ITEM}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setMenuOpen(false);
                  sidebarToggle(SIDEBAR_ELEMENTS.aiChat);
                }}
              >
                <span className="flex-1">AI Assistant</span>
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
