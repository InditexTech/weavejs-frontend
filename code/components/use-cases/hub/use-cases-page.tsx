// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { SignInLink } from "@/components/session/sign-in-link";
import { ShowcaseShell } from "@/components/showcase/showcase-shell";
import { useGetSession } from "@/components/room-components/hooks/use-get-session";
import { DOCUMENTATION_URL, NEW_ISSUE_URL } from "@/lib/constants";
import { DocsChip } from "@/components/docs-chip";
import { PAGE_TITLE, PAGE_TITLE_TOP } from "@/lib/page-title";
import { USE_CASES, type UseCase } from "@/lib/use-cases";
import { cn } from "@/lib/utils";
import { prose } from "@/components/legal/prose";
import { UseCaseSketch } from "./use-case-sketch";
import { HeroBand } from "@/components/hero-canvas/hero-band";

const FlowScene = React.lazy(() =>
  import("@/components/hero-canvas/flow-scene").then((m) => ({
    default: m.FlowScene,
  })),
);

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-black";

const Tag = ({ live }: Readonly<{ live: boolean }>) => (
  <span
    className={cn(
      "border px-1.5 font-inter text-xs font-light uppercase tracking-wider",
      live
        ? "border-black bg-black text-white"
        : "border-dashed border-[#757575] text-[#757575]",
    )}
  >
    {live ? "Available" : "Proposed"}
  </span>
);

const Action = ({
  useCase,
  signedIn,
  checking,
}: Readonly<{ useCase: UseCase; signedIn: boolean; checking: boolean }>) => {
  if (!useCase.path) {
    return (
      <p className="font-inter text-xs font-light uppercase tracking-wider text-[#757575]">
        Proposed, not built yet
      </p>
    );
  }
  if (signedIn) {
    return (
      <Button
        asChild
        className="h-[40px] w-fit shrink-0 cursor-pointer rounded-none font-light tracking-wide"
      >
        <Link to={useCase.path}>
          OPEN
          <ArrowRight aria-hidden="true" strokeWidth={1} className="size-4" />
        </Link>
      </Button>
    );
  }
  return checking ? null : <SignInLink next={useCase.path} />;
};

const Panel = ({
  useCase,
  signedIn,
  checking,
}: Readonly<{ useCase: UseCase; signedIn: boolean; checking: boolean }>) => (
  <div className="grid gap-x-3 gap-y-4 px-4 pb-8 pt-1 md:grid-cols-[3rem_minmax(0,1fr)_20rem]">
    <div className="flex flex-col gap-[18px] md:col-start-2">
      <p className="max-w-[46ch] font-light leading-6 text-[#595959] text-pretty">
        {useCase.summary}
      </p>
      <div className="flex flex-col gap-1.5">
        <p className="font-inter text-xs text-[#757575]">Uses</p>
        <ul aria-label="Uses" className="flex flex-wrap gap-1">
          {useCase.features.map((name) => (
            <li key={name}>
              <DocsChip href={`${DOCUMENTATION_URL}/latest/main/build/`}>
                {name}
              </DocsChip>
            </li>
          ))}
        </ul>
      </div>
      <Action useCase={useCase} signedIn={signedIn} checking={checking} />
    </div>
    <div className="relative aspect-[16/10] border border-[#c9c9c9] bg-white bg-[radial-gradient(#d4d4d4_1px,transparent_1px)] bg-[length:16px_16px] p-[7%] text-[#171717] md:col-start-3">
      <UseCaseSketch id={useCase.id} />
    </div>
  </div>
);

export function UseCasesPage() {
  const { session, isPending } = useGetSession();
  const signedIn = !!session;
  const [openId, setOpenId] = React.useState(USE_CASES[0].id);
  const headers = React.useRef<(HTMLButtonElement | null)[]>([]);
  const available = USE_CASES.filter((u) => u.path).length;

  const move = (to: number) => {
    const next = (to + USE_CASES.length) % USE_CASES.length;
    setOpenId(USE_CASES[next].id);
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
        return move(USE_CASES.length - 1);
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
              <h1 className={PAGE_TITLE}>Use cases</h1>
              <p className="font-light text-[#757575]">
                {USE_CASES.length} ways to put Weave.js to work, {available}{" "}
                {available === 1 ? "is" : "are"} available now.
              </p>
            </div>
            <HeroBand>
              <FlowScene />
            </HeroBand>
          </header>
          <ul aria-label="Use cases" className="border-b border-[#c9c9c9]">
            {USE_CASES.map((u, i) => {
              const open = u.id === openId;
              return (
                <li
                  key={u.id}
                  className="relative border-t border-[#c9c9c9] before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:origin-top before:scale-y-0 before:bg-black before:transition-transform before:duration-300 before:ease-out data-[open=true]:before:scale-y-100 motion-reduce:before:transition-none"
                  data-open={open}
                >
                  <h2>
                    <button
                      ref={(el) => {
                        headers.current[i] = el;
                      }}
                      type="button"
                      id={`use-case-${u.id}`}
                      aria-expanded={open}
                      aria-controls={`use-case-panel-${u.id}`}
                      onClick={() => setOpenId(u.id)}
                      onKeyDown={(e) => onKeyDown(e, i)}
                      className={cn(
                        "grid w-full cursor-pointer grid-cols-[3rem_1fr_auto_1rem] items-baseline gap-3 py-4 pl-4 pr-2 text-left transition-colors duration-150 hover:bg-neutral-50",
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
                        {u.title}
                      </span>
                      <Tag live={!!u.path} />
                      <ChevronRight
                        aria-hidden="true"
                        strokeWidth={1}
                        className={cn(
                          "size-3 self-center transition-transform duration-300 motion-reduce:transition-none",
                          open && "rotate-90",
                        )}
                      />
                    </button>
                  </h2>
                  <div
                    id={`use-case-panel-${u.id}`}
                    role="region"
                    aria-labelledby={`use-case-${u.id}`}
                    {...(open ? {} : { inert: "" })}
                    className={cn(
                      "grid transition-[grid-template-rows] duration-[400ms] ease-out motion-reduce:transition-none",
                      open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                    )}
                  >
                    <div className="overflow-hidden">
                      <Panel
                        useCase={u}
                        signedIn={signedIn}
                        checking={isPending}
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs text-[#757575]">
            Arrow keys move between use cases. Home and End jump to the first
            and last.
          </p>
          <p className={cn(prose.note, "mt-6")}>
            Have a use case in mind?{" "}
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
