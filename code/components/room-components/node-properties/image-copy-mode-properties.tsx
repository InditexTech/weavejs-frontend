// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useCollaborationRoom } from "@/store/store";
import { cn } from "@/lib/utils";
import { useCopying } from "../hooks/use-copy-mode";

const EASE =
  "duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

/** One sheet for the image; two for a copy, which peels apart when picked. */
const TargetIcon = ({
  copy,
  active,
}: Readonly<{ copy: boolean; active: boolean }>) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 14 14"
    className="size-[14px] shrink-0"
    fill="none"
    stroke="currentColor"
  >
    {copy ? (
      <>
        <rect x="1.5" y="1.5" width="8" height="8" />
        <rect
          x="2.5"
          y="2.5"
          width="8"
          height="8"
          className={cn(
            "transition-[transform,fill]",
            EASE,
            active
              ? "translate-x-[2px] translate-y-[2px] fill-white"
              : "fill-[#f5f5f5]",
          )}
        />
      </>
    ) : (
      <rect x="2.5" y="2.5" width="9" height="9" />
    )}
  </svg>
);

/** Whether flip and Apply change the selected image or a copy of it. */
export function ImageCopyModeSwitch() {
  const copying = useCopying();
  const setCopyMode = useCollaborationRoom((state) => state.setCopyMode);

  const option = (label: string, copy: boolean) => (
    <button
      type="button"
      aria-pressed={copying === copy}
      className={cn(
        "relative flex h-6 min-w-0 cursor-pointer items-center justify-center gap-1.5 outline-none transition-colors focus-visible:outline-2 focus-visible:outline-[#0d99ff]",
        EASE,
        copying === copy ? "text-[#1a1a1a]" : "text-[#757575] hover:text-black",
      )}
      onClick={() => setCopyMode(copy)}
    >
      <TargetIcon copy={copy} active={copying === copy} />
      <span className="truncate">{label}</span>
    </button>
  );

  return (
    <div
      className="flex flex-col gap-1 font-inter text-xs"
      role="group"
      aria-label="Apply to"
      title="For Apply, flip and background removal. Hold Alt to switch once. Flip: Shift+H, Shift+V."
    >
      <div className="relative grid grid-cols-2 bg-[#f5f5f5] p-0.5">
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] bg-white shadow-[0_0_0_1px_#c9c9c9] transition-transform",
            EASE,
            copying && "translate-x-full",
          )}
        />
        {option("This image", false)}
        {option("A copy", true)}
      </div>
    </div>
  );
}
