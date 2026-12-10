// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Button } from "../ui/button";
import { Lineicons } from "@lineiconshq/react-lineicons";
import { GoogleOutlined, GithubOutlined } from "@lineiconshq/free-icons";
import { signInWith } from "@/lib/sign-in";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/utils/logo";
import auroraSrc from "@/assets/images/aurora.webp";
import auroraLargeSrc from "@/assets/images/aurora-large.webp";
import bauhausSrc from "@/assets/images/bauhaus.webp";
import rectsSrc from "@/assets/images/rects.webp";
import { Link } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { destinationTitle } from "@/lib/use-cases";
import { LEGAL_PAGES } from "@/lib/legal-pages";
import { openCookieSettings } from "@/lib/onetrust";
import { useCollaborationRoom } from "@/store/store";
import { LegalConsentCheckbox } from "../legal/legal-consent-checkbox";
import { useLegalConsent } from "../legal/use-legal-consent";
import { CANVAS_DOTS, Cursor, Handles } from "@/components/home/canvas-bits";

type SessionLoginProps = {
  hideTitle?: boolean;
  showIntro?: boolean;
  /** A page of a use case to go to once signed in. */
  redirectTo?: string;
};

export const SessionLogin = ({
  hideTitle = false,
  showIntro = false,
  redirectTo,
}: Readonly<SessionLoginProps>) => {
  const setLoggingIn = useCollaborationRoom((state) => state.setSigningIn);
  const { accepted, setAccepted, error, guard, checkboxRef, documents } =
    useLegalConsent();
  const callbackURL = redirectTo
    ? window.location.origin + redirectTo
    : window.location.href;
  const destination = redirectTo ? destinationTitle(redirectTo) : undefined;

  const bold = !hideTitle;
  const buttonClass = cn(
    "cursor-pointer font-inter font-light rounded-none aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
    {
      ["h-10 min-w-0 flex-1 justify-center gap-3 px-4 text-sm uppercase tracking-wider border-black/10 bg-white text-neutral-800 shadow-none transition-colors duration-150 ease-out hover:bg-neutral-50 hover:border-black/30 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-black"]:
        bold,
    },
  );
  const iconClass = "!w-[20px] !h-[20px]";

  const consent = (
    <LegalConsentCheckbox
      checked={accepted}
      onCheckedChange={setAccepted}
      error={error}
      checkboxRef={checkboxRef}
      className={cn({ ["w-full max-w-none text-xs"]: bold })}
    />
  );

  const providers = (
    <div
      className={cn("flex items-center justify-center", {
        "w-full flex-row gap-3": bold,
        "flex-col gap-2": !bold,
      })}
    >
      <Button
        variant="outline"
        aria-disabled={!accepted}
        className={buttonClass}
        aria-label="Sign in with Google"
        onClick={async () => {
          await guard(() =>
            signInWith("google", callbackURL, setLoggingIn, documents),
          );
        }}
      >
        <Lineicons
          icon={GoogleOutlined}
          strokeWidth={1}
          className={iconClass}
        />
        {bold ? "Google" : "Sign in with Google"}
      </Button>
      <Button
        variant="outline"
        aria-disabled={!accepted}
        className={buttonClass}
        aria-label="Sign in with GitHub"
        onClick={async () => {
          await guard(() =>
            signInWith("github", callbackURL, setLoggingIn, documents),
          );
        }}
      >
        <Lineicons
          icon={GithubOutlined}
          strokeWidth={1}
          className={iconClass}
        />
        {bold ? "GitHub" : "Sign in with GitHub"}
      </Button>
    </div>
  );

  if (!bold) {
    return (
      <div className="flex h-full w-[calc(100dvw-24px)] max-w-full flex-col items-center justify-center gap-8 bg-background p-0 lg:h-auto lg:max-w-[500px]">
        {consent}
        {providers}
      </div>
    );
  }

  return (
    <div
      className="relative flex h-full min-h-0 w-full items-center justify-center overflow-hidden bg-background"
      style={showIntro ? CANVAS_DOTS : undefined}
    >
      {showIntro && <EdgeImages />}
      {showIntro && <CanvasDecor />}
      <div className="relative z-[1] flex w-[min(520px,calc(100%-3rem))] flex-col gap-[18px] border border-dashed border-neutral-900 bg-white p-9 [@media(max-height:46rem)]:gap-3 [@media(max-height:46rem)]:p-6">
        <Handles />
        <span
          aria-hidden="true"
          className="absolute -left-px -top-[22px] bg-neutral-900 px-1.5 font-mono text-[10px] leading-[18px] text-white"
        >
          sign-in
        </span>
        <div className="flex items-center justify-between">
          <Logo kind="landscape" variant="no-text" scale={1.15} />
          <span className="font-mono text-[10px] tracking-[0.04em] text-neutral-500">
            Apache-2.0
          </span>
        </div>
        <h1 className="font-inter text-[clamp(1.5rem,3vw,2.25rem)] font-light leading-[1.15] tracking-tight text-neutral-900">
          {showIntro ? (
            <>
              Draw, design and
              <br />
              <span className="font-normal">build together.</span>
            </>
          ) : (
            <>
              Welcome to
              <br />
              <span className="font-normal">Weave.js</span>
            </>
          )}
        </h1>
        {showIntro && (
          <p className="text-sm leading-relaxed text-pretty text-neutral-700 [@media(max-height:46rem)]:hidden">
            Weave.js is an open-source framework for building collaborative,
            real-time visual canvases on the web.
          </p>
        )}
        {destination ? (
          <div
            role="status"
            className="flex items-center gap-3 border border-[#3d3fa5]/30 border-l-[3px] border-l-[#3d3fa5] bg-[#3d3fa5]/[0.06] py-3 pr-4 pl-3"
          >
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center bg-[#3d3fa5] text-white"
            >
              <Lock strokeWidth={1.5} className="size-4" />
            </span>
            <div className="flex flex-col gap-0.5">
              <p className="text-sm font-medium text-[#2c2e7a]">
                Sign in to open {destination}
              </p>
              <p className="text-[13px] font-light text-neutral-700">
                You'll go straight there once you are in.
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm leading-relaxed text-pretty text-neutral-700">
            Sign in and your first room is a few seconds away.
          </p>
        )}
        {consent}
        {providers}
        {showIntro && (
          <nav
            aria-label="Legal"
            className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 whitespace-nowrap font-inter text-xs font-light text-neutral-500"
          >
            {LEGAL_PAGES.map((page, i) => (
              <React.Fragment key={page.to}>
                {i > 0 && (
                  <span aria-hidden="true" className="text-neutral-300">
                    ·
                  </span>
                )}
                <Link
                  to={page.to}
                  className="underline-offset-4 transition-colors duration-150 hover:text-black hover:underline focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-black"
                >
                  {page.title}
                </Link>
                {page.to === "/cookies-policy" && (
                  <>
                    <span aria-hidden="true" className="text-neutral-300">
                      ·
                    </span>
                    <button
                      type="button"
                      onClick={openCookieSettings}
                      className="cursor-pointer underline-offset-4 transition-colors duration-150 hover:text-black hover:underline focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-black"
                    >
                      Cookie settings
                    </button>
                  </>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
};

/** A picture of the board that goes on past the edge of the screen, so a big screen is not left empty. */
const EdgeNode = ({
  src,
  tag,
  className,
}: Readonly<{ src: string; tag: string; className: string }>) => (
  <div
    className={cn(
      "absolute border border-dashed border-neutral-900 bg-white",
      className,
    )}
  >
    <Handles />
    <span className="absolute -left-px -top-[22px] bg-neutral-900 px-1.5 font-mono text-[10px] leading-[18px] text-white">
      {tag}
    </span>
    <img
      src={src}
      alt=""
      loading="lazy"
      className="block size-full object-cover"
    />
  </div>
);

const EdgeImages = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 hidden select-none overflow-hidden min-[1900px]:block [@media(max-height:44rem)]:hidden"
  >
    <EdgeNode
      src={auroraLargeSrc}
      tag="aurora.webp · 1100 × 700"
      className="-right-[1.5%] top-[12.5%] aspect-[1100/700] w-[43%]"
    />
    <EdgeNode
      src={bauhausSrc}
      tag="bauhaus.webp · 1600 × 1000"
      className="-left-[4.7%] top-[62.5%] aspect-[1000/640] w-[39%]"
    />
    <EdgeNode
      src={rectsSrc}
      tag="rects.webp · 1600 × 1000"
      className="left-[66.4%] top-[69.4%] aspect-[760/480] w-[29.7%]"
    />
  </div>
);

/** What is on the board around the sign-in: a note, a picture, two shapes and a person moving about. It says nothing, and nothing can be touched. */
const CanvasDecor = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 hidden select-none lg:block [@media(max-height:44rem)]:hidden"
  >
    {/* on a very large screen the things stay around the card and grow a little, the card does not */}
    <div className="absolute left-1/2 top-1/2 h-[min(100%,820px)] w-[min(100%,1500px)] -translate-x-1/2 -translate-y-1/2 min-[2200px]:[zoom:1.35]">
      <div className="absolute left-[5%] top-[11%] w-[150px] -rotate-3 bg-[#fff3b0] p-3 font-inter text-xs font-light shadow-[0_1px_0_rgba(0,0,0,0.08),0_6px_14px_-8px_rgba(0,0,0,0.25)]">
        Ideas
        <br />— sketch it
        <br />— share it
        <br />— build it together
      </div>
      <div className="absolute bottom-[12%] left-[10%] size-[90px] rounded-full border border-neutral-900 bg-white" />
      <div className="absolute right-[6%] top-[10%] aspect-[380/250] w-[25%] max-w-[380px] border border-dashed border-neutral-900 bg-white min-[1900px]:hidden">
        <Handles />
        <span className="absolute -left-px -top-[22px] bg-neutral-900 px-1.5 font-mono text-[10px] leading-[18px] text-white">
          aurora.webp · 760 × 475
        </span>
        <img
          src={auroraSrc}
          alt=""
          loading="lazy"
          className="block size-full object-cover"
        />
      </div>
      <svg
        className="absolute bottom-[11%] right-[8%] h-[96px] w-[120px]"
        viewBox="0 0 120 96"
      >
        <path d="M8 84 L96 24" fill="none" stroke="#171717" strokeWidth="1.6" />
        <polygon points="108,16 90,20 100,36" fill="#171717" />
      </svg>
      <div className="absolute left-[70%] top-[46%] motion-safe:animate-[signInDriftA_11s_ease-in-out_infinite]">
        <Cursor name="Alex" color="#3d3fa5" />
      </div>
    </div>
  </div>
);
