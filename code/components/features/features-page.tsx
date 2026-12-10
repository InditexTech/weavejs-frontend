// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { ShowcaseShell } from "@/components/showcase/showcase-shell";
import { NEW_ISSUE_URL } from "@/lib/constants";
import { FEATURES, FEATURE_CATEGORIES, type Feature } from "@/lib/features";
import { FeatureArt } from "./feature-art";
import { HeroBand } from "@/components/hero-canvas/hero-band";

import { PAGE_TITLE, PAGE_TITLE_TOP } from "@/lib/page-title";
import { cn } from "@/lib/utils";
import { prose } from "@/components/legal/prose";

const ArrangeScene = React.lazy(() =>
  import("@/components/hero-canvas/arrange-scene").then((m) => ({
    default: m.ArrangeScene,
  })),
);

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-black";

const Panel = ({ feature }: Readonly<{ feature: Feature }>) => (
  <div className="grid gap-x-3 gap-y-4 px-4 pb-8 pt-1 md:grid-cols-[3rem_minmax(0,1fr)_20rem]">
    <div className="flex flex-col gap-[18px] md:col-start-2">
      <p className="max-w-[46ch] font-light leading-6 text-[#595959] text-pretty">
        {feature.summary}
      </p>
      <Button
        asChild
        className="h-[40px] w-fit shrink-0 cursor-pointer rounded-none font-light tracking-wide"
      >
        <Link
          to="/features/$featureId"
          params={{ featureId: feature.id }}
          viewTransition={{ types: ["open-room"] }}
        >
          OPEN
          <ArrowRight aria-hidden="true" strokeWidth={1} className="size-4" />
        </Link>
      </Button>
    </div>
    <div className="relative aspect-[16/10] border border-[#c9c9c9] bg-white bg-[radial-gradient(#d4d4d4_1px,transparent_1px)] bg-[length:16px_16px] p-[7%] text-[#171717] md:col-start-3">
      <FeatureArt id={feature.id} />
    </div>
  </div>
);

/** The features in the order of the page: by category, then as listed. */
const ORDERED = FEATURE_CATEGORIES.flatMap((c) =>
  FEATURES.filter((f) => f.category === c.id),
);

export function FeaturesPage() {
  const [openId, setOpenId] = React.useState(ORDERED[0].id);
  const headers = React.useRef<(HTMLButtonElement | null)[]>([]);

  const move = (to: number) => {
    const next = (to + ORDERED.length) % ORDERED.length;
    setOpenId(ORDERED[next].id);
    headers.current[next]?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    switch (event.key) {
      case "ArrowDown":
        return move(index + 1);
      case "ArrowUp":
        return move(index - 1);
      case "Home":
        return move(0);
      case "End":
        return move(ORDERED.length - 1);
      default:
        return undefined;
    }
  };

  return (
    <>
      <ShowcaseShell contentClassName="overflow-y-auto">
        <div className={`w-full px-8 pb-12 ${PAGE_TITLE_TOP}`}>
          <header className="grid items-center gap-8 pb-10 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
            <div className="flex flex-col gap-1">
              <h1 className={PAGE_TITLE}>Features</h1>
              <p className="font-light text-[#757575]">
                {FEATURES.length} things Weave.js brings, each one a demo we
                propose to build.
              </p>
            </div>
            <HeroBand>
              <ArrangeScene />
            </HeroBand>
          </header>
          {FEATURE_CATEGORIES.map((category) => (
            <section
              key={category.id}
              aria-labelledby={`features-${category.id}`}
              className="mb-10"
            >
              <h2
                id={`features-${category.id}`}
                className="scroll-mt-8 font-inter text-xl font-light leading-[28px] tracking-tight text-foreground"
              >
                {category.title}
              </h2>
              <p className="pb-3 font-light text-[#757575]">
                {category.summary}
              </p>
              <ul
                aria-labelledby={`features-${category.id}`}
                className="border-b border-[#c9c9c9]"
              >
                {ORDERED.map((f, i) => {
                  if (f.category !== category.id) return null;
                  const open = f.id === openId;
                  return (
                    <li
                      key={f.id}
                      className="relative border-t border-[#c9c9c9] before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:origin-top before:scale-y-0 before:bg-black before:transition-transform before:duration-300 before:ease-out data-[open=true]:before:scale-y-100 motion-reduce:before:transition-none"
                      data-open={open}
                    >
                      <h3>
                        <button
                          ref={(el) => {
                            headers.current[i] = el;
                          }}
                          type="button"
                          id={`feature-${f.id}`}
                          aria-expanded={open}
                          aria-controls={`feature-panel-${f.id}`}
                          onClick={() => setOpenId(f.id)}
                          onKeyDown={(e) => onKeyDown(e, i)}
                          className={cn(
                            "grid w-full cursor-pointer grid-cols-[3rem_1fr_1rem] items-baseline gap-3 py-4 pl-4 pr-2 text-left transition-colors duration-150 hover:bg-neutral-50",
                            FOCUS,
                          )}
                        >
                          <span className="font-inter text-[#757575] tabular-nums">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <span
                            className={cn(
                              "font-inter text-xl tracking-tight text-foreground",
                              open ? "font-normal" : "font-light",
                            )}
                          >
                            {f.name}
                          </span>
                          <ChevronRight
                            aria-hidden="true"
                            strokeWidth={1}
                            className={cn(
                              "size-3 self-center transition-transform duration-300 motion-reduce:transition-none",
                              open && "rotate-90",
                            )}
                          />
                        </button>
                      </h3>
                      <div
                        id={`feature-panel-${f.id}`}
                        role="region"
                        aria-labelledby={`feature-${f.id}`}
                        {...(open ? {} : { inert: "" })}
                        className={cn(
                          "grid transition-[grid-template-rows] duration-[400ms] ease-out motion-reduce:transition-none",
                          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                        )}
                      >
                        <div className="overflow-hidden">
                          <Panel feature={f} />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          <p className="mt-3 text-xs text-[#757575]">
            Arrow keys move between features. Home and End jump to the first and
            last.
          </p>
          <p className={cn(prose.note, "mt-6")}>
            Missing one, or have an idea for a demo?{" "}
            <a
              href={NEW_ISSUE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={prose.link}
            >
              Open an issue on the repository
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            .
          </p>
        </div>
      </ShowcaseShell>
      <Toaster />
    </>
  );
}
