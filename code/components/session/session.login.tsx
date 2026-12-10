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
import { Link } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { destinationTitle } from "@/lib/use-cases";
import { LEGAL_PAGES } from "@/lib/legal-pages";
import { openCookieSettings } from "@/lib/onetrust";
import { useCollaborationRoom } from "@/store/store";
import { LegalConsentCheckbox } from "../legal/legal-consent-checkbox";
import { useLegalConsent } from "../legal/use-legal-consent";
import { SessionHeroDemo } from "./session.hero-demo";
import { SessionHeroFrame } from "./session.hero-frame";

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
  const { accepted, setAccepted, error, guard, checkboxRef } =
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

  return (
    <div
      className={cn("flex flex-col bg-background", {
        // Fluid, up to 720px. The demo takes all of it and the text 60% of
        // it, centered; both follow --demo-w, which also shrinks them on a
        // short viewport so the whole sign-in fits without scrolling.
        ["w-full max-w-[720px] py-6 gap-6 items-center justify-center"]: bold,
        ["max-w-full lg:max-w-[500px] w-[calc(100dvw-24px)] h-full lg:h-auto p-0 gap-8 items-center justify-center"]:
          !bold,
      })}
      style={
        bold
          ? ({
              "--demo-w":
                "min(100%, max(20rem, calc((100dvh - 35rem) * 16 / 9)))",
            } as React.CSSProperties)
          : undefined
      }
    >
      {bold && (
        <div className="@container flex w-[calc(var(--demo-w)*0.6)] min-w-[17rem] flex-col gap-3">
          {showIntro && (
            <div className="mb-2 [@media(max-height:52rem)]:hidden">
              <Logo kind="landscape" variant="no-text" scale={1.35} />
            </div>
          )}
          <h1 className="font-inter font-light text-neutral-900 text-[clamp(1.375rem,6.4cqw,2.25rem)] leading-[1.15] tracking-tight">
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
            <p className="mb-[16px] text-[clamp(0.8125rem,3.3cqw,0.9375rem)] text-neutral-700 leading-relaxed text-pretty">
              Weave.js is an open-source framework for building collaborative,
              real-time visual canvases on the web.
            </p>
          )}
        </div>
      )}
      {bold && showIntro && (
        <div className="mb-5 w-[var(--demo-w)] [@media(max-height:40rem)]:hidden">
          <SessionHeroFrame>
            <SessionHeroDemo />
          </SessionHeroFrame>
        </div>
      )}
      <div
        className={cn({
          ["@container flex w-[calc(var(--demo-w)*0.6)] min-w-[17rem] flex-col gap-5"]:
            bold,
          ["contents"]: !bold,
        })}
      >
        {bold && destination && (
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
        )}
        {bold && !destination && (
          <p className="text-[clamp(0.8125rem,3.3cqw,0.9375rem)] text-neutral-700 leading-relaxed text-pretty">
            Sign in and your first room is a few seconds away.
          </p>
        )}
        <LegalConsentCheckbox
          checked={accepted}
          onCheckedChange={setAccepted}
          error={error}
          checkboxRef={checkboxRef}
          className={cn({ ["w-full max-w-none text-xs"]: bold })}
        />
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
                signInWith("google", callbackURL, setLoggingIn),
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
                signInWith("github", callbackURL, setLoggingIn),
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
      </div>
      {bold && showIntro && (
        <nav
          aria-label="Legal"
          className="hero-rule mt-[16px] flex w-[calc(var(--demo-w)*0.6)] min-w-[17rem] flex-wrap items-center justify-center gap-x-3 gap-y-1 whitespace-nowrap pt-[16px] font-inter text-xs font-light text-neutral-500"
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
  );
};
