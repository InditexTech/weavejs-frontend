// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import * as React from "react";
import { LogOut, Timer, Trash2, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";

type ConfirmTone = "danger" | "neutral" | "warning";

const TONES: Record<
  ConfirmTone,
  { icon: LucideIcon; tile: string; confirm: string }
> = {
  danger: {
    icon: Trash2,
    tile: "bg-[#fdecec] text-[#b42329] border-[#e5484d]/30",
    confirm: "bg-[#e5484d] text-white hover:bg-[#d23a3f]",
  },
  warning: {
    icon: Timer,
    tile: "bg-[#fff4dc] text-[#9a5b00] border-[#f5a524]/40",
    confirm: "bg-[#1b1d22] text-white hover:bg-black",
  },
  neutral: {
    icon: LogOut,
    tile: "bg-[#e6f4ff] text-[#0a6fb8] border-[#0d99ff]/30",
    confirm: "bg-[#1b1d22] text-white hover:bg-black",
  },
};

type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: React.ReactNode;
  confirmLabel: string;
  pendingLabel?: string;
  cancelLabel?: string;
  tone?: ConfirmTone;
  icon?: LucideIcon;
  pending?: boolean;
  /** Blocks the confirm button only; cancel stays usable. */
  confirmDisabled?: boolean;
  /** Where the focus goes when the dialog closes; the default is what opened it. */
  onCloseAutoFocus?: (event: Event) => void;
  onConfirm: () => void;
  /** Extra content between the description and the actions. */
  children?: React.ReactNode;
  /** Replaces the cancel / confirm pair when the dialog has a single way out. */
  footer?: React.ReactNode;
};

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  pendingLabel,
  cancelLabel = "CANCEL",
  tone = "neutral",
  icon,
  pending = false,
  confirmDisabled = false,
  onCloseAutoFocus,
  onConfirm,
  children,
  footer,
}: Readonly<ConfirmDialogProps>) {
  const config = TONES[tone];
  const Icon = icon ?? config.icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="sm"
        light
        className="gap-0 border border-[#e4e6eb] p-0"
        onCloseAutoFocus={onCloseAutoFocus}
        onOpenAutoFocus={(e) => {
          // Destructive actions start on the safe choice.
          if (tone === "danger") {
            e.preventDefault();
            (e.currentTarget as HTMLElement)
              .querySelector<HTMLElement>("[data-confirm-cancel]")
              ?.focus();
          }
        }}
      >
        <div className="flex gap-3 p-4">
          <div
            aria-hidden="true"
            className={cn(
              "confirm-icon flex size-8 shrink-0 items-center justify-center border",
              config.tile,
            )}
          >
            <Icon size={16} strokeWidth={1.5} />
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <DialogTitle className="text-lg font-normal leading-6 tracking-[-0.01em]">
              {title}
            </DialogTitle>
            <DialogDescription className="break-words text-[12.5px] leading-[1.55] text-[#5b606b]">
              {description}
            </DialogDescription>
          </div>
        </div>
        {children}
        <DialogFooter className="gap-2 border-t border-[#e4e6eb] bg-white px-4 py-2.5">
          {footer ?? (
            <>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                data-confirm-cancel
                disabled={pending}
                className="cursor-pointer font-inter rounded-none bg-white text-xs text-[#1b1d22] shadow-[inset_0_0_0_1px_#e4e6eb] hover:bg-[#eceef2]"
                onClick={() => onOpenChange(false)}
              >
                {cancelLabel}
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={pending || confirmDisabled}
                className={cn(
                  "cursor-pointer font-inter rounded-none text-xs",
                  config.confirm,
                )}
                onClick={onConfirm}
              >
                {pending ? (pendingLabel ?? confirmLabel) : confirmLabel}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
