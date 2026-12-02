// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { Columns3, PictureInPicture2 } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom, type LayoutMode } from "@/store/store";
import {
  getSessionConfig,
  setSessionConfig,
} from "@/components/utils/session-config";
import { cn } from "@/lib/utils";
import { ToolbarButton } from "../room-components/toolbar/toolbar-button";

const MODES: {
  mode: LayoutMode;
  label: string;
  /** What it is called where there is room to say it. */
  text: string;
  hint: string;
  icon: React.ReactNode;
}[] = [
  {
    mode: "docked",
    label: "Docked layout",
    text: "Docked",
    hint: "Sidebars next to the canvas",
    icon: <Columns3 strokeWidth={1} />,
  },
  {
    mode: "floating",
    label: "Floating layout",
    text: "Floating",
    hint: "Full-screen canvas, sidebars over it",
    icon: <PictureInPicture2 strokeWidth={1} />,
  },
];

/** The two layouts of the room, one of them always chosen. */
export const RoomLayoutSwitch = ({
  tooltipSide = "bottom",
  labelled = false,
}: Readonly<{ tooltipSide?: "bottom" | "left"; labelled?: boolean }>) => {
  const isRoomSwitching = useWeave((state) => state.room.switching);
  const roomInfo = useCollaborationRoom((state) => state.roomInfo.data);
  const layoutMode = useCollaborationRoom((state) => state.layoutMode);
  const setLayoutMode = useCollaborationRoom((state) => state.setLayoutMode);

  const choose = (mode: LayoutMode) => {
    if (mode === layoutMode) return;

    if (roomInfo) {
      const room = roomInfo.room.roomId;
      const sessionConfig = getSessionConfig(room);
      sessionConfig.layoutMode = mode;
      setSessionConfig(room, sessionConfig);
    }
    setLayoutMode(mode);
  };

  if (labelled) {
    return (
      <div
        role="group"
        aria-label="Layout"
        className="grid grid-cols-2 w-full border-[0.5px] border-[#c9c9c9] bg-white"
      >
        {MODES.map(({ mode, label, text, hint, icon }) => (
          <button
            key={mode}
            type="button"
            aria-label={label}
            aria-pressed={layoutMode === mode}
            title={hint}
            disabled={isRoomSwitching}
            onClick={() => choose(mode)}
            className={cn(
              "h-[32px] flex items-center justify-center gap-2 font-inter text-xs cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-black [&_svg]:size-[16px]",
              {
                ["bg-[#2d2d2d] text-white"]: layoutMode === mode,
                ["hover:bg-[#f4f4f4]"]: layoutMode !== mode,
              },
            )}
          >
            {icon}
            {text}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="Layout"
      className="flex items-center border-[0.5px] border-[#c9c9c9] bg-white"
    >
      {MODES.map(({ mode, label, hint, icon }) => (
        <ToolbarButton
          key={mode}
          icon={icon}
          ariaLabel={label}
          active={layoutMode === mode}
          pressed={layoutMode === mode}
          disabled={isRoomSwitching}
          onClick={() => choose(mode)}
          label={
            <div className="flex flex-col gap-1">
              <p>{label}</p>
              <p className="text-xs opacity-70">{hint}</p>
            </div>
          }
          size="small"
          variant="squared"
          tooltipSideOffset={8}
          tooltipSide={tooltipSide}
          tooltipAlign="center"
        />
      ))}
    </div>
  );
};
