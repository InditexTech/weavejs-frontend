// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { moveTo } from "@/lib/frame-order";

export type ArrangedFrame = {
  id: string;
  title: string;
  size?: string;
  image?: HTMLImageElement;
};

const SLIDE_MS = 240;

const MOVE =
  "flex h-8 w-8 cursor-pointer items-center justify-center border-l-[0.5px] border-[#c9c9c9] bg-white hover:bg-[#f0f0f0] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0d99ff] disabled:cursor-default disabled:opacity-40 disabled:hover:bg-white";

/** The number of a frame, which can be written over to take it there. */
function Position({
  place,
  title,
  onSet,
}: Readonly<{
  place: number;
  title: string;
  onSet: (place: number) => void;
}>) {
  const current = String(place + 1);
  const [value, setValue] = React.useState(current);

  React.useEffect(() => setValue(current), [current]);

  return (
    <input
      aria-label={`Position of frame ${title}`}
      inputMode="numeric"
      value={value}
      onFocus={(e) => e.target.select()}
      onChange={(e) => {
        if (/^\d*$/.test(e.target.value)) setValue(e.target.value);
      }}
      onBlur={() => setValue(current)}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Enter" && Number(value)) onSet(Number(value) - 1);
        if (e.key === "Escape") e.currentTarget.blur();
      }}
      className="absolute left-0 top-0 h-8 w-9 bg-[#1a1a1a] text-center font-inter text-xs tabular-nums text-white outline-none focus:bg-[#0d99ff]"
    />
  );
}

/** The frames as large previews, to put in order. */
export function FramesArrange({
  frames,
  onReorder,
}: Readonly<{
  frames: ArrangedFrame[];
  onReorder: (ids: string[]) => void;
}>) {
  // the order while a card is being dragged, saved when it is let go
  const [draft, setDraft] = React.useState<string[] | null>(null);
  const [dragged, setDragged] = React.useState<string | null>(null);
  const cards = React.useRef(new Map<string, HTMLDivElement>());
  const tops = React.useRef(new Map<string, number>());

  const saved = frames.map((frame) => frame.id);
  const ids = draft ?? saved;
  const byId = new Map(frames.map((frame) => [frame.id, frame]));

  // slide the cards from where they were to where they are now
  React.useLayoutEffect(() => {
    const still = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    for (const [id, card] of cards.current) {
      const before = tops.current.get(id);
      const after = card.offsetTop;
      tops.current.set(id, after);
      if (still || before === undefined || before === after) continue;

      card.animate?.(
        [
          { transform: `translateY(${before - after}px)` },
          { transform: "none" },
        ],
        { duration: SLIDE_MS, easing: "cubic-bezier(0.16,1,0.3,1)" },
      );
    }
  });

  const move = (id: string, place: number) => {
    const next = moveTo(saved, id, place);
    onReorder(next);
    requestAnimationFrame(() =>
      cards.current.get(id)?.scrollIntoView({ block: "nearest" }),
    );
  };

  const drop = () => {
    if (draft && draft.join() !== saved.join()) onReorder(draft);
    setDraft(null);
    setDragged(null);
  };

  return (
    <div role="list" className="flex w-full flex-col gap-4 p-[12px]">
      {ids.map((id, place) => {
        const frame = byId.get(id);
        if (!frame) return null;

        return (
          <div
            key={id}
            role="listitem"
            tabIndex={0}
            aria-label={`${frame.title}, ${place + 1} of ${ids.length}. Arrow up or down to move.`}
            ref={(node) => {
              if (node) cards.current.set(id, node);
              else cards.current.delete(id);
            }}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData("text/plain", id);
              setDragged(id);
              setDraft(saved);
            }}
            onDragOver={(e) => {
              if (!dragged) return;
              e.preventDefault();
              if (dragged === id) return;
              // not while the cards are still sliding under the pointer
              if (cards.current.get(id)?.getAnimations?.().length) return;
              setDraft(moveTo(ids, dragged, place));
            }}
            onDrop={(e) => e.preventDefault()}
            onDragEnd={drop}
            onKeyDown={(e) => {
              if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
              e.preventDefault();
              e.stopPropagation();
              move(id, place + (e.key === "ArrowUp" ? -1 : 1));
            }}
            className={`group flex cursor-grab flex-col gap-2 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${dragged === id ? "opacity-40" : ""}`}
          >
            <div className="relative aspect-video overflow-hidden border-[0.5px] border-[#c9c9c9] bg-[#fafafa] group-hover:border-black">
              {frame.image && (
                <img
                  src={frame.image.src}
                  alt=""
                  draggable={false}
                  className="absolute inset-0 h-full w-full object-contain"
                />
              )}
              <Position
                place={place}
                title={frame.title}
                onSet={(to) => move(id, to)}
              />
              <div className="absolute right-0 top-0 flex opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 motion-reduce:transition-none [@media(hover:none)]:opacity-100">
                <button
                  type="button"
                  aria-label={`Move frame ${frame.title} earlier`}
                  className={MOVE}
                  disabled={place === 0}
                  onClick={() => move(id, place - 1)}
                >
                  <ArrowUp size={16} strokeWidth={1.25} />
                </button>
                <button
                  type="button"
                  aria-label={`Move frame ${frame.title} later`}
                  className={MOVE}
                  disabled={place === ids.length - 1}
                  onClick={() => move(id, place + 1)}
                >
                  <ArrowDown size={16} strokeWidth={1.25} />
                </button>
              </div>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <div className="min-w-0 flex-1 truncate font-inter text-[13px] text-[#1a1a1a]">
                {frame.title}
              </div>
              {frame.size && (
                <div className="shrink-0 whitespace-nowrap font-inter text-xs font-light tabular-nums text-[#757575]">
                  {frame.size}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
