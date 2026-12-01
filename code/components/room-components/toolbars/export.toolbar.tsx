// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Download } from "lucide-react";
import { useCollaborationRoom } from "@/store/store";
import { useWeave } from "@inditextech/weave-react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { ToolbarMenu } from "../toolbar/toolbar-menu";
import { useIsRoomReady } from "../hooks/use-is-room-ready";

type ExportToolbarProps = {
  /** Where the menu opens: up from the bottom bar, down from the top bar. */
  side?: "top" | "bottom";
};

export const ExportToolbar = ({
  side = "top",
}: Readonly<ExportToolbarProps>) => {
  const isRoomSwitching = useWeave((state) => state.room.switching);

  const setExportNodes = useCollaborationRoom((state) => state.setExportNodes);
  const setExportPageToImageConfigVisible = useCollaborationRoom(
    (state) => state.setExportPageToImageConfigVisible,
  );
  const setExportRoomToPdfConfigVisible = useCollaborationRoom(
    (state) => state.setExportRoomToPdfConfigVisible,
  );

  const isRoomReady = useIsRoomReady();

  if (!isRoomReady || isRoomSwitching) {
    return null;
  }

  return (
    <>
      <ToolbarMenu icon={<Download />} label="Export" side={side} align="end">
        <DropdownMenuItem
          className="text-xs cursor-pointer rounded-none"
          onSelect={() => {
            setExportNodes([]);
            setExportPageToImageConfigVisible(true);
          }}
        >
          Export page as image
        </DropdownMenuItem>
        <DropdownMenuItem
          className="text-xs cursor-pointer rounded-none"
          onSelect={() => {
            setExportNodes([]);
            setExportRoomToPdfConfigVisible(true);
          }}
        >
          Export room as PDF
        </DropdownMenuItem>
      </ToolbarMenu>
    </>
  );
};
