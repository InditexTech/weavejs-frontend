// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { ClientOnly, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Copy, RotateCcw } from "lucide-react";
import { RailNav } from "@/components/room/rail-nav";
import { ROOM_RAIL_WIDTH, ROOM_RIGHT_WIDTH } from "@/lib/room-layout";
import { ShowcaseUserMenu } from "@/components/showcase/showcase.user-menu";
import { useGetSession } from "@/components/room-components/hooks/use-get-session";
import { FeatureMenu } from "./feature-menu";
import { FeaturePalette } from "./feature-palette";
import {
  ROOM_LOADER_LEAVE_MS,
  ROOM_LOADER_MIN_MS,
  RoomLoadingScreen,
} from "@/components/room-components/room-loader/room-loading-screen";
import { cn } from "@/lib/utils";
import { DOCUMENTATION_URL } from "@/lib/constants";
import type { Feature } from "@/lib/features";
import type { FeatureRoomDefinition } from "@/lib/feature-rooms";
import { FeatureCanvas } from "./feature-canvas";

/** The loader of the rooms is seen at least this long, so its name and its animation can be read. */
const LOADER_MS = ROOM_LOADER_MIN_MS;

const Chip = ({
  children,
  href,
}: Readonly<{ children: React.ReactNode; href: string }>) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="border border-[#c9c9c9] px-1.5 py-px font-mono text-[10px] text-[#444] transition-colors hover:border-[#1a1a1a] hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0d99ff] motion-reduce:transition-none"
  >
    {children}
    <span className="sr-only"> (documentation, opens in a new tab)</span>
  </a>
);

const KINDS = [
  { id: "nodes", singular: "Node", plural: "Nodes", docs: "nodes" },
  { id: "tools", singular: "Tool", plural: "Tools", docs: "actions" },
  { id: "plugins", singular: "Plugin", plural: "Plugins", docs: "plugins" },
] as const;

const kebab = (name: string) =>
  name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

/** The page of the documentation of a node, an action or a plugin; they are named after it, in kebab case. */
const docsUrl = (section: string, name: string) =>
  `${DOCUMENTATION_URL}/latest/main/build/${section}/${kebab(name)}/`;

/**
 * What the instance of the room registers, as one tile for each kind with its count.
 * A tile opens to show the names, one kind at a time, so the footer stays short.
 */
const InstanceHas = ({
  instance,
}: Readonly<{ instance: FeatureRoomDefinition["instance"] }>) => {
  const [open, setOpen] = React.useState<(typeof KINDS)[number]["id"] | null>(
    "nodes",
  );
  const kinds = KINDS.filter((kind) => instance[kind.id].length > 0);

  return (
    <section
      aria-label="This instance has"
      className="mt-auto shrink-0 border-t-[0.5px] border-[#e5e5e5] px-4 py-4"
    >
      <p className="mb-2 font-inter text-xs text-[#757575]">
        This instance has
      </p>
      <div className="grid grid-cols-3 gap-[2px]">
        {kinds.map((kind) => {
          const count = instance[kind.id].length;
          const active = open === kind.id;
          return (
            <button
              key={kind.id}
              type="button"
              aria-expanded={active}
              aria-controls="instance-has-names"
              onClick={() => setOpen(active ? null : kind.id)}
              className={cn(
                "flex cursor-pointer flex-col items-start px-3 py-2 text-left font-inter transition-colors duration-100 motion-reduce:transition-none",
                active
                  ? "bg-[#1a1a1a] text-white"
                  : "bg-[#f5f5f5] text-[#1a1a1a] hover:bg-[#e5e5e5]",
              )}
            >
              <span className="text-lg font-light leading-6">{count}</span>
              <span className="text-xs font-light opacity-70">
                {count === 1 ? kind.singular : kind.plural}
              </span>
            </button>
          );
        })}
      </div>
      <div
        id="instance-has-names"
        className="mt-2 flex h-[68px] flex-wrap content-start gap-1 overflow-y-auto"
      >
        {open &&
          instance[open].map((name) => (
            <Chip
              key={name}
              href={docsUrl(
                KINDS.find((kind) => kind.id === open)?.docs ?? "",
                name,
              )}
            >
              {name}
            </Chip>
          ))}
      </div>
    </section>
  );
};

