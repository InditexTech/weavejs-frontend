// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Images, MemoryStick, Presentation } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { cn } from "@/lib/utils";
import { getAllPages } from "@/api/pages/get-all-pages";
import { useImageDisplayProgress } from "../room-components/hooks/use-image-display-progress";
import { useIsRoomReady } from "../room-components/hooks/use-is-room-ready";
import { readHeapMemory } from "../room-components/toolbars/memory.toolbar";

const RING = 2 * Math.PI * 15;

type StatusItemProps = {
  label: string;
  icon: React.ReactNode;
  caption?: string;
  detail?: string;
  // 0 to 100 to fill the ring, or null to turn it
  percent: number | null;
};

/** One thing that is going on, always in view: a ring with its icon, and its number under it. */
const StatusItem = ({
  label,
  icon,
  caption,
  detail,
  percent,
}: Readonly<StatusItemProps>) => (
  <div
    role="status"
    aria-label={caption ? `${label}: ${caption}` : label}
    title={detail ?? (caption ? `${label}: ${caption}` : label)}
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
 * What is going on in the room, at the foot of the strip: the build of the
 * presentation and, when the diagnostics are on, the memory. Each shows as a ring with its icon; the tooltip has the detail, and there is
 * nothing to click and nothing while there is nothing to tell.
 */
export const RoomRailStatus = ({
  showBuild = true,
}: Readonly<{ showBuild?: boolean }>) => {
  const isRoomReady = useIsRoomReady();
  const isRoomSwitching = useWeave((state) => state.room.switching);
  const buildStatus = useCollaborationRoom(
    (state) => state.presentation.status,
  );
  const building = showBuild && buildStatus === "loading";
  const loadedPages = useCollaborationRoom(
    (state) => state.presentation.loadedPages,
  );
  const roomId = useCollaborationRoom(
    (state) => state.pages.actualPageElement?.roomId,
  );
  const diagnostics = useCollaborationRoom(
    (state) => state.ui.diagnostics.visible,
  );

  const [memory, setMemory] = React.useState(() =>
    typeof performance === "undefined" ? null : readHeapMemory(),
  );

  React.useEffect(() => {
    if (!diagnostics) return;
    const update = () => setMemory(readHeapMemory());
    update();
    const intervalId = setInterval(update, 1000);
    return () => clearInterval(intervalId);
  }, [diagnostics]);

  const { data: pagesData } = useQuery({
    queryKey: ["getAllPages", roomId ?? ""],
    queryFn: () => getAllPages(roomId ?? "", "active"),
    enabled: !!roomId && building,
  });
  const totalPages = pagesData?.items?.length ?? 0;
  // the ring fills as the slides are rendered; it turns only until the number of slides is known
  const buildPercent =
    totalPages > 0
      ? Math.min(100, Math.round((loadedPages / totalPages) * 100))
      : null;

  const { ready: imagesReady, total: imagesTotal } = useImageDisplayProgress();
  const loadingAssets = imagesTotal > 0 && imagesReady < imagesTotal;
  const assetsPercent = Math.min(
    99,
    Math.floor((imagesReady / Math.max(imagesTotal, 1)) * 100),
  );

  const busy = isRoomReady && !isRoomSwitching;

  if (!(building || diagnostics || loadingAssets)) {
    return null;
  }

  return (
    <div className="w-full flex flex-col items-center gap-[8px] mb-[8px]">
      {loadingAssets && (
        <StatusItem
          label="Loading images"
          icon={<Images strokeWidth={1.25} />}
          caption={`${assetsPercent}%`}
          detail={`Loading images: ${imagesReady} of ${imagesTotal} ready`}
          percent={assetsPercent}
        />
      )}
      {busy && building && (
        <StatusItem
          label="Building the presentation"
          icon={<Presentation strokeWidth={1.25} />}
          caption={buildPercent === null ? undefined : `${buildPercent}%`}
          detail={
            totalPages > 0
              ? `Building the presentation: ${Math.min(loadedPages, totalPages)} of ${totalPages} slides`
              : undefined
          }
          percent={buildPercent}
        />
      )}
      {diagnostics &&
        (memory ? (
          <StatusItem
            label="Diagnostics"
            icon={<MemoryStick strokeWidth={1.25} />}
            detail={`Memory: ${memory.used} MB of ${memory.total} MB`}
            percent={
              memory.total > 0
                ? Math.min(100, Math.round((memory.used / memory.total) * 100))
                : 0
            }
          />
        ) : (
          <div
            role="status"
            aria-label="Diagnostics"
            title="Diagnostics: memory is not available in this browser"
            className="size-[40px] flex items-center justify-center text-[#595959] [&_svg]:size-[18px]"
          >
            <MemoryStick strokeWidth={1.25} />
          </div>
        ))}
    </div>
  );
};
