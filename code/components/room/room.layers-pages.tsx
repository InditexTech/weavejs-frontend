// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { toast } from "sonner";
import {
  Archive,
  ChevronRight,
  FileText,
  LayoutGrid,
  Pencil,
  Plus,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useOnInView } from "react-intersection-observer";
import { useWeave } from "@inditextech/weave-react";
import { cn } from "@/lib/utils";
import { useCollaborationRoom } from "@/store/store";
import { SIDEBAR_ELEMENTS } from "@/lib/constants";
import { ElementsTree } from "../room-components/elements-tree/elements-tree";
import { HeaderAction } from "../room-components/header-action";
import { useCreatePage } from "../room-components/hooks/use-create-page";
import { usePagesData } from "../room-components/hooks/use-pages-data";
import { useSwitchPage } from "../room-components/hooks/use-switch-page";
import { useIsRoomReady } from "../room-components/hooks/use-is-room-ready";

type PageItem = { pageId: string; name: string; index: number };

/** A section of the panel that opens and closes, as Figma's do, with what it can do at its right. */
const Section = ({
  label,
  open,
  onToggle,
  actions,
  className,
  children,
}: Readonly<{
  label: string;
  open: boolean;
  onToggle: () => void;
  actions?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}>) => (
  <section
    aria-label={label}
    className={cn("min-h-0 flex flex-col border-b-[0.5px] border-[#e5e5e5]", {
      ["flex-1"]: open && className?.includes("fill"),
    })}
  >
    <div className="shrink-0 h-[32px] pl-[4px] pr-[12px] flex items-center justify-between gap-2">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="min-w-0 h-[28px] pl-[8px] pr-[10px] flex items-center gap-[4px] font-inter text-[12px] font-medium text-[#1a1a1a] cursor-pointer outline-none transition-colors duration-100 motion-reduce:transition-none hover:bg-[#f2f2f2] focus-visible:ring-2 focus-visible:ring-[#0d99ff]"
      >
        <ChevronRight
          aria-hidden="true"
          size={12}
          strokeWidth={1.5}
          className={cn(
            "shrink-0 transition-transform duration-100 motion-reduce:transition-none",
            { ["rotate-90"]: open },
          )}
        />
        {label}
      </button>
      <div className="flex items-center gap-[2px]">{actions}</div>
    </div>
    {open && children}
  </section>
);

/**
 * The pages of the room as a list of names, with a way to add one at its
 * head. How they look is in the grid, which is over the canvas.
 */
