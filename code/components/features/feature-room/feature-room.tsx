// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { ClientOnly, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  Copy,
  ListChecks,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { RailNav, type RailTab } from "@/components/room/rail-nav";
import { ROOM_RAIL_WIDTH } from "@/lib/room-layout";
import { ShowcaseUserMenu } from "@/components/showcase/showcase.user-menu";
import { useGetSession } from "@/components/room-components/hooks/use-get-session";
import { FeatureMenu } from "./feature-menu";
import {
  ROOM_LOADER_LEAVE_MS,
  ROOM_LOADER_MIN_MS,
  RoomLoadingScreen,
} from "@/components/room-components/room-loader/room-loading-screen";
import { cn } from "@/lib/utils";
import type { Feature } from "@/lib/features";
import type { FeatureRoomDefinition } from "@/lib/feature-rooms";
import { FeatureCanvas } from "./feature-canvas";

/** The loader of the rooms is seen at least this long, so its name and its animation can be read. */
const LOADER_MS = ROOM_LOADER_MIN_MS;

type Tab = "steps" | "prompt";

const TABS: Record<Tab, RailTab> = {
  steps: { id: "steps", label: "Use case and steps", icon: <ListChecks /> },
  prompt: { id: "prompt", label: "Add it to your project", icon: <Sparkles /> },
};
const GROUPS: RailTab[][] = [[TABS.steps, TABS.prompt]];

const Chip = ({ children }: Readonly<{ children: React.ReactNode }>) => (
  <span className="border border-[#c9c9c9] px-1.5 py-px font-mono text-[10px] text-[#444]">
    {children}
  </span>
);

/** A prompt for an AI assistant that adds the feature to the visitor's project, to copy whole. */
const Prompt = ({ children }: Readonly<{ children: string }>) => {
  const [copied, setCopied] = React.useState(false);

  return (
    <div className="mx-4 border border-[#c9c9c9] bg-[#fafafa]">
      <div className="max-h-[220px] overflow-y-auto whitespace-pre-wrap px-3 py-3 font-inter text-xs leading-[1.6] text-[#333]">
        {children}
      </div>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(children);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1600);
        }}
        className="flex h-[36px] w-full cursor-pointer items-center justify-center gap-2 border-t border-[#c9c9c9] bg-[#1a1a1a] font-inter text-xs text-white transition-colors hover:bg-black motion-reduce:transition-none"
      >
        {copied ? (
          <Check aria-hidden="true" size={14} strokeWidth={1.5} />
        ) : (
          <Copy aria-hidden="true" size={14} strokeWidth={1.5} />
        )}
        {copied ? "Copied" : "Copy the prompt"}
      </button>
    </div>
  );
};

type FeatureRoomProps = {
  feature: Feature;
  category: string;
  next?: Feature;
  definition: FeatureRoomDefinition;
};

/**
 * The room of a feature, as a story and its playground: the use case, the steps
 * and the code at the left, and a Weave.js instance of its own at the right. The
 * steps tick by themselves when the instance says they were done.
 */
