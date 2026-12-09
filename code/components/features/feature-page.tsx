// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { ShowcaseShell } from "@/components/showcase/showcase-shell";
import { NotFound } from "@/components/not-found/not-found";
import { RequireSession } from "@/components/session/require-session";
import React from "react";
import { FEATURES, FEATURE_CATEGORIES, findFeature } from "@/lib/features";
import {
  hasFeatureRoom,
  loadFeatureRoom,
  type FeatureRoomDefinition,
} from "@/lib/feature-rooms";
import { DesktopOnly } from "@/components/utils/desktop-only";
import { FeatureRoom } from "./feature-room/feature-room";
import { PAGE_TITLE, PAGE_TITLE_TOP } from "@/lib/page-title";

/** The page of a feature; for now only says that its demo is proposed. */
export function FeaturePage({ featureId }: Readonly<{ featureId: string }>) {
  const feature = findFeature(featureId);
  const category = FEATURE_CATEGORIES.find((c) => c.id === feature?.category);
  const next = FEATURES[FEATURES.findIndex((x) => x.id === featureId) + 1];

  // a feature with a room loads it when it is opened
  const [definition, setDefinition] =
    React.useState<FeatureRoomDefinition | null>(null);
  React.useEffect(() => {
    setDefinition(null);
    if (!hasFeatureRoom(featureId)) return;
    let cancelled = false;
    loadFeatureRoom(featureId)?.then((loaded) => {
      if (!cancelled) setDefinition(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [featureId]);

  if (feature && hasFeatureRoom(featureId)) {
    return (
      <RequireSession>
        <ShowcaseShell contentClassName="overflow-hidden">
          {definition ? (
            <DesktopOnly>
              <FeatureRoom
                key={featureId}
                feature={feature}
                category={category?.title ?? ""}
                next={next}
                definition={definition}
              />
            </DesktopOnly>
          ) : null}
        </ShowcaseShell>
        <Toaster />
      </RequireSession>
    );
  }

  return (
    <RequireSession>
      {feature ? (
        <>
          <ShowcaseShell contentClassName="overflow-y-auto">
            <div
              className={`flex w-full max-w-[720px] flex-col gap-6 px-8 pb-12 ${PAGE_TITLE_TOP}`}
            >
              <Link
                to="/features"
                viewTransition={{ types: ["back-to-rooms"] }}
                className="flex w-fit items-center gap-2 font-inter text-xs font-light uppercase tracking-wider text-[#595959] hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
              >
                <ArrowLeft
                  aria-hidden="true"
                  strokeWidth={1}
                  className="size-4"
                />
                Features
              </Link>
              <header className="flex flex-col gap-1">
                <h1 className={PAGE_TITLE}>{feature.name}</h1>
                <p className="font-light text-[#757575]">{category?.title}</p>
              </header>
              <p className="max-w-[60ch] font-inter text-base font-light leading-[26px] text-foreground text-pretty">
                {feature.summary}
              </p>
              <p className="max-w-[60ch] font-light text-[#595959]">
                A demo of this feature is proposed, and not built yet.
              </p>
            </div>
          </ShowcaseShell>
          <Toaster />
        </>
      ) : (
        <NotFound />
      )}
    </RequireSession>
  );
}
