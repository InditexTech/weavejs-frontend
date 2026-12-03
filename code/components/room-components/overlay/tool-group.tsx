// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Check, ChevronDown } from "lucide-react";
import { formatForDisplay } from "@tanstack/react-hotkeys";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ToolbarButton } from "../toolbar/toolbar-button";

const LONG_PRESS_MS = 350;
const STORAGE_PREFIX = "weave.toolbar.group.";

export type ToolGroupItem = {
  id: string;
  name: string;
  section?: string;
  shortcut?: string;
  icon: React.JSX.Element;
  label: React.ReactNode;
  onClick: () => void;
  active: () => boolean;
  hidden?: boolean;
};

type ToolGroupProps = {
  id: string;
  items: ToolGroupItem[];
  orientation: "horizontal" | "vertical";
  disabled?: boolean;
  openGroup: string | null;
  onOpenGroupChange: (groupId: string | null) => void;
  /** Tool shown in the main button when nothing was chosen yet. */
  defaultItemId?: string;
  /**
   * When true the last chosen tool stays in the main button (and is stored in
   * localStorage). When false the main button shows `fallbackIcon` unless one
   * of the tools of the group is active.
   */
  rememberLast?: boolean;
  fallbackIcon?: React.JSX.Element;
  fallbackLabel?: React.ReactNode;
};

function readStoredItem(groupId: string, items: ToolGroupItem[]) {
  if (typeof window === "undefined") return undefined;
  try {
    const stored = window.localStorage.getItem(STORAGE_PREFIX + groupId);
    return items.some((item) => item.id === stored)
      ? (stored as string)
      : undefined;
  } catch {
    return undefined;
  }
}

export function ToolGroup({
  id,
  items,
  orientation,
  disabled = false,
  openGroup,
  onOpenGroupChange,
  defaultItemId,
  rememberLast = true,
  fallbackIcon,
  fallbackLabel,
}: Readonly<ToolGroupProps>) {
  const visibleItems = React.useMemo(
    () => items.filter((item) => !item.hidden),
    [items],
  );

  const [selectedId, setSelectedId] = React.useState<string | undefined>(() =>
    rememberLast ? readStoredItem(id, visibleItems) : undefined,
  );

  const longPressTimer = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const longPressed = React.useRef(false);

  const open = openGroup === id;

  const activeItem = visibleItems.find((item) => item.active());
  const rememberedItem = rememberLast
    ? visibleItems.find((item) => item.id === (selectedId ?? defaultItemId))
    : undefined;
  const mainItem = activeItem ?? rememberedItem;

  const clearLongPress = React.useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

  React.useEffect(() => clearLongPress, [clearLongPress]);

  const selectItem = React.useCallback(
    (item: ToolGroupItem) => {
      onOpenGroupChange(null);
      if (rememberLast) {
        setSelectedId(item.id);
        try {
          window.localStorage.setItem(STORAGE_PREFIX + id, item.id);
        } catch {
          // storage unavailable, the choice just lasts for this session
        }
      }
      item.onClick();
    },
    [id, onOpenGroupChange, rememberLast],
  );

  const sections = React.useMemo(() => {
    const result: { name?: string; items: ToolGroupItem[] }[] = [];
    for (const item of visibleItems) {
      const last = result[result.length - 1];
      if (last && last.name === item.section) {
        last.items.push(item);
      } else {
        result.push({ name: item.section, items: [item] });
      }
    }
    return result;
  }, [visibleItems]);

  const tooltipSide = orientation === "horizontal" ? "top" : "right";

  if (visibleItems.length === 0) {
    return null;
  }

  return (
    <DropdownMenu
      modal={false}
      open={open}
      onOpenChange={(next) => onOpenGroupChange(next ? id : null)}
    >
      <div
        className={cn(
          "relative flex h-[44px] shrink-0 items-stretch transition-colors duration-100",
          {
            ["bg-[#2e2e2e]"]: !!mainItem?.active(),
          },
        )}
        onPointerDown={(e) => {
          if (disabled || e.button !== 0) return;
          longPressed.current = false;
          clearLongPress();
          longPressTimer.current = setTimeout(() => {
            longPressed.current = true;
            onOpenGroupChange(id);
          }, LONG_PRESS_MS);
        }}
        onPointerUp={clearLongPress}
        onPointerLeave={clearLongPress}
        onPointerCancel={clearLongPress}
        onClickCapture={(e) => {
          if (longPressed.current) {
            longPressed.current = false;
            e.stopPropagation();
            e.preventDefault();
          }
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          if (!disabled) onOpenGroupChange(id);
        }}
      >
        <ToolbarButton
          className="rounded-none !w-[34px] !min-w-[34px]"
          icon={mainItem?.icon ?? (fallbackIcon as React.JSX.Element)}
          disabled={disabled}
          active={mainItem ? mainItem.active() : false}
          pressed={mainItem ? mainItem.active() : undefined}
          onClick={() => {
            if (mainItem) {
              mainItem.onClick();
              return;
            }
            onOpenGroupChange(open ? null : id);
          }}
          label={mainItem?.label ?? fallbackLabel}
          tooltipSide={tooltipSide}
          tooltipAlign="center"
          size="compact"
        />
        <DropdownMenuTrigger
          disabled={disabled}
          aria-label="More tools in this group"
          title="More tools"
          className={cn(
            "relative flex h-full w-[16px] shrink-0 items-center justify-center pr-[2px] outline-none transition-colors duration-100 focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-2 focus-visible:outline-[#0d99ff]",
            {
              ["cursor-pointer"]: !disabled,
              ["opacity-50"]: disabled,
              ["text-white/60 hover:bg-white/15 hover:text-white data-[state=open]:bg-white/15 data-[state=open]:text-white"]:
                !!mainItem?.active() && !disabled,
              ["text-[#757575] hover:bg-[#f0f0f0] hover:text-black data-[state=open]:bg-[#f0f0f0] data-[state=open]:text-black"]:
                !mainItem?.active() && !disabled,
              ["text-white/60"]: !!mainItem?.active() && disabled,
              ["text-[#757575]"]: !mainItem?.active() && disabled,
            },
          )}
        >
          <ChevronDown size={12} strokeWidth={1.5} aria-hidden="true" />
        </DropdownMenuTrigger>
      </div>
      <DropdownMenuContent
        onCloseAutoFocus={(e) => {
          e.preventDefault();
        }}
        align="start"
        side={tooltipSide}
        alignOffset={orientation === "vertical" ? -4 : 0}
        sideOffset={8}
        className="min-w-[232px]"
      >
        {sections.map((section, sectionIndex) => (
          <React.Fragment key={section.name ?? `section-${sectionIndex}`}>
            {sectionIndex > 0 && <DropdownMenuSeparator />}
            {section.name && (
              <DropdownMenuLabel>{section.name}</DropdownMenuLabel>
            )}
            {section.items.map((item) => {
              const isActive = item.active();
              return (
                <DropdownMenuItem
                  key={item.id}
                  className="w-full cursor-pointer gap-2"
                  onSelect={() => selectItem(item)}
                >
                  {React.cloneElement(item.icon, {
                    size: 16,
                    strokeWidth: 1.25,
                    className: "shrink-0",
                  } as React.Attributes)}
                  <span className="flex-1">{item.name}</span>
                  {item.shortcut && (
                    <DropdownMenuShortcut>
                      {formatForDisplay(item.shortcut)}
                    </DropdownMenuShortcut>
                  )}
                  {isActive && <Check size={14} strokeWidth={1.5} />}
                </DropdownMenuItem>
              );
            })}
          </React.Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
