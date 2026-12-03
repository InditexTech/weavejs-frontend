// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { cn } from "@/lib/utils";

interface KeepRatioToggleProps {
  pressed: boolean;
  disabled?: boolean;
  className?: string;
  onClick: () => void;
}

export const KeepRatioToggle = ({
  pressed,
  disabled,
  className,
  onClick,
}: Readonly<KeepRatioToggleProps>) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={pressed}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex items-center justify-start gap-2 w-full min-h-7 px-0.5 cursor-pointer",
        "text-[11px] font-inter text-[#595959] hover:text-black",
        "transition-colors duration-200 ease-in-out",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0d99ff]",
        { ["text-black"]: pressed },
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "box-border flex items-center h-4 w-7 shrink-0 p-0.5 rounded-full transition-colors duration-200 ease-in-out",
          pressed ? "bg-[#1a1a1a]" : "bg-[#d4d4d4]",
        )}
      >
        <span
          className={cn(
            "block size-3 shrink-0 rounded-full bg-white",
            "shadow-[0_1px_2px_rgba(0,0,0,0.25)] transition-transform duration-200 ease-in-out",
            pressed ? "translate-x-3" : "translate-x-0",
          )}
        />
      </span>
      <span className="text-nowrap">Keep ratio</span>
    </button>
  );
};
