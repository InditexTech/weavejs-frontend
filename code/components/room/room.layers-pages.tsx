// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { toast } from "sonner";
import {
  Archive,
  ChevronRight,
  FileText,
  GalleryVertical,
  List,
  Pencil,
  Plus,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useOnInView } from "react-intersection-observer";
import { useWeave } from "@inditextech/weave-react";
import { cn } from "@/lib/utils";
import { useCollaborationRoom } from "@/store/store";
import { useRoomSidebars } from "@/store/room-sidebars";
import { SIDEBAR_ELEMENTS } from "@/lib/constants";
import { ElementsTree } from "../room-components/elements-tree/elements-tree";
import { HeaderAction } from "../room-components/header-action";
import { useCreatePage } from "../room-components/hooks/use-create-page";
import { usePagesData } from "../room-components/hooks/use-pages-data";
import { useSwitchPage } from "../room-components/hooks/use-switch-page";
import { useIsRoomReady } from "../room-components/hooks/use-is-room-ready";
import { useHandlePageThumbnailChange } from "../room-components/hooks/use-handle-page-thumbnail-change";
import { TileAction, TileActions } from "../room-components/tile-actions";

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
      ["max-h-[45%]"]: open && className?.includes("capped"),
    })}
  >
    <div className="shrink-0 h-[36px] py-[4px] pl-[4px] pr-[12px] flex items-center justify-between gap-2">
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
      <div className="flex items-center gap-[4px]">{actions}</div>
    </div>
    {open && children}
  </section>
);

/** A page as a thumbnail with its name under it, for the grid view of the section. */
const PageThumb = ({
  page,
  current,
  disabled,
  onOpen,
  onEdit,
  onArchive,
}: Readonly<{
  page: PageItem;
  current: boolean;
  disabled: boolean;
  onOpen: () => void;
  onEdit: () => void;
  onArchive: () => void;
}>) => {
  const thumbnail = useHandlePageThumbnailChange({ page });
  const [broken, setBroken] = React.useState(false);

  return (
    <li className="group min-w-0">
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label={page.name}
        aria-current={current ? "page" : undefined}
        aria-disabled={disabled}
        onClick={() => !disabled && onOpen()}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget || disabled) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpen();
          }
        }}
        className="flex cursor-pointer flex-col gap-[4px] outline-none focus-visible:ring-2 focus-visible:ring-[#0d99ff] aria-disabled:cursor-default aria-disabled:opacity-50"
      >
        <div
          className={cn(
            "relative aspect-video overflow-hidden border-[0.5px] bg-[#fafafa] transition-colors duration-150 motion-reduce:transition-none",
            current
              ? "border-black"
              : "border-[#c9c9c9] group-hover:border-black",
          )}
        >
          {thumbnail && !broken && (
            <img
              src={thumbnail}
              alt=""
              onError={() => setBroken(true)}
              className="absolute inset-0 h-full w-full bg-white object-cover"
            />
          )}
          <TileActions>
            <TileAction label={`Edit ${page.name}`} onClick={onEdit}>
              <Pencil />
            </TileAction>
            <TileAction label={`Archive ${page.name}`} onClick={onArchive}>
              <Archive />
            </TileAction>
          </TileActions>
        </div>
        <div
          title={page.name}
          className={cn(
            "truncate font-inter text-[11px] text-[#1a1a1a]",
            current ? "font-medium" : "font-normal",
          )}
        >
          {page.index} {page.name}
        </div>
      </div>
    </li>
  );
};

/**
 * The pages of the room, as a list of names or, with the toggle at its head, as a
 * grid of thumbnails, in the section. The section is as tall as its pages, up to
 * 45% of the panel and then it scrolls, so the layers always keep the rest.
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
  const view = useRoomSidebars((state) => state.pagesView);
  const setView = useRoomSidebars((state) => state.setPagesView);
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

  // the page that is open is in view when the section shows, in either view
  React.useEffect(() => {
    if (!root || !open) return;
    const current = root.querySelector<HTMLElement>('[aria-current="page"]');
    if (!current) return;
    const row = current.closest("li") ?? current;
    root.scrollTop = Math.max(
      0,
      row.offsetTop - (root.clientHeight - row.offsetHeight) / 2,
    );
  }, [root, open, view, actualPageId, pages.length]);

  return (
    <Section
      label="Pages"
      className="capped"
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
            icon={view === "previews" ? <List /> : <GalleryVertical />}
            ariaLabel={view === "previews" ? "Pages list" : "Pages previews"}
            label={
              view === "previews" ? "Show as a list" : "Show with previews"
            }
            onClick={() => setView(view === "previews" ? "list" : "previews")}
          />
        </>
      }
    >
      <ul
        ref={setRoot}
        aria-label="Pages"
        className={cn(
          "relative min-h-[28px] flex-1 overflow-y-auto pb-[8px]",
          view === "previews" &&
            "grid grid-cols-1 content-start gap-y-[12px] px-[12px] pb-[12px] pt-[4px]",
        )}
      >
        {query.isFetching && pages.length === 0 && (
          <li className="px-[12px] py-[6px] font-inter text-[12px] text-[#757575]">
            loading pages
          </li>
        )}
        {view === "previews" &&
          pages.map((page) => (
            <PageThumb
              key={page.pageId}
              page={page}
              current={page.pageId === actualPageId}
              disabled={disabled}
              onOpen={() => {
                setPagesGridVisible(false);
                if (page.pageId !== actualPageId)
                  switchPage(page.index, page.pageId);
              }}
              onEdit={() => {
                setRoomsRoomId(roomId ?? "");
                setRoomsPageId(page.pageId);
                setRoomsPageEditVisible(true);
              }}
              onArchive={() => {
                setRoomsRoomId(roomId ?? "");
                setRoomsPageId(page.pageId);
                setRoomsPageDeleteVisible(true);
              }}
            />
          ))}
        {view === "list" &&
          pages.map((page) => {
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
                    "w-full h-[28px] pl-[28px] pr-[56px] flex items-center gap-2 text-left font-inter text-[11px] font-normal cursor-pointer outline-none transition-colors duration-100 motion-reduce:transition-none disabled:cursor-default disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0d99ff]",
                    {
                      ["bg-[#f2f2f2]"]: current,
                      ["hover:bg-[#f7f7f7]"]: !current,
                    },
                  )}
                >
                  <FileText
                    aria-hidden="true"
                    size={16}
                    strokeWidth={1.25}
                    className="shrink-0 text-[#595959]"
                  />
                  <span className="truncate">{page.name}</span>
                </button>
                <div className="absolute right-[14px] top-0 h-[28px] hidden group-hover:flex group-focus-within:flex items-center gap-[4px]">
                  <HeaderAction
                    className="!size-[24px] hover:!bg-black/10"
                    icon={<Pencil />}
                    ariaLabel={`Edit ${page.name}`}
                    label="Edit page"
                    onClick={() => {
                      setRoomsRoomId(roomId ?? "");
                      setRoomsPageId(page.pageId);
                      setRoomsPageEditVisible(true);
                    }}
                  />
                  <HeaderAction
                    className="!size-[24px] hover:!bg-black/10"
                    icon={<Archive />}
                    ariaLabel={`Archive ${page.name}`}
                    label="Archive page"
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
        <div className="flex-1 min-h-0 pb-[8px]">
          {showLayers && <ElementsTree key={SIDEBAR_ELEMENTS.nodesTree} />}
        </div>
      </Section>
    </div>
  );
};
