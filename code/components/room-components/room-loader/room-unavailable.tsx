// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import type React from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/utils/logo";
import { Button } from "@/components/ui/button";

type Reason = "missing" | "forbidden" | "failed";

const COPY: Record<Reason, { title: string; body: string }> = {
  missing: {
    title: "This room doesn't exist",
    body: "It may have been deleted, or the address may be wrong.",
  },
  forbidden: {
    title: "You can't open this room",
    body: "Ask the owner, or anyone who is in it, for an invite.",
  },
  failed: {
    title: "This room didn't load",
    body: "Something went wrong on our side. Try again in a moment.",
  },
};

export const reasonOf = (cause: unknown): Reason =>
  cause === 404 ? "missing" : cause === 403 ? "forbidden" : "failed";

type Props = {
  reason: Reason;
  roomId?: string;
  /** Where the way out leads and what it says; the rooms, unless it is told. */
  backTo?: string;
  backLabel?: string;
  /** What the screen says instead of the words for a room. */
  title?: string;
  body?: string;
};

const Actions = ({
  reason,
  backTo = "/rooms",
  backLabel = "Back to rooms",
}: {
  reason: Reason;
  backTo?: string;
  backLabel?: string;
}) => {
  const navigate = useNavigate();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        className="h-[40px] cursor-pointer gap-2 rounded-none px-5 font-light uppercase tracking-wider"
        onClick={() => navigate({ to: backTo })}
      >
        <ArrowLeft aria-hidden="true" strokeWidth={1.5} className="size-4" />
        {backLabel}
      </Button>
      {reason === "failed" && (
        <Button
          variant="outline"
          className="h-[40px] cursor-pointer rounded-none px-5 font-light uppercase tracking-wider"
          onClick={() => window.location.reload()}
        >
          Try again
        </Button>
      )}
    </div>
  );
};

const RoomId = ({ roomId }: { roomId?: string }) =>
  roomId ? <Eyebrow label="Room" value={roomId} /> : null;

/** What the screen is about, small and above the news: a label and its code. */
export const Eyebrow = ({ label, value }: { label: string; value: string }) => (
  <p className="font-mono text-[13px] text-neutral-500">
    <span className="font-inter font-light uppercase tracking-wider">
      {label}{" "}
    </span>
    <span className="text-neutral-800">{value}</span>
  </p>
);

/** The screen of what could not be opened, grey, with the dashed box around the news. */
export const UnavailableScreen = ({
  eyebrow,
  title,
  body,
  children,
}: {
  eyebrow?: React.ReactNode;
  title: string;
  body: string;
  children: React.ReactNode;
}) => (
  <div className="room-fade-in relative h-full w-full bg-neutral-100">
    <div className="flex h-full w-full flex-col justify-between p-[clamp(1.5rem,5vw,4rem)]">
      <Logo kind="landscape" variant="no-text" scale={1.2} />
      <div className="flex max-w-[960px] flex-col gap-8">
        {eyebrow}
        <div className="relative w-fit max-w-full border border-dashed border-neutral-900 px-5 py-4">
          {[
            "-left-[4px] -top-[4px]",
            "-right-[4px] -top-[4px]",
            "-bottom-[4px] -left-[4px]",
            "-bottom-[4px] -right-[4px]",
          ].map((pos) => (
            <span
              key={pos}
              aria-hidden="true"
              className={`absolute size-[8px] border border-neutral-900 bg-white ${pos}`}
            />
          ))}
          <h1 className="font-inter text-[clamp(2rem,6vw,4.5rem)] font-light leading-[1.05] tracking-tight text-neutral-900 text-balance">
            {title}
          </h1>
        </div>
        <p className="max-w-[44ch] font-inter text-base font-light text-neutral-600 text-pretty">
          {body}
        </p>
        {children}
      </div>
    </div>
  </div>
);

const Layout = ({ reason, roomId, backTo, backLabel, title, body }: Props) => (
  <UnavailableScreen
    eyebrow={<RoomId roomId={roomId} />}
    title={title ?? COPY[reason].title}
    body={body ?? COPY[reason].body}
  >
    <Actions reason={reason} backTo={backTo} backLabel={backLabel} />
  </UnavailableScreen>
);

export function RoomUnavailable(props: Readonly<Props>) {
  return (
    <div role="alert" className="h-full w-full z-[101]">
      <Layout {...props} />
    </div>
  );
}
