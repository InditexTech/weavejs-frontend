// SPDX-FileCopyrightText: 2026 2026 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const FADE = 24;

const Arrow = (props: React.ComponentProps<"button">) => (
  <button
    type="button"
    // the tiles are already reachable by keyboard, and focusing one scrolls to it
    tabIndex={-1}
    className="flex size-5 cursor-pointer items-center justify-center text-[#595959] hover:bg-[#f5f5f5] hover:text-black active:bg-[#e5e5e5] disabled:pointer-events-none disabled:opacity-30"
    {...props}
  />
);

/** A labelled row of thumbnails that scrolls sideways. */
export const LookRow = ({
  label,
  children,
}: Readonly<{ label: string; children: React.ReactNode }>) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const [edges, setEdges] = React.useState({ start: false, end: false });

  const measure = React.useCallback(() => {
    const row = ref.current;
    if (!row) return;
    const start = row.scrollLeft > 1;
    const end = row.scrollLeft + row.clientWidth < row.scrollWidth - 1;
    setEdges((current) =>
      current.start === start && current.end === end ? current : { start, end },
    );
  }, []);

  React.useLayoutEffect(() => {
    const row = ref.current;
    if (!row) return;
    // open on the picked look; scrollIntoView would also move the sidebar
    const active = row.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (active) {
      row.scrollLeft =
        active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2;
    }
    measure();

    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    return () => observer.disconnect();
  }, [measure]);

  const page = (direction: 1 | -1) => {
    const row = ref.current;
    row?.scrollBy({
      left: direction * row.clientWidth * 0.75,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };

  const mask = `linear-gradient(to right, transparent, #000 ${edges.start ? FADE : 0}px, #000 calc(100% - ${edges.end ? FADE : 0}px), transparent)`;

  return (
    // contained: the sidebar would otherwise grow to fit the whole row
    <div
      className="flex flex-col gap-1 [contain:inline-size]"
      aria-label={label}
      role="group"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-inter text-[11px] text-[#757575]">{label}</span>
        <div className="flex">
          <Arrow
            aria-label={`Scroll ${label.toLowerCase()} back`}
            disabled={!edges.start}
            onClick={() => page(-1)}
          >
            <ChevronLeft size={14} strokeWidth={1.5} />
          </Arrow>
          <Arrow
            aria-label={`Scroll ${label.toLowerCase()} forward`}
            disabled={!edges.end}
            onClick={() => page(1)}
          >
            <ChevronRight size={14} strokeWidth={1.5} />
          </Arrow>
        </div>
      </div>
      <div
        ref={ref}
        onScroll={measure}
        className="relative -mx-3 -my-1 flex snap-x scroll-px-3 gap-2 overflow-x-auto overscroll-x-contain px-3 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ maskImage: mask }}
      >
        {children}
      </div>
    </div>
  );
};