/** A prompt for an AI assistant that adds the feature to the visitor's project, to copy whole. */
const Prompt = ({ children }: Readonly<{ children: string }>) => {
  const [copied, setCopied] = React.useState(false);

  return (
    <div className="flex min-h-0 flex-1 flex-col border border-[#c9c9c9] bg-[#fafafa]">
      <div className="min-h-0 flex-1 overflow-y-auto whitespace-pre-wrap px-3 py-3 font-inter text-xs leading-[1.6] text-[#333]">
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
  prev?: Feature;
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
  prev,
  next,
  definition,
}: Readonly<FeatureRoomProps>) {
  const [done, setDone] = React.useState<ReadonlySet<string>>(new Set());
  const [attempt, setAttempt] = React.useState(0);
  const [ready, setReady] = React.useState(false);
  const [shown, setShown] = React.useState(true);
  const [leaving, setLeaving] = React.useState(false);
  const enteredAt = React.useRef(Date.now());
  const [zoomSlot, setZoomSlot] = React.useState<HTMLElement | null>(null);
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
          menu={<FeatureMenu prev={prev} next={next} onReset={reset} />}
          status={
            session?.user ? (
              <div className="mb-[8px]">
                <ShowcaseUserMenu user={session.user} compact nameOnly />
              </div>
            ) : undefined
          }
          groups={[]}
          current=""
          onChoose={() => {}}
        />
      </aside>
      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex h-[48px] shrink-0 items-center gap-4 border-b-[0.5px] border-[#c9c9c9] px-4">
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
            <h1 className="min-w-0 font-light">
              <FeaturePalette currentId={feature.id} name={feature.name} />
            </h1>
          </nav>
        </header>

        <div className="flex min-h-0 flex-1">
          <aside
            aria-label="The use case"
            className="flex w-[420px] shrink-0 flex-col overflow-y-auto border-r-[0.5px] border-r-[#c9c9c9] bg-white"
          >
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
                        <Check aria-hidden="true" size={12} strokeWidth={2} />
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

            <InstanceHas instance={definition.instance} />
          </aside>

          <main className="relative min-w-0 flex-1 overflow-hidden bg-[#d6d6d6]">
            <ClientOnly fallback={null}>
              <FeatureCanvas
                key={attempt}
                definition={definition}
                onStepDone={markDone}
                onReady={handleReady}
                zoomSlot={zoomSlot}
              />
            </ClientOnly>
          </main>
        </div>
      </div>
      <aside
        data-room-ui=""
        aria-label="Feature"
        style={{ width: ROOM_RIGHT_WIDTH }}
        className="flex shrink-0 flex-col border-l-[0.5px] border-l-[#c9c9c9] bg-white"
      >
        <div className="flex shrink-0 flex-col gap-2 border-b border-[#e5e5e5] px-[12px] py-[8px]">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={reset}
              className="flex h-[28px] cursor-pointer items-center gap-1.5 bg-[#f5f5f5] px-3 font-inter text-xs text-[#1a1a1a] transition-colors hover:bg-[#e5e5e5] motion-reduce:transition-none"
            >
              <RotateCcw aria-hidden="true" size={12} strokeWidth={1.5} />
              Reset
            </button>
            <div ref={setZoomSlot} className="min-h-[28px]" />
          </div>
          {(prev || next) && (
            <div className="flex flex-col gap-[2px]">
              {prev && (
                <Link
                  to="/features/$featureId"
                  params={{ featureId: prev.id }}
                  viewTransition={{ types: ["back-to-rooms"] }}
                  className="flex h-[28px] w-full shrink-0 items-center justify-center gap-1.5 bg-[#f5f5f5] px-3 font-inter text-xs text-[#1a1a1a] transition-colors hover:bg-[#e5e5e5] motion-reduce:transition-none"
                >
                  <ArrowLeft aria-hidden="true" size={12} strokeWidth={1.5} />
                  <span className="truncate">{prev.name}</span>
                </Link>
              )}
              {next && (
                <Link
                  to="/features/$featureId"
                  params={{ featureId: next.id }}
                  viewTransition={{ types: ["open-room"] }}
                  className="flex h-[28px] w-full shrink-0 items-center justify-center gap-1.5 bg-[#1a1a1a] px-3 font-inter text-xs text-white transition-colors hover:bg-black motion-reduce:transition-none"
                >
                  <span className="truncate">{next.name}</span>
                  <ArrowRight aria-hidden="true" size={12} strokeWidth={1.5} />
                </Link>
              )}
            </div>
          )}
        </div>
        <p className="px-[12px] pb-2 pt-2 font-inter text-xs text-[#595959]">
          Paste this prompt into your AI coding assistant.
        </p>
        <div className="flex min-h-0 flex-1 flex-col px-[12px] pb-[12px]">
          <Prompt>{definition.prompt}</Prompt>
        </div>
      </aside>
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
