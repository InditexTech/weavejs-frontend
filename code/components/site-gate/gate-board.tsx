// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type { CSSProperties, ReactNode } from "react";
import { ExternalLink } from "lucide-react";
import { DOCUMENTATION_URL, GITHUB_URL } from "@/lib/constants";
import { Logo } from "@/components/utils/logo";
import "./gate-board.css";
import { CANVAS_DOTS, Cursor } from "@/components/home/canvas-bits";

const LINK =
  "inline-flex items-center gap-1.5 px-3.5 py-2 text-xs tracking-[0.08em] text-white transition-colors duration-150 hover:bg-[#0d99ff] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-white";

/** A handle of the picked element: it pops in after the element is placed. */
const Handle = ({
  className,
  delay,
}: Readonly<{ className: string; delay: string }>) => (
  <span
    aria-hidden="true"
    className={`cs-handle absolute size-2 border border-neutral-900 bg-white ${className}`}
    style={{ "--cs-d": delay } as CSSProperties}
  />
);

/** One line of the notice: they come one after the other. */
const line = (n: number): CSSProperties =>
  ({ "--cs-d": `${0.55 + n * 0.1}s` }) as CSSProperties;

/**
 * What takes the place of the app while it is closed or down: a Weave.js board, with the notice as
 * the element that is picked, two people on it, and the links in the toolbar of the board.
 */
export function GateBoard({
  tag,
  corner,
  title,
  children,
}: Readonly<{
  /** The label of the picked element. */
  tag: string;
  /** What the corner of the element says. */
  corner: string;
  title: ReactNode;
  children: ReactNode;
}>) {
  return (
    <div
      className="cs-board relative isolate flex min-h-screen flex-col overflow-hidden bg-[#fafafa] font-sans text-foreground"
      style={CANVAS_DOTS}
    >
      <main className="relative flex flex-1 items-center justify-center px-6 pb-24">
        <div
          aria-hidden="true"
          className="cs-person-a pointer-events-none absolute left-[14%] top-[28%] hidden select-none md:block"
        >
          <Cursor name="Ana" color="#3d3fa5" />
        </div>
        <div
          aria-hidden="true"
          className="cs-person-b pointer-events-none absolute right-[12%] top-[64%] hidden select-none md:block"
        >
          <Cursor name="Alex" color="#1e1e1e" />
        </div>
        <div className="cs-box relative flex w-[min(520px,100%)] flex-col gap-[18px] border border-dashed border-neutral-900 bg-white p-9">
          <Handle className="-left-[4px] -top-[4px]" delay="0.9s" />
          <Handle className="-right-[4px] -top-[4px]" delay="0.97s" />
          <Handle className="-bottom-[4px] -left-[4px]" delay="1.04s" />
          <Handle className="-bottom-[4px] -right-[4px]" delay="1.11s" />
          <span
            aria-hidden="true"
            className="cs-tag absolute -left-px -top-[22px] bg-neutral-900 px-1.5 font-mono text-[10px] leading-[18px] text-white"
          >
            {tag}
          </span>
          <div
            className="cs-line flex items-center justify-between"
            style={line(0)}
          >
            <Logo kind="landscape" variant="no-text" scale={1.15} />
            <span className="font-mono text-[10px] tracking-[0.04em] text-neutral-500">
              {corner}
            </span>
          </div>
          <h1
            className="cs-line font-inter text-[clamp(1.5rem,3vw,2.25rem)] font-light leading-[1.15] tracking-tight text-neutral-900"
            style={line(1)}
          >
            {title}
          </h1>
          <p
            className="cs-line text-sm leading-relaxed text-pretty text-neutral-700"
            style={line(2)}
          >
            {children}
          </p>
        </div>
      </main>
      <nav
        aria-label="Project links"
        className="cs-bar absolute bottom-7 left-1/2 flex -translate-x-1/2 items-center gap-1 bg-[#1e1e1e] p-2 shadow-surface"
      >
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={LINK}
        >
          <ExternalLink size={14} strokeWidth={1} aria-hidden="true" />
          GITHUB
        </a>
        <span aria-hidden="true" className="h-5 border-l border-[#444]" />
        <a
          href={DOCUMENTATION_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={LINK}
        >
          <ExternalLink size={14} strokeWidth={1} aria-hidden="true" />
          DOCUMENTATION
        </a>
      </nav>
    </div>
  );
}
