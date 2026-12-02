// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { PanelBottom } from "lucide-react";
import { ToolbarButton } from "../toolbar/toolbar-button";
import { ToolbarMenu } from "../toolbar/toolbar-menu";
import { DropdownMenuCheckboxItem } from "@/components/ui/dropdown-menu";
import { useCollaborationRoom } from "@/store/store";
import { useQuery } from "@tanstack/react-query";
import { getPages } from "@/api/pages/get-pages";
import { useWeave } from "@inditextech/weave-react";
import { Badge } from "@/components/ui/badge";
import { useSwitchPage } from "../hooks/use-switch-page";
import { useIsRoomReady } from "../hooks/use-is-room-ready";

export const PagesToolbar = () => {
  const inputRef = React.useRef<HTMLInputElement>(null);

  const [navigatingToPage, setNavigatingToPage] = React.useState(false);
  const [page, setPage] = React.useState<number | undefined>(undefined);

  const isRoomSwitching = useWeave((state) => state.room.switching);

  const roomId = useCollaborationRoom((state) => state.room);

  const actualPage = useCollaborationRoom((state) => state.pages.actualPage);
  const actualPageElement = useCollaborationRoom(
    (state) => state.pages.actualPageElement,
  );
  const pagesAmount = useCollaborationRoom((state) => state.pages.amount);

  React.useEffect(() => {
    if (actualPage) {
      setPage(actualPage);
    }
  }, [actualPage]);

  const pagesListVisible = useCollaborationRoom(
    (state) => state.pages.listVisible,
  );
  const pagesGridVisible = useCollaborationRoom(
    (state) => state.pages.gridVisible,
  );
  const setPagesListVisible = useCollaborationRoom(
    (state) => state.setPagesListVisible,
  );
  const setPagesGridVisible = useCollaborationRoom(
    (state) => state.setPagesGridVisible,
  );
  const { data: roomPages, isFetched: pagesIsFetched } = useQuery({
    queryKey: ["getPages", roomId ?? ""],
    queryFn: () => {
      return getPages(roomId ?? "", "active", 0, 5);
    },
    initialData: undefined,
    staleTime: 0,
    retry: false,
    enabled: !!roomId,
  });

  React.useEffect(() => {
    if (navigatingToPage && inputRef.current) {
      inputRef.current.focus();
    }
  }, [navigatingToPage]);

  const switchPage = useSwitchPage();
  const handleSwitchPage = React.useCallback(
    async (pageIndex: number) => {
      await switchPage(pageIndex);
      setNavigatingToPage(false);
    },
    [switchPage],
  );

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        inputRef.current &&
        !inputRef.current.contains(event.target as Node) &&
        navigatingToPage
      ) {
        setNavigatingToPage(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [navigatingToPage]);

  const isRoomReady = useIsRoomReady();

  return (
    <>
      <ToolbarButton
        icon={
          navigatingToPage ? (
            <div className="font-mono text-xs flex gap-1 justify-center items-center">
              <input
                ref={inputRef}
                className="w-[40px] h-[20px] border border-[#c9c9c9] text-center text-xs"
                type="text"
                value={page ? `${page}` : ""}
                onFocus={(e) => e.target.select()}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setNavigatingToPage(false);
                    return;
                  }
                  if (e.key === "Enter" && page && page <= pagesAmount) {
                    handleSwitchPage(page);
                  }
                }}
                onChange={(e) => {
                  const value = e.target.value;

                  if (value === "") {
                    setPage(undefined);
                    return;
                  }

                  const numericValue = parseInt(value);
                  if (!isNaN(numericValue)) {
                    setPage(numericValue);
                  }
                }}
              />{" "}
              / {pagesIsFetched ? (roomPages?.total ?? "-") : "-"}
            </div>
          ) : (
            <Badge
              variant="outline"
              className="cursor-pointer font-mono text-xs"
            >
              {actualPageElement?.index ?? "-"} /{" "}
              {pagesIsFetched ? (roomPages?.total ?? "-") : "-"}
            </Badge>
          )
        }
        disabled={!isRoomReady || isRoomSwitching}
        onClick={() => {
          if (!navigatingToPage) {
            setNavigatingToPage(true);
          }
        }}
        label={
          <div className="flex gap-3 justify-start items-center">
            <p>Go to page</p>
          </div>
        }
        size="small"
        variant="squared"
        tooltipSideOffset={14}
        tooltipSide="bottom"
        tooltipAlign="center"
      />
      <ToolbarMenu
        icon={<PanelBottom />}
        label="Pages"
        side="bottom"
        align="end"
        disabled={!isRoomReady || isRoomSwitching}
      >
        <DropdownMenuCheckboxItem
          className="text-xs cursor-pointer rounded-none"
          checked={pagesListVisible}
          onCheckedChange={() => {
            setPagesGridVisible(false);
            setPagesListVisible(!pagesListVisible);
          }}
        >
          Pages strip
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          className="text-xs cursor-pointer rounded-none"
          checked={pagesGridVisible}
          onCheckedChange={() => {
            setPagesListVisible(false);
            setPagesGridVisible(!pagesGridVisible);
          }}
        >
          Pages grid
        </DropdownMenuCheckboxItem>
      </ToolbarMenu>
    </>
  );
};
