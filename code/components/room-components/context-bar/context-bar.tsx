// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useIAChat } from "@/store/ia-chat";
import { useSidebarsLayout } from "@/components/room-components/hooks/use-sidebars-layout";
import { useContextBar } from "@/store/context-bar";
import { useCollaborationRoom } from "@/store/store";
import {
  contextBarArea,
  placeContextBar,
  type Size,
} from "@/lib/context-bar-placement";
import {
  ROOM_FLOAT_GAP,
  ROOM_RULER_SIZE,
  ROOM_TOOLS_RESERVE,
  stackedAbove,
} from "@/lib/room-layout";
import { useSelectionAnchor } from "./use-selection-anchor";

/**
 * The one bar of the canvas, for what can be done with what is selected or
 * with the tool in use. It stands above the selection, below it if there is no
 * room above, and at the top centre of the canvas when nothing is selected or
 * it is not in view. The surfaces do not place themselves: they put what they
 * have in a row of this bar (see `ContextBarSlot`), so they cannot overlap.
 */
export function ContextBar() {
  const host = React.useRef<HTMLDivElement>(null);
  const content = React.useRef<HTMLDivElement>(null);
  const [size, setSize] = React.useState<Size | null>(null);
  const measured = React.useRef<Size | null>(null);

  const { layoutMode, insets, leftWidth, rightWidth } = useSidebarsLayout();
  const promptHeight = useIAChat((state) => state.promptHeight);
  const rulersVisible = useCollaborationRoom(
    (state) => state.ui.rulers.visible,
  );

  const setRow = useContextBar((state) => state.setRow);
  const occupied = useContextBar(
    (state) => state.occupied.hint > 0 || state.occupied.main > 0,
  );
  const formatOccupied = useContextBar((state) => state.occupied.format > 0);
  const setHint = React.useCallback(
    (element: HTMLElement | null) => setRow("hint", element),
    [setRow],
  );
  const setMain = React.useCallback(
    (element: HTMLElement | null) => setRow("main", element),
    [setRow],
  );
  const setFormat = React.useCallback(
    (element: HTMLElement | null) => setRow("format", element),
    [setRow],
  );

  const { anchor, canvas } = useSelectionAnchor(
    host,
    `${layoutMode}-${insets.left}-${insets.right}-${leftWidth}-${rightWidth}`,
  );

  const measure = React.useCallback(() => {
    const box = content.current?.getBoundingClientRect();
    if (!box) return;
    // Whole pixels: at a fraction of one the size flips with every position.
    const width = Math.round(box.width);
    const height = Math.round(box.height);
    // Not a state update that finds nothing new: set in a layout effect, that
    // renders again, and the effect runs again, with no end.
    const last = measured.current;
    if (last && last.width === width && last.height === height) return;
    measured.current = { width, height };
    setSize({ width, height });
  }, []);

  // Measured with what it holds before it is painted, so it never shows in the
  // place of the last thing it held.
  React.useLayoutEffect(measure);

  React.useEffect(() => {
    const element = content.current;
    if (!element) return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [measure]);

  const area = canvas
    ? contextBarArea({
        canvas,
        insetLeft: layoutMode === "floating" ? insets.left : 0,
        insetRight: layoutMode === "floating" ? insets.right : 0,
        promptHeight,
        rulerSize: rulersVisible ? ROOM_RULER_SIZE : 0,
      })
    : null;
  const placed =
    area && size && size.width > 0
      ? placeContextBar({ anchor, size, area })
      : null;

  return (
    <>
      <div
        ref={host}
        data-context-bar=""
        data-placement={placed?.placement}
        className="pointer-events-none absolute left-0 top-0"
        style={{
          transform: placed
            ? `translate(${placed.left}px, ${placed.top}px)`
            : "",
          maxWidth: area?.width,
          visibility: occupied && placed ? "visible" : "hidden",
        }}
      >
        <div
          ref={content}
          className="flex w-max max-w-full flex-col items-center gap-2"
        >
          <div
            ref={setHint}
            role="status"
            className="pointer-events-none flex items-center justify-center empty:hidden"
          />
          <div
            ref={setMain}
            className="pointer-events-none flex flex-wrap items-center justify-center gap-[16px] empty:hidden"
          />
        </div>
      </div>
      <div
        data-context-bar-format=""
        className="pointer-events-none absolute z-[10] flex justify-center px-[8px]"
        style={{
          left: insets.left,
          right: insets.right,
          bottom:
            ROOM_TOOLS_RESERVE + ROOM_FLOAT_GAP + stackedAbove(promptHeight),
          visibility: formatOccupied ? "visible" : "hidden",
        }}
      >
        <div
          ref={setFormat}
          className="pointer-events-none flex max-w-full items-center justify-center empty:hidden"
        />
      </div>
    </>
  );
}
