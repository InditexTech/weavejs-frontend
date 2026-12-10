// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useEffect } from "react";
import { ExternalLink } from "lucide-react";
import { DOCUMENTATION_URL, GITHUB_URL } from "@/lib/constants";
import logoLandscapeSrc from "@/assets/images/logo-landscape.png";
import { CANVAS_DOTS, Cursor } from "@/components/home/canvas-bits";

const BLUE = "#0d99ff";

const LINK =
  "inline-flex items-center gap-1.5 px-3.5 py-2 text-xs tracking-[0.08em] text-white transition-colors duration-150 hover:bg-[#0d99ff] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-white";

/** A handle of the picked element, in the blue of the selection. */
const Handle = ({ className }: Readonly<{ className: string }>) => (
  <span
    aria-hidden="true"
    className={`absolute size-2 border bg-white ${className}`}
    style={{ borderColor: BLUE }}
  />
);

/**
 * The page while the showcase is closed: a Weave.js board, with the notice as the element that
 * is picked, two people on it, and the links in the toolbar of the board.
 */
export function ComingSoonPage() {
  // Child routes rendered underneath set their own <title>; override it.
  useEffect(() => {
    document.title = "Coming soon | Weave.js";
  }, []);

  return (
    <div
      className="relative isolate flex min-h-screen flex-col overflow-hidden bg-[#fafafa] text-foreground font-sans"
      style={CANVAS_DOTS}
    >
      <main className="relative flex flex-1 items-center justify-center px-6 pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[18%] top-[30%] hidden select-none md:block"
        >
          <Cursor name="Ana" color={BLUE} />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[16%] top-[62%] hidden select-none md:block"
        >
          <Cursor name="Alex" color="#1e1e1e" />
        </div>
        <div
          className="relative flex w-[min(560px,100%)] flex-col items-center gap-5 border bg-white px-10 py-12 text-center"
          style={{ borderColor: BLUE }}
        >
          <Handle className="-left-[5px] -top-[5px]" />
          <Handle className="-right-[5px] -top-[5px]" />
          <Handle className="-bottom-[5px] -left-[5px]" />
          <Handle className="-bottom-[5px] -right-[5px]" />
          <span
            aria-hidden="true"
            className="absolute -left-px -top-[24px] px-2 py-[3px] font-mono text-xs leading-4 text-white"
            style={{ background: BLUE }}
          >
            Showcase
          </span>
          <img
            src={logoLandscapeSrc}
            alt="Weave.js"
            width={207}
            height={24}
            className="dark:invert"
          />
          <h1 className="text-3xl font-light tracking-[0.02em] md:text-4xl">
            SHOWCASE
          </h1>
          <p className="max-w-[380px] text-sm leading-[1.7] text-neutral-600">
            We are getting things ready. This site is temporarily unavailable
            and will be back shortly.
          </p>
        </div>
      </main>
      <nav
        aria-label="Project links"
        className="absolute bottom-7 left-1/2 flex -translate-x-1/2 items-center gap-1 bg-[#1e1e1e] p-2 shadow-surface"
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
