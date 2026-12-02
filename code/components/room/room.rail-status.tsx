// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { BookImage, Hammer, MemoryStick } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { MemoryToolbar } from "../room-components/toolbars/memory.toolbar";
import { AsyncAssetsToolbar } from "../room-components/toolbars/async-assets.toolbar";
import { PresentationBuildStatus } from "../room-components/toolbars/presentation.toolbar";
import { useIsRoomReady } from "../room-components/hooks/use-is-room-ready";

const RING = 2 * Math.PI * 15;

const Row = ({
  icon,
  children,
}: Readonly<{ icon: React.ReactNode; children: React.ReactNode }>) => (
  <div className="flex items-center gap-3 [&_svg]:shrink-0">
    {icon}
    <div className="min-w-0 flex-1">{children}</div>
  </div>
);

/**
 * What is going on in the room, at the foot of the strip, as Figma has its file
 * notifications there: nothing while nothing is, and a button with a ring when
 * something is. It opens to the detail: the loading of the assets of the page, the
 * build of the presentation and, when the diagnostics are on, the memory.
 */
export const RoomRailStatus = () => {
  const isRoomReady = useIsRoomReady();
  const isRoomSwitching = useWeave((state) => state.room.switching);
  const asyncState = useWeave((state) => state.asyncElements.state);
  const asyncLoaded = useWeave((state) => state.asyncElements.loaded);
  const asyncTotal = useWeave((state) => state.asyncElements.total);
  const building =
    useCollaborationRoom((state) => state.presentation.status) === "loading";
  const diagnostics = useCollaborationRoom(
    (state) => state.ui.diagnostics.visible,
  );

  const loadingAssets = asyncState !== "loaded";
  const busy = isRoomReady && !isRoomSwitching;
  if (!busy || !(loadingAssets || building || diagnostics)) {
    return null;
  }

  // the ring follows the assets while they load, and turns while the presentation is built
  const percent =
    loadingAssets && asyncTotal > 0
      ? Math.round((asyncLoaded / asyncTotal) * 100)
      : null;
  const Icon = loadingAssets ? BookImage : building ? Hammer : MemoryStick;
  const label = loadingAssets
    ? "Loading the assets"
    : building
      ? "Building the presentation"
      : "Diagnostics";

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`${label}: details`}
          title={label}
          className="relative mb-[8px] size-[40px] flex items-center justify-center rounded-none cursor-pointer text-[#595959] outline-none transition-colors duration-100 motion-reduce:transition-none hover:bg-[#f2f2f2] focus-visible:ring-2 focus-visible:ring-[#0d99ff] focus-visible:ring-offset-1 [&_svg]:size-[18px]"
        >
          {(percent !== null || building) && (
            <svg
              aria-hidden="true"
              viewBox="0 0 36 36"
              className={cn(
                "absolute inset-0 !size-full -rotate-90",
                building && percent === null && "motion-safe:animate-spin",
              )}
            >
              <circle
                cx="18"
                cy="18"
                r="15"
                fill="none"
                stroke="#e5e5e5"
                strokeWidth="2"
              />
              <circle
                cx="18"
                cy="18"
                r="15"
                fill="none"
                stroke="#2d2d2d"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray={RING}
                strokeDashoffset={RING * (1 - (percent ?? 25) / 100)}
              />
            </svg>
          )}
          <Icon strokeWidth={1.25} />
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="right"
        align="end"
        sideOffset={8}
        className="w-[300px] rounded-none border-[0.5px] border-[#c9c9c9] p-[12px] shadow-none drop-shadow"
      >
        <div className="flex flex-col gap-3 font-inter text-xs">
          {loadingAssets && (
            <Row icon={<BookImage strokeWidth={1.25} size={16} />}>
              <div className="flex items-center gap-2">
                <AsyncAssetsToolbar />
              </div>
            </Row>
          )}
          {building && (
            <Row icon={<Hammer strokeWidth={1.25} size={16} />}>
              <PresentationBuildStatus />
            </Row>
          )}
          {diagnostics && (
            <Row icon={<MemoryStick strokeWidth={1.25} size={16} />}>
              <div className="flex items-center gap-2">
                <MemoryToolbar />
              </div>
            </Row>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};
