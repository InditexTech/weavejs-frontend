// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { BookImage, Hammer, MemoryStick } from "lucide-react";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { cn } from "@/lib/utils";
import { useIsRoomReady } from "../room-components/hooks/use-is-room-ready";

const RING = 2 * Math.PI * 15;

type StatusItemProps = {
  label: string;
  icon: React.ReactNode;
  caption?: string;
  // 0 to 100 to fill the ring, or null to turn it
  percent: number | null;
};

/** One thing that is going on, always in view: a ring with its icon, and its number under it. */
const StatusItem = ({
  label,
  icon,
  caption,
  percent,
}: Readonly<StatusItemProps>) => (
  <div
    role="status"
    aria-label={caption ? `${label}: ${caption}` : label}
    title={caption ? `${label}: ${caption}` : label}
    className="w-full flex flex-col items-center gap-[2px] text-[#595959] select-none"
  >
    <div className="relative size-[40px] flex items-center justify-center [&_svg]:size-[18px]">
      <svg
        aria-hidden="true"
        viewBox="0 0 36 36"
        className={cn(
          "absolute inset-0 !size-full -rotate-90",
          percent === null && "motion-safe:animate-spin",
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
      {icon}
    </div>
    {caption && (
      <span className="font-inter text-[10px] leading-none tabular-nums">
        {caption}
      </span>
    )}
  </div>
);

/**
 * What is going on in the room, at the foot of the strip: the loading of the assets of
 * the page, the build of the presentation and, when the diagnostics are on, the memory.
 * The assets and the presentation show as a ring, the diagnostics as just its icon,
 * nothing to click or to hover, and nothing while there is nothing to tell.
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

  const busy = isRoomReady && !isRoomSwitching;
  const loadingAssets = busy && asyncState !== "loaded";

  if (!(loadingAssets || building || diagnostics)) {
    return null;
  }

  const assetsPercent =
    asyncTotal > 0 ? Math.round((asyncLoaded / asyncTotal) * 100) : null;

  return (
    <div className="w-full flex flex-col items-center gap-[8px] mb-[8px]">
      {loadingAssets && (
        <StatusItem
          label="Loading the assets"
          icon={<BookImage strokeWidth={1.25} />}
          caption={assetsPercent === null ? undefined : `${assetsPercent}%`}
          percent={assetsPercent}
        />
      )}
      {busy && building && (
        <StatusItem
          label="Building the presentation"
          icon={<Hammer strokeWidth={1.25} />}
          percent={null}
        />
      )}
      {diagnostics && (
        <div
          role="status"
          aria-label="Diagnostics"
          title="Diagnostics"
          className="size-[40px] flex items-center justify-center text-[#595959] [&_svg]:size-[18px]"
        >
          <MemoryStick strokeWidth={1.25} />
        </div>
      )}
    </div>
  );
};
