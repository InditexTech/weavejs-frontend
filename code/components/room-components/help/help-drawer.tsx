// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { XIcon } from "lucide-react";
import { formatForDisplay } from "@tanstack/react-hotkeys";
import {
  DropdownMenuItem,
  DropdownMenuShortcut,
} from "@/components/ui/dropdown-menu";
import { useCollaborationRoom } from "@/store/store";
import { DRAWER_ELEMENTS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
  HELP_CATEGORIES,
  hotkeyParts,
  type HelpCategory,
} from "./help-shortcuts-data";

type HelpDrawerTriggerProps = {
  onClick?: () => void;
};

export const HelpDrawerTrigger = ({
  onClick = () => {},
}: Readonly<HelpDrawerTriggerProps>) => {
  const keyboardShortcutsVisible = useCollaborationRoom(
    (state) => state.drawer.keyboardShortcuts.visible,
  );
  const setShowDrawer = useCollaborationRoom((state) => state.setShowDrawer);

  return (
    <DropdownMenuItem
      onSelect={() => {
        setShowDrawer(
          DRAWER_ELEMENTS.keyboardShortcuts,
          !keyboardShortcutsVisible,
        );
        onClick?.();
      }}
      className="w-full text-xs cursor-pointer"
    >
      Keyboard shortcuts
      <DropdownMenuShortcut>
        {formatForDisplay("Alt+Mod+C")}
      </DropdownMenuShortcut>
    </DropdownMenuItem>
  );
};

const isMac = () =>
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad/.test(navigator.platform);

/** A key as the platform draws it: the symbol of the modifier on a Mac, its name elsewhere. */
const displayKey = (part: string) => {
  const mac = isMac();
  switch (part) {
    case "Mod":
      return mac ? "⌘" : "Ctrl";
    case "Shift":
      return mac ? "⇧" : "Shift";
    case "Alt":
      return mac ? "⌥" : "Alt";
    default:
      return part.length === 1 ? part.toUpperCase() : part;
  }
};

/** One shortcut as keycaps, a key each. */
const Keycaps = ({ hotkey }: Readonly<{ hotkey: string }>) => (
  <span className="flex shrink-0 items-center gap-[3px]">
    {hotkeyParts(hotkey).map((part, index) => (
      <kbd
        key={`${part}-${index}`}
        className="inline-flex h-[22px] min-w-[22px] items-center justify-center bg-white/10 px-1.5 font-inter text-[11px] font-medium text-white shadow-[inset_0_-2px_0_rgba(0,0,0,0.35)]"
      >
        {displayKey(part)}
      </kbd>
    ))}
  </span>
);

/** Five columns are in view, and a part of the sixth, to show that there are more. */
const COLUMN_WIDTH = "max(180px, calc(100% / 5.35))";

/**
 * The keyboard shortcuts, in a panel along the bottom of the window: a column
 * for each category, side by side, that scrolls sideways when they do not fit.
 * A bar of chips jumps to a category.
 */
