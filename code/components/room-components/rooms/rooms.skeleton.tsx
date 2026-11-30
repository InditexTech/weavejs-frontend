// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { cn } from "@/lib/utils";

const GRID =
  "grid grid-cols-1 @min-[800px]:grid-cols-2 @min-[1200px]:grid-cols-3 @min-[1600px]:grid-cols-4";

function Block({ className }: Readonly<{ className?: string }>) {
  return (
    <div
      aria-hidden="true"
      className={cn("room-thumb-shimmer !bg-[#efefef]", className)}
    />
  );
}

type ListSkeletonProps = {
  list?: boolean;
  /** Rooms of the standalone and templates examples are plain rows. */
  plain?: boolean;
};

/** Stand-in for the rooms, with the shape of the layout that will replace it. */
export function RoomsListSkeleton({
  list = false,
  plain = false,
}: Readonly<ListSkeletonProps>) {
  if (list) {
    return (
      <div className="w-full">
        {Array.from({ length: 5 }, (_, i) => (
          <div
            key={i}
            className="grid grid-cols-[160px_1fr_96px_160px_96px] items-center gap-5 border-b-[0.5px] border-[#c9c9c9] px-8 py-3"
          >
            <Block className="aspect-video rounded-lg" />
            <Block className="h-4 w-2/5 rounded-sm" />
            <Block className="h-3 w-14 rounded-sm" />
            <Block className="h-3 w-24 rounded-sm" />
            <span />
          </div>
        ))}
      </div>
    );
  }
  if (plain) {
    return (
      <div className="grid grid-cols-1 gap-3 px-8 py-6">
        {Array.from({ length: 5 }, (_, i) => (
          <Block key={i} className="h-14 rounded-lg" />
        ))}
      </div>
    );
  }
  return (
    <div className={cn(GRID, "gap-x-5 gap-y-8 px-8 pt-6 pb-10")}>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="flex flex-col gap-3">
          <Block className="aspect-video rounded-lg border-[0.5px] border-[#c9c9c9]" />
          <div className="flex flex-col gap-2">
            <Block className="h-4 w-3/5 rounded-sm" />
            <Block className="h-3 w-2/5 rounded-sm" />
          </div>
        </div>
      ))}
    </div>
  );
}