const PagesSection = ({
  open,
  onToggle,
}: Readonly<{ open: boolean; onToggle: () => void }>) => {
  const createToastRef = React.useRef<string | number | null>(null);
  const [root, setRoot] = React.useState<HTMLUListElement | null>(null);

  const isRoomSwitching = useWeave((state) => state.room.switching);
  const roomId = useCollaborationRoom((state) => state.room);
  const actualPageId = useCollaborationRoom(
    (state) => state.pages.actualPageId,
  );
  const gridVisible = useCollaborationRoom((state) => state.pages.gridVisible);
  const setPagesGridVisible = useCollaborationRoom(
    (state) => state.setPagesGridVisible,
  );
  const setRoomPageAdding = useCollaborationRoom(
    (state) => state.setRoomPageAdding,
  );
  const setRoomsRoomId = useCollaborationRoom((state) => state.setRoomsRoomId);
  const setRoomsPageId = useCollaborationRoom((state) => state.setRoomsPageId);
  const setRoomsPageEditVisible = useCollaborationRoom(
    (state) => state.setRoomsPageEditVisible,
  );
  const setRoomsPageDeleteVisible = useCollaborationRoom(
    (state) => state.setRoomsPageDeleteVisible,
  );

  const { query, allPages } = usePagesData();
  const switchPage = useSwitchPage();
  const queryClient = useQueryClient();
  const isRoomReady = useIsRoomReady();
  const disabled = !isRoomReady || isRoomSwitching;

  const ref = useOnInView(
    (inView) => {
      if (inView) query.fetchNextPage();
    },
    { threshold: 0.1, root, skip: !root, trackVisibility: true, delay: 500 },
  );

  const createPage = useCreatePage({
    roomId,
    toastRef: createToastRef,
    onCreated: async (page) => {
      queryClient.invalidateQueries({ queryKey: ["getPages", roomId ?? ""] });
      queryClient.invalidateQueries({
        queryKey: ["getPagesInfiniteList", roomId ?? ""],
      });
      await switchPage(allPages.length + 1, page.pageId);
      setRoomPageAdding(false);
    },
  });

  const pages = allPages as PageItem[];

  return (
    <Section
      label="Pages"
      open={open}
      onToggle={onToggle}
      actions={
        <>
          <HeaderAction
            icon={<Plus />}
            ariaLabel="New page"
            label="New page"
            disabled={disabled || createPage.isPending}
            onClick={() => {
              createToastRef.current = toast.loading("Creating page...", {
                duration: Infinity,
              });
              createPage.mutate({ name: "New page", thumbnail: "" });
            }}
          />
          <HeaderAction
            icon={<LayoutGrid />}
            ariaLabel="Pages grid"
            label={gridVisible ? "Hide the pages grid" : "Show the pages grid"}
            pressed={gridVisible}
            disabled={disabled}
            onClick={() => setPagesGridVisible(!gridVisible)}
          />
        </>
      }
    >
      <ul
        ref={setRoot}
        aria-label="Pages"
        className="max-h-[220px] min-h-[28px] overflow-y-auto pb-[4px]"
      >
        {query.isFetching && pages.length === 0 && (
          <li className="px-[12px] py-[6px] font-inter text-[12px] text-[#757575]">
            loading pages
          </li>
        )}
        {pages.map((page) => {
          const current = page.pageId === actualPageId;
          return (
            <li key={page.pageId} className="group relative">
              <button
                type="button"
                disabled={disabled}
                aria-current={current ? "page" : undefined}
                onClick={() => {
                  setPagesGridVisible(false);
                  if (!current) switchPage(page.index, page.pageId);
                }}
                className={cn(
                  "w-full h-[28px] pl-[12px] pr-[56px] flex items-center gap-2 text-left font-inter text-[12px] cursor-pointer outline-none transition-colors duration-100 motion-reduce:transition-none disabled:cursor-default disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0d99ff]",
                  {
                    ["bg-[#f2f2f2] font-medium"]: current,
                    ["hover:bg-[#f7f7f7]"]: !current,
                  },
                )}
              >
                <FileText
                  aria-hidden="true"
                  size={14}
                  strokeWidth={1.25}
                  className="shrink-0 text-[#757575]"
                />
                <span className="truncate">{page.name}</span>
              </button>
              <div className="absolute right-[8px] top-0 h-[28px] hidden group-hover:flex group-focus-within:flex items-center">
                <HeaderAction
                  className="!size-[24px]"
                  icon={<Pencil />}
                  ariaLabel={`Edit ${page.name}`}
                  label="Edit page"
                  tooltipAlign="center"
                  onClick={() => {
                    setRoomsRoomId(roomId ?? "");
                    setRoomsPageId(page.pageId);
                    setRoomsPageEditVisible(true);
                  }}
                />
                <HeaderAction
                  className="!size-[24px]"
                  icon={<Archive />}
                  ariaLabel={`Archive ${page.name}`}
                  label="Archive page"
                  tooltipAlign="center"
                  onClick={() => {
                    setRoomsRoomId(roomId ?? "");
                    setRoomsPageId(page.pageId);
                    setRoomsPageDeleteVisible(true);
                  }}
                />
              </div>
            </li>
          );
        })}
        {query.hasNextPage && (
          <li
            aria-hidden="true"
            ref={(el) => {
              ref(el);
            }}
            className="h-[1px]"
          />
        )}
      </ul>
    </Section>
  );
};

/** The layers and the pages of the room, as two sections that open and close. */
export const RoomLayersPages = ({
  showLayers,
}: Readonly<{ showLayers: boolean }>) => {
  const [pagesOpen, setPagesOpen] = React.useState(true);
  const [layersOpen, setLayersOpen] = React.useState(true);

  return (
    <div className="w-full h-full min-h-0 flex flex-col">
      <PagesSection
        open={pagesOpen}
        onToggle={() => setPagesOpen(!pagesOpen)}
      />
      <Section
        label="Layers"
        open={layersOpen}
        onToggle={() => setLayersOpen(!layersOpen)}
        className="fill"
      >
        <div className="flex-1 min-h-0">
          {showLayers && <ElementsTree key={SIDEBAR_ELEMENTS.nodesTree} />}
        </div>
      </Section>
    </div>
  );
};