export function FeatureRoom({
  feature,
  category,
  next,
  definition,
}: Readonly<FeatureRoomProps>) {
  const [done, setDone] = React.useState<ReadonlySet<string>>(new Set());
  const [attempt, setAttempt] = React.useState(0);
  const [ready, setReady] = React.useState(false);
  const [shown, setShown] = React.useState(true);
  const [leaving, setLeaving] = React.useState(false);
  const enteredAt = React.useRef(Date.now());
  const [tab, setTab] = React.useState<Tab>("steps");
  const { session } = useGetSession();

  const markDone = React.useCallback((stepId: string) => {
    setDone((current) =>
      current.has(stepId) ? current : new Set(current).add(stepId),
    );
  }, []);

  const handleReady = React.useCallback(() => setReady(true), []);

  React.useEffect(() => {
    if (!ready) return;
    const remaining = Math.max(0, LOADER_MS - (Date.now() - enteredAt.current));
    const leave = window.setTimeout(() => setLeaving(true), remaining);
    const hide = window.setTimeout(
      () => setShown(false),
      remaining + ROOM_LOADER_LEAVE_MS,
    );
    return () => {
      window.clearTimeout(leave);
      window.clearTimeout(hide);
    };
  }, [ready, attempt]);

  const reset = () => {
    setDone(new Set());
    setReady(false);
    enteredAt.current = Date.now();
    setShown(true);
    setLeaving(false);
    setAttempt((value) => value + 1);
  };

  const current = definition.steps.findIndex((step) => !done.has(step.id));
  const finished = current === -1;

  return (
    <div className="relative flex h-dvh w-full overflow-hidden bg-white">
      <aside
        data-room-ui=""
        style={{ width: ROOM_RAIL_WIDTH }}
        className="shrink-0 border-r-[0.5px] border-r-[#c9c9c9] bg-white"
      >
        <RailNav
          menu={<FeatureMenu next={next} onReset={reset} />}
          status={
            session?.user ? (
              <div className="mb-[8px]">
                <ShowcaseUserMenu user={session.user} compact nameOnly />
              </div>
            ) : undefined
          }
          groups={GROUPS}
          current={tab}
          enabled={ready}
          onChoose={(id) => setTab(id as Tab)}
        />
      </aside>
      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex h-[48px] shrink-0 items-center justify-between gap-4 border-b-[0.5px] border-[#c9c9c9] px-4">
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 items-baseline gap-2 font-inter text-[15px] font-light"
          >
            <Link
              to="/features"
              viewTransition={{ types: ["back-to-rooms"] }}
              className="text-[#757575] transition-colors hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
            >
              Features
            </Link>
            <span aria-hidden="true" className="text-[#c9c9c9]">
              /
            </span>
            <span className="text-[#757575]">{category}</span>
            <span aria-hidden="true" className="text-[#c9c9c9]">
              /
            </span>
            <h1 className="truncate font-light">{feature.name}</h1>
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={reset}
              className="flex h-[28px] cursor-pointer items-center gap-1.5 bg-white px-3 font-inter text-xs shadow-[inset_0_0_0_1px_#c9c9c9] transition-colors hover:bg-[#f5f5f5] motion-reduce:transition-none"
            >
              <RotateCcw aria-hidden="true" size={12} strokeWidth={1.5} />
              Reset
            </button>
            {next && (
              <Link
                to="/features/$featureId"
                params={{ featureId: next.id }}
                className="flex h-[28px] items-center gap-1.5 bg-[#1a1a1a] px-3 font-inter text-xs text-white transition-colors hover:bg-black motion-reduce:transition-none"
              >
                Next: {next.name}
                <ArrowRight aria-hidden="true" size={12} strokeWidth={1.5} />
              </Link>
            )}
          </div>
        </header>

        <div className="flex min-h-0 flex-1">
          <aside
            aria-label="The use case"
            className="flex w-[420px] shrink-0 flex-col overflow-y-auto border-r-[0.5px] border-r-[#c9c9c9] bg-white"
          >
            {tab === "steps" && (
              <>
                <section className="px-4 pb-4 pt-4">
                  <p className="mb-1.5 font-inter text-[11px] uppercase tracking-[0.05em] text-[#757575]">
                    Use case
                  </p>
                  <h2 className="font-inter text-lg font-normal leading-6">
                    {definition.useCase}
                  </h2>
                  <p className="mt-1 font-inter text-xs leading-[1.55] text-[#595959]">
                    {definition.brief}
                  </p>
                </section>

                <div
                  role="progressbar"
                  aria-label="Steps done"
                  aria-valuemin={0}
                  aria-valuemax={definition.steps.length}
                  aria-valuenow={done.size}
                  className="h-[3px] shrink-0 bg-[#e5e5e5]"
                >
                  <i
                    className="block h-full bg-[#1a1a1a] transition-[width] duration-300 motion-reduce:transition-none"
                    style={{
                      width: `${(done.size / definition.steps.length) * 100}%`,
                    }}
                  />
                </div>

                <ol className="m-0 list-none p-0">
                  {definition.steps.map((step, index) => {
                    const isDone = done.has(step.id);
                    const isCurrent = index === current;
                    return (
                      <li
                        key={step.id}
                        aria-current={isCurrent ? "step" : undefined}
                        className={cn(
                          "grid grid-cols-[20px_1fr] items-start gap-3 border-b-[0.5px] border-[#e5e5e5] px-4 py-3 font-inter text-xs transition-colors duration-200 motion-reduce:transition-none",
                          isCurrent && "bg-[#f5f5f5]",
                          !isDone && !isCurrent && "text-[#9a9a9a]",
                        )}
                      >
                        <span
                          className={cn(
                            "grid size-[20px] place-items-center border text-[11px] transition-colors duration-200 motion-reduce:transition-none",
                            isDone
                              ? "border-[#1a1a1a] bg-[#1a1a1a] text-white"
                              : isCurrent
                                ? "border-[#1a1a1a]"
                                : "border-[#c9c9c9]",
                          )}
                        >
                          {isDone ? (
                            <Check
                              aria-hidden="true"
                              size={12}
                              strokeWidth={2}
                            />
                          ) : (
                            index + 1
                          )}
                        </span>
                        <span>
                          <b
                            className={cn(
                              "block font-medium",
                              isDone &&
                                "text-[#757575] line-through decoration-[#bbb]",
                            )}
                          >
                            {step.title}
                          </b>
                          {(isDone || isCurrent) && (
                            <span className="text-[#595959]">{step.hint}</span>
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ol>

                {finished && (
                  <p
                    role="status"
                    className="m-0 border-b-[0.5px] border-[#e5e5e5] px-4 py-3 font-inter text-xs text-[#1a1a1a]"
                  >
                    That is all the steps. Keep playing with the shapes
                    {next ? `, or go on to ${next.name}` : ""}.
                  </p>
                )}

                <section className="px-4 py-4">
                  <p className="mb-1.5 font-inter text-[11px] uppercase tracking-[0.05em] text-[#757575]">
                    This instance has
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {definition.instance.nodes.map((name) => (
                      <Chip key={`node-${name}`}>node · {name}</Chip>
                    ))}
                    {definition.instance.tools.map((name) => (
                      <Chip key={`tool-${name}`}>tool · {name}</Chip>
                    ))}
                    {definition.instance.plugins.map((name) => (
                      <Chip key={`plugin-${name}`}>plugin · {name}</Chip>
                    ))}
                  </div>
                </section>
              </>
            )}

            {tab === "prompt" && (
              <section className="pb-4 pt-4">
                <p className="px-4 font-inter text-[11px] uppercase tracking-[0.05em] text-[#757575]">
                  Add it to your project
                </p>
                <p className="px-4 pb-2 pt-0.5 font-inter text-xs text-[#595959]">
                  Paste this prompt into your AI coding assistant.
                </p>
                <Prompt>{definition.prompt}</Prompt>
              </section>
            )}
          </aside>

          <main className="relative min-w-0 flex-1 overflow-hidden bg-[#d6d6d6]">
            <ClientOnly fallback={null}>
              <FeatureCanvas
                key={attempt}
                definition={definition}
                onStepDone={markDone}
                onReady={handleReady}
              />
            </ClientOnly>
          </main>
        </div>
      </div>
      {shown && (
        // the loader of the rooms covers the whole room, and goes out the way it does there
        <div className="absolute inset-0 z-30">
          <RoomLoadingScreen
            name={feature.name}
            step="loading the feature"
            leaving={leaving}
          />
        </div>
      )}
    </div>
  );
}
