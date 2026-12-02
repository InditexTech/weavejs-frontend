// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { Download } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { useIsRoomReady } from "../room-components/hooks/use-is-room-ready";

/** What can be taken out of the room, at the foot of the properties as Figma has it. */
export const RoomExportSection = () => {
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

  const ACTIONS = [
    {
      name: "Export page as image",
      run: () => setExportPageToImageConfigVisible(true),
    },
    {
      name: "Export room as PDF",
      run: () => setExportRoomToPdfConfigVisible(true),
    },
  ];

  return (
    <section
      aria-label="Export"
      className="shrink-0 px-[16px] py-[12px] border-t-[0.5px] border-[#c9c9c9]"
    >
      <h3 className="mb-[8px] font-inter text-xs font-medium">Export</h3>
      <div className="flex flex-col gap-[6px]">
        {ACTIONS.map(({ name, run }) => (
          <button
            key={name}
            type="button"
            onClick={() => {
              setExportNodes([]);
              run();
            }}
            className="h-[28px] flex items-center gap-2 px-2 border-[0.5px] border-[#c9c9c9] font-inter text-xs font-light cursor-pointer hover:bg-[#f4f4f4] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-black [&_svg]:size-[14px]"
          >
            <Download strokeWidth={1} />
            {name}
          </button>
        ))}
      </div>
    </section>
  );
};
