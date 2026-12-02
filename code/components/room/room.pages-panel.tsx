// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { cn } from "@/lib/utils";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { PagesToolbar } from "../room-components/toolbars/pages.toolbar";
import { useSwitchPage } from "../room-components/hooks/use-switch-page";
import { useIsRoomReady } from "../room-components/hooks/use-is-room-ready";

type PageItem = { pageId: string; name: string; index: number };

/** The pages of the room, one under the other: the one that is open is marked, and a click opens another. */
export const RoomPagesPanel = () => {
  const isRoomSwitching = useWeave((state) => state.room.switching);
  const pages = useCollaborationRoom(
    (state) => state.pages.actualPages,
  ) as PageItem[];
  const actualPageId = useCollaborationRoom(
    (state) => state.pages.actualPageId,
  );
  const switchPage = useSwitchPage();
  const isRoomReady = useIsRoomReady();

  const disabled = !isRoomReady || isRoomSwitching;

  return (
    <section
      aria-label="Pages"
      className="shrink-0 flex flex-col border-b-[0.5px] border-[#c9c9c9]"
    >
      <div className="flex items-center justify-between gap-1 px-[16px] py-[4px] font-inter font-light text-sm">
        Pages
        <div className="flex items-center gap-1 [&>div:first-child:empty]:hidden">
          <PagesToolbar />
        </div>
      </div>
      <ul className="max-h-[160px] overflow-y-auto pb-[4px]">
        {pages.map((page) => {
          const current = page.pageId === actualPageId;
          return (
            <li key={page.pageId}>
              <button
                type="button"
                disabled={disabled}
                aria-current={current ? "page" : undefined}
                onClick={() => {
                  if (!current) switchPage(page.index);
                }}
                className={cn(
                  "w-full flex items-center gap-2 px-[16px] py-[4px] text-left font-inter text-xs cursor-pointer disabled:cursor-default disabled:opacity-50",
                  {
                    ["bg-zinc-100 font-normal"]: current,
                    ["font-light hover:bg-[#f4f4f4]"]: !current,
                  },
                )}
              >
                <span className="font-mono text-[10px] text-zinc-500 w-[16px]">
                  {page.index}
                </span>
                <span className="truncate">{page.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
