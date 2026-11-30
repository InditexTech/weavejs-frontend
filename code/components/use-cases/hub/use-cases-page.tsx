// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { Link } from "@tanstack/react-router";
import { ArrowRight, Lock } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { SignInLink } from "@/components/session/sign-in-link";
import { ShowcaseShell } from "@/components/showcase/showcase-shell";
import { useGetSession } from "@/components/room-components/hooks/use-get-session";
import { NEW_ISSUE_URL } from "@/lib/constants";
import { PAGE_TITLE, PAGE_TITLE_TOP } from "@/lib/page-title";
import { USE_CASES, type UseCase } from "@/lib/use-cases";
import { cn } from "@/lib/utils";

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-black";

type BoxState = "open" | "locked" | "proposed";

const boxBase =
  "group relative flex min-h-[220px] flex-col gap-4 border p-6 text-left transition-colors duration-150";

const StateLabel = ({ state }: Readonly<{ state: BoxState }>) => (
  <span className="flex items-center gap-2 font-inter text-xs font-light uppercase tracking-wider">
    {state === "open" && (
      <>
        Open
        <ArrowRight
          aria-hidden="true"
          strokeWidth={1}
          className="size-4 transition-transform duration-150 group-hover:translate-x-1"
        />
      </>
    )}
    {state === "locked" && (
      <>
        <Lock aria-hidden="true" strokeWidth={1} className="size-4" />
        Sign in to open
      </>
    )}
    {state === "proposed" && "Proposed"}
  </span>
);

const BoxBody = ({
  useCase,
  state,
}: Readonly<{ useCase: UseCase; state: BoxState }>) => (
  <>
    {state !== "proposed" && (
      <div className="flex items-start justify-between gap-4 text-[#595959]">
        <StateLabel state={state} />
      </div>
    )}
    <div className="flex flex-col gap-2">
      <h3 className="font-inter text-[22px] font-light leading-[30px] tracking-tight text-foreground text-balance">
        {useCase.title}
      </h3>
      <p className="font-inter text-sm font-light leading-[22px] text-[#595959] text-pretty">
        {useCase.summary}
      </p>
    </div>
    <p className="mt-auto font-inter text-xs font-light leading-[18px] text-[#757575]">
      {useCase.features.join(" · ")}
    </p>
  </>
);

const Box = ({
  useCase,
  signedIn,
  checking,
}: Readonly<{ useCase: UseCase; signedIn: boolean; checking: boolean }>) => {
  if (!useCase.path) {
    return (
      <li className="flex">
        <div
          className={cn(
            boxBase,
            "w-full border-dashed border-[#c9c9c9] bg-neutral-50/60",
          )}
        >
          <BoxBody useCase={useCase} state="proposed" />
        </div>
      </li>
    );
  }
  if (signedIn) {
    return (
      <li className="flex">
        <Link
          to={useCase.path}
          className={cn(
            boxBase,
            "w-full border-black bg-white hover:bg-neutral-50",
            FOCUS,
          )}
        >
          <BoxBody useCase={useCase} state="open" />
        </Link>
      </li>
    );
  }
  return (
    <li className={cn("flex", checking && "invisible")}>
      <div className={cn(boxBase, "w-full border-[#c9c9c9] bg-white")}>
        <BoxBody useCase={useCase} state="locked" />
      </div>
    </li>
  );
};

const GRID =
  "grid grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-4";

export function UseCasesPage() {
  const { session, isPending } = useGetSession();
  const signedIn = !!session;
  const available = USE_CASES.filter((u) => u.path);
  const proposed = USE_CASES.filter((u) => !u.path);

  return (
    <>
      <ShowcaseShell contentClassName="overflow-y-auto">
        <div className={`w-full px-8 pb-12 ${PAGE_TITLE_TOP}`}>
          <header className="flex items-start justify-between gap-4 pb-8">
            <div className="flex flex-col gap-1">
              <h1 className={PAGE_TITLE}>Use cases</h1>
              <p className="font-inter text-sm font-light text-[#757575]">
                {USE_CASES.length} ways to put Weave.js to work,{" "}
                {available.length} to open now and {proposed.length} proposed.
                {!signedIn && !isPending && " Sign in to open them."}
              </p>
            </div>
            {!signedIn && !isPending && <SignInLink next="/use-cases" />}
          </header>
          <section aria-labelledby="uc-available" className="mb-10">
            <h2
              id="uc-available"
              className="scroll-mt-8 font-inter text-xl font-light leading-[28px] tracking-tight text-foreground"
            >
              Available
            </h2>
            <p className="pb-3 font-inter text-sm font-light text-[#757575]">
              Ready to open and try.
            </p>
            <ul className={GRID}>
              {available.map((u) => (
                <Box
                  key={u.id}
                  useCase={u}
                  signedIn={signedIn}
                  checking={isPending}
                />
              ))}
            </ul>
          </section>
          <section aria-labelledby="uc-proposed" className="mb-10">
            <h2
              id="uc-proposed"
              className="scroll-mt-8 font-inter text-xl font-light leading-[28px] tracking-tight text-foreground"
            >
              Proposed
            </h2>
            <p className="pb-3 font-inter text-sm font-light text-[#757575]">
              Ideas for what could come next. They are not built yet.
            </p>
            <ul className={GRID}>
              {proposed.map((u) => (
                <Box
                  key={u.id}
                  useCase={u}
                  signedIn={signedIn}
                  checking={false}
                />
              ))}
            </ul>
          </section>
          <p className="font-inter text-sm font-light text-[#595959]">
            Missing one, or have a use case in mind?{" "}
            <a
              href={NEW_ISSUE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-black underline underline-offset-4 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
            >
              Open an issue on the repository
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            .
          </p>
        </div>
      </ShowcaseShell>
      <Toaster
        offset={16}
        mobileOffset={16}
        toastOptions={{
          classNames: {
            toast: "w-full !font-light text-xs drop-shadow",
            content: "w-full",
            title: "w-full !font-light text-sm",
            description: "w-full !font-light text-xs !text-black",
          },
          style: { borderRadius: "0px", boxShadow: "none" },
        }}
      />
    </>
  );
}
