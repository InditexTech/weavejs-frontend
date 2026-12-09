// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, ChevronDown } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import { getAllPages } from "@/api/pages/get-all-pages";
import { useCollaborationRoom } from "@/store/store";
import { useSwitchPage } from "../room-components/hooks/use-switch-page";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useHandlePageThumbnailChange } from "../room-components/hooks/use-handle-page-thumbnail-change";
import { RoomTitle } from "./room.title";

type PageItem = { pageId: string; name: string; index?: number };

/** A page of the list: its thumbnail, its name and its number. */
const PageRow = ({
  page,
  number,
  current,
  onSelect,
}: Readonly<{
  page: PageItem;
  number: number;
  current: boolean;
  onSelect: () => void;
}>) => {
  const thumbnail = useHandlePageThumbnailChange({
    page: { ...page, index: page.index ?? number },
  });
  const [broken, setBroken] = React.useState(false);

  return (
    <DropdownMenuItem
      className="h-auto min-h-[72px] gap-3 py-1.5"
      aria-current={current ? "page" : undefined}
      onSelect={onSelect}
    >
      <span className="relative h-[72px] w-[128px] shrink-0 overflow-hidden bg-white/10">
        {thumbnail && !broken && (
          <img
            src={thumbnail}
            alt=""
            onError={() => setBroken(true)}
            className="absolute inset-0 h-full w-full bg-white object-cover"
          />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span
          className="line-clamp-2 break-words text-xs leading-[1.3]"
          title={page.name}
        >
          {page.name}
        </span>
        <span className="text-[11px] leading-[16px] text-white/60">
          Page {number}
          {current ? " · current" : ""}
        </span>
      </span>
      {current && <Check aria-hidden="true" size={14} className="shrink-0" />}
    </DropdownMenuItem>
  );
};

/**
 * The title of the card of the room when the interface is minimized, in two
 * lines: the room small and grey above, the page below with its number. The
 * whole block opens the list of pages, so the page can be changed with no panel
 * at the left. Both names are cut at the end on their own line, so a long one
 * never pushes anything; the list has a thumbnail, the name and the number of each page. With a single page
 * there is nothing to choose, and it is the name of the room alone.
 */
export const RoomFloatingTitle = () => {
  const room = useCollaborationRoom((state) => state.room);
  const roomInfo = useCollaborationRoom((state) => state.roomInfo.data);
  const storedPage = useCollaborationRoom((state) => state.pages.actualPage);
  const actualPageId = useCollaborationRoom(
    (state) => state.pages.actualPageId,
  );
  const isRoomSwitching = useWeave((state) => state.room.switching);
  const switchPage = useSwitchPage();
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const [anchor, setAnchor] = React.useState({ width: 320, align: 0, side: 4 });

  // the list hangs from the card of the room, not from the title inside it
  const measureCard = () => {
    const trigger = triggerRef.current;
    const card = trigger?.closest<HTMLElement>("[data-room-ui]");
    if (!trigger || !card) return;
    const t = trigger.getBoundingClientRect();
    const c = card.getBoundingClientRect();
    setAnchor({
      width: Math.max(Math.round(c.width), 300),
      align: Math.round(c.left - t.left),
      side: Math.round(c.bottom - t.bottom) + 4,
    });
  };

  const { data } = useQuery({
    queryKey: ["getAllPages", room ?? ""],
    queryFn: () => getAllPages(room ?? "", "active"),
    enabled: !!room,
  });
  const pages = React.useMemo<PageItem[]>(() => {
    const items = Array.isArray(data) ? data : data?.items;
    return Array.isArray(items) ? items : [];
  }, [data]);

  // the number of the page that is open: the stored one, or its place in the list
  const current = React.useMemo(() => {
    if (Number.isInteger(storedPage) && storedPage >= 1) {
      return storedPage;
    }

    const place = pages.findIndex((page) => page.pageId === actualPageId);
    return place >= 0 ? place + 1 : null;
  }, [storedPage, actualPageId, pages]);

  const roomName = roomInfo?.room?.name || room || "";

  if (pages.length < 2 || !current) {
    return <RoomTitle />;
  }

  const pageName =
    pages.find((page) => page.pageId === actualPageId)?.name ||
    pages[current - 1]?.name ||
    "New Page";

  return (
    <DropdownMenu onOpenChange={(open) => open && measureCard()}>
      <DropdownMenuTrigger
        ref={triggerRef}
        disabled={isRoomSwitching}
        aria-label={`Pages: ${pageName}, page ${current} of ${pages.length}`}
        title={`${roomName} · ${pageName}`}
        className="-mx-2 flex h-full min-w-0 flex-1 cursor-pointer flex-col justify-center px-2 text-left transition-colors duration-100 hover:bg-[#f2f2f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d99ff] aria-expanded:bg-[#e5e5e5] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none"
      >
        <span className="block truncate text-[11px] leading-[14px] text-[#757575]">
          {roomName}
        </span>
        <span className="flex min-w-0 items-center gap-2 text-sm leading-[18px] text-[#1a1a1a]">
          <span className="truncate">{pageName}</span>
          <span className="shrink-0 text-xs tabular-nums text-[#8c8c8c]">
            {current}/{pages.length}
          </span>
          <ChevronDown
            aria-hidden="true"
            size={14}
            strokeWidth={1.25}
            className="shrink-0 text-[#595959]"
          />
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="bottom"
        align="start"
        sideOffset={anchor.side}
        alignOffset={anchor.align}
        style={{ width: anchor.width }}
        aria-label="Pages"
        className="max-h-[min(70vh,460px)]"
        onCloseAutoFocus={(event) => event.preventDefault()}
      >
        {pages.map((page, index) => (
          <PageRow
            key={page.pageId}
            page={page}
            number={index + 1}
            current={index + 1 === current}
            onSelect={() => {
              if (index + 1 !== current) {
                switchPage(index + 1, page.pageId);
              }
            }}
          />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
