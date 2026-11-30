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
import { FEATURES, FEATURE_CATEGORIES, type Feature } from "@/lib/features";
import { FeatureArt } from "./feature-art";
import { PAGE_TITLE, PAGE_TITLE_TOP } from "@/lib/page-title";
import { cn } from "@/lib/utils";

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-black";

const cardBase =
  "group flex h-full flex-col border text-left transition-colors duration-150";

const Card = ({
  feature,
  signedIn,
  checking,
}: Readonly<{ feature: Feature; signedIn: boolean; checking: boolean }>) => {
  const body = (
    <>
      <div className="relative aspect-[240/140] w-full border-b-[0.5px] border-[#c9c9c9] bg-neutral-50">
        <FeatureArt id={feature.id} />
        {!signedIn && (
          <span className="absolute right-2 top-2 flex size-7 items-center justify-center bg-white/90 text-[#595959]">
            <Lock aria-hidden="true" strokeWidth={1} className="size-4" />
            <span className="sr-only">Sign in to open</span>
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-inter text-base font-normal leading-[24px] text-foreground">
            {feature.name}
          </h3>
          {signedIn && (
            <ArrowRight
              aria-hidden="true"
              strokeWidth={1}
              className="size-4 shrink-0 text-[#595959] transition-transform duration-150 group-hover:translate-x-1"
            />
          )}
        </div>
        <p className="font-inter text-sm font-light leading-[20px] text-[#595959] text-pretty">
          {feature.summary}
        </p>
      </div>
    </>
  );
  if (signedIn) {
    return (
      <li>
        <Link
          to="/features/$featureId"
          params={{ featureId: feature.id }}
          className={cn(
            cardBase,
            "border-[#c9c9c9] bg-white hover:border-black",
            FOCUS,
          )}
        >
          {body}
        </Link>
      </li>
    );
  }
  return (
    <li className={cn(checking && "invisible")}>
      <div className={cn(cardBase, "border-[#c9c9c9] bg-white")}>{body}</div>
    </li>
  );
};

const GRID = "grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6";

export function FeaturesPage() {
  const { session, isPending } = useGetSession();
  const signedIn = !!session;

  return (
    <>
      <ShowcaseShell contentClassName="overflow-y-auto">
        <div className="px-8 pb-12">
          <div className={`w-full ${PAGE_TITLE_TOP}`}>
            <header className="flex items-start justify-between gap-4 pb-8">
              <div className="flex flex-col gap-1">
                <h1 className={PAGE_TITLE}>Features</h1>
                <p className="font-inter text-sm font-light text-[#757575]">
                  {FEATURES.length} things Weave.js brings, each one a demo we
                  propose to build.
                  {!signedIn && !isPending && " Sign in to open them."}
                </p>
              </div>
              {!signedIn && !isPending && <SignInLink next="/features" />}
            </header>
            {FEATURE_CATEGORIES.map((category) => {
              const items = FEATURES.filter((x) => x.category === category.id);
              return (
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
                  <p className="pb-3 font-inter text-sm font-light text-[#757575]">
                    {category.summary}
                  </p>
                  <ul className={GRID}>
                    {items.map((feature) => (
                      <Card
                        key={feature.id}
                        feature={feature}
                        signedIn={signedIn}
                        checking={isPending}
                      />
                    ))}
                  </ul>
                </section>
              );
            })}
            <p className="font-inter text-sm font-light text-[#595959]">
              Missing one, or have an idea for a demo?{" "}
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