export const HelpDrawer = ({
  categories: source = HELP_CATEGORIES,
}: Readonly<{ categories?: HelpCategory[] }>) => {
  const visible = useCollaborationRoom(
    (state) => state.drawer.keyboardShortcuts.visible,
  );
  const threadsEnabled = useCollaborationRoom(
    (state) => state.features.threads,
  );
  const setShowDrawer = useCollaborationRoom((state) => state.setShowDrawer);

  const [current, setCurrent] = React.useState(0);
  const scroller = React.useRef<HTMLDivElement>(null);
  // while the strip scrolls to a chosen column, the chip that was chosen stays the one on
  const chosenUntil = React.useRef(0);
  const columns = React.useRef<(HTMLDivElement | null)[]>([]);

  const close = React.useCallback(() => {
    setShowDrawer(DRAWER_ELEMENTS.keyboardShortcuts, false);
  }, [setShowDrawer]);

  const categories = React.useMemo(
    () =>
      source.map((category) => ({
        ...category,
        shortcuts: category.shortcuts.filter(
          (shortcut) => shortcut.requires !== "threads" || threadsEnabled,
        ),
      })),
    [source, threadsEnabled],
  );
  const total = categories.reduce((sum, c) => sum + c.shortcuts.length, 0);

  React.useEffect(() => {
    if (!visible) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible, close]);

  const follow = React.useCallback(() => {
    const element = scroller.current;
    if (!element || Date.now() < chosenUntil.current) {
      return;
    }

    let found = 0;
    columns.current.forEach((column, index) => {
      if (column && column.offsetLeft <= element.scrollLeft + 40) {
        found = index;
      }
    });
    setCurrent(found);
  }, []);

  // stays mounted while the exit animation plays
  const [mounted, setMounted] = React.useState(visible);
  const closing = mounted && !visible;

  React.useEffect(() => {
    if (visible) {
      setMounted(true);
      return;
    }
    const timeout = window.setTimeout(() => setMounted(false), 250);
    return () => window.clearTimeout(timeout);
  }, [visible]);

  if (!visible && !mounted) {
    return null;
  }

  return (
    <section
      data-room-ui=""
      role="dialog"
      aria-label="Keyboard shortcuts"
      aria-hidden={closing || undefined}
      onAnimationEnd={() => {
        if (closing) {
          setMounted(false);
        }
      }}
      className={cn(
        "fixed bottom-0 left-0 right-0 z-[60] flex h-[280px] flex-col bg-[#1e1e1e] font-inter text-white shadow-[0_-1px_2px_rgba(0,0,0,0.1),0_-1px_1px_rgba(0,0,0,0.06)]",
        closing ? "help-panel-out" : "help-panel-in",
      )}
    >
      <div className="flex h-[40px] shrink-0 items-center gap-3 border-b border-white/15 pl-4 pr-2">
        <h2 className="text-[13px] font-normal">Keyboard shortcuts</h2>
        <span className="text-[11px] text-white/50">{total} shortcuts</span>
        <span className="flex-1" />
        <button
          type="button"
          aria-label="Close"
          onClick={close}
          className="flex size-[26px] cursor-pointer items-center justify-center bg-transparent text-white/60 transition-colors hover:bg-[#0d99ff] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d99ff]"
        >
          <XIcon size={16} strokeWidth={1.25} />
        </button>
      </div>
      <div className="flex shrink-0 gap-1 overflow-x-auto px-3 pt-2 [scrollbar-width:none]">
        {categories.map((category, index) => (
          <button
            key={category.id}
            type="button"
            onClick={() => {
              const column = columns.current[index];
              const element = scroller.current;
              setCurrent(index);
              if (column && element) {
                chosenUntil.current = Date.now() + 700;
                element.scrollTo({
                  left: column.offsetLeft,
                  behavior: "smooth",
                });
              }
            }}
            className={cn(
              "flex h-6 shrink-0 cursor-pointer items-center gap-1.5 px-2.5 text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d99ff]",
              current === index
                ? "bg-white text-[#1a1a1a]"
                : "bg-white/10 text-white/75 hover:bg-white/15",
            )}
          >
            {category.label}
            <span
              className={current === index ? "text-black/40" : "text-white/40"}
            >
              {category.shortcuts.length}
            </span>
          </button>
        ))}
      </div>
      <div
        ref={scroller}
        onScroll={follow}
        className="relative flex min-h-0 flex-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {categories.map((category, index) => (
          <div
            key={category.id}
            ref={(element) => {
              columns.current[index] = element;
            }}
            style={{ width: COLUMN_WIDTH }}
            className="relative flex min-h-0 shrink-0 snap-start flex-col border-r border-white/10 px-4 pt-2.5 last:border-r-0"
          >
            <span
              aria-hidden="true"
              className="absolute left-0 right-0 top-0 h-px bg-white/40"
            />
            <h3 className="mb-1.5 flex justify-between text-[10px] font-normal uppercase tracking-[0.12em] text-white/70">
              {category.label}
              <span className="text-white/35">{category.shortcuts.length}</span>
            </h3>
            <ul className="min-h-0 flex-1 overflow-y-auto pb-3 [scrollbar-width:none]">
              {category.shortcuts.map((shortcut) => (
                <li
                  key={shortcut.label}
                  className="-mx-1.5 flex h-[24px] items-center justify-between gap-2 px-1.5 text-xs text-white/90 transition-colors hover:bg-white/10"
                >
                  <span className="truncate">{shortcut.label}</span>
                  <Keycaps hotkey={shortcut.hotkey} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
};
