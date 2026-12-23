// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { useNavigate } from "@tanstack/react-router";
import { Checkbox } from "@/components/ui/checkbox";
import { PAGE_TITLE, PAGE_TITLE_TOP } from "@/lib/page-title";
import {
  formatEffectiveDate,
  getArchivedDocument,
  getCurrentDocument,
  listArchivedDocuments,
  type LegalSlug,
} from "@/lib/legal-documents";
import { queryClient } from "@/src/providers";
import { useLegalStatus } from "@/store/legal-status";
import { useSignOut } from "@/store/sign-out";
import { cn } from "@/lib/utils";
import { NewTabLink } from "./legal-consent-checkbox";
import { LEGAL_CONSENT_ERROR } from "./use-legal-consent";

const NAMES: Record<LegalSlug, { name: string; to: string }> = {
  "legal-notice": { name: "Terms and Conditions", to: "/legal-notice" },
  "privacy-policy": { name: "Privacy Policy", to: "/privacy-policy" },
  "cookies-policy": { name: "Cookies Policy", to: "/cookies-policy" },
};

/** The text of a version: the current one, or a replaced one that is archived. */
const textOf = (slug: LegalSlug, version: string) => {
  const current = getCurrentDocument(slug);
  return current.version === version
    ? current
    : getArchivedDocument(slug, version);
};

/** The version that came before the one the user is asked to accept, when it is kept. */
const previousOf = (slug: LegalSlug, version: string) => {
  const effective = textOf(slug, version)?.effective;
  return listArchivedDocuments(slug).find(
    (d) => d.version !== version && (!effective || d.effective < effective),
  );
};

const titleOf = (terms: boolean, privacy: boolean) => {
  if (terms && privacy) return "We updated our Terms and Privacy Policy";
  return terms
    ? "We updated our Terms and Conditions"
    : "We updated our Privacy Policy";
};

/**
 * What a signed-in person sees instead of the pages while a new version of the
 * Terms or the Privacy Policy is waiting for them. The sidebar around it stays
 * usable, so the notices, the cookie settings and signing out are in reach.
 */
export function LegalReacceptance() {
  const pending = useLegalStatus((s) => s.pending);
  const accepting = useLegalStatus((s) => s.accepting);
  const saveError = useLegalStatus((s) => s.error);
  const accept = useLegalStatus((s) => s.accept);
  const confirmSignOut = useSignOut((s) => s.confirm);
  const navigate = useNavigate();

  const heading = React.useRef<HTMLHeadingElement>(null);
  const checkbox = React.useRef<HTMLButtonElement>(null);
  const [checked, setChecked] = React.useState(false);
  const [attempted, setAttempted] = React.useState(false);

  const terms = pending.some((p) => p.slug === "legal-notice");
  const privacy = pending.some((p) => p.slug === "privacy-policy");
  const missing = terms && !checked;
  const error = attempted && missing ? LEGAL_CONSENT_ERROR : null;

  React.useEffect(() => {
    heading.current?.focus();
  }, []);

  const onAccept = async () => {
    if (accepting) return;
    if (missing) {
      setAttempted(true);
      checkbox.current?.focus();
      return;
    }
    await accept();
  };

  const signOut = () =>
    void confirmSignOut(async () => {
      queryClient.clear();
      await navigate({ to: "/" });
    });

  return (
    <div
      className={`flex w-full flex-col gap-6 overflow-y-auto px-8 pb-12 ${PAGE_TITLE_TOP}`}
    >
      <section
        aria-labelledby="legal-reacceptance-title"
        className="flex max-w-[640px] flex-col gap-5"
      >
        <header className="flex flex-col gap-1">
          <h1
            id="legal-reacceptance-title"
            ref={heading}
            tabIndex={-1}
            className={cn(PAGE_TITLE, "outline-none text-balance")}
          >
            {titleOf(terms, privacy)}
          </h1>
          <p className="font-light text-[#757575]">
            {terms
              ? "To keep using Weave.js, please review and accept the new Terms."
              : "To keep using Weave.js, please confirm you have read the new Privacy Policy."}{" "}
            The legal pages and the cookie settings stay open in the sidebar.
          </p>
        </header>

        <ul className="border-t border-[#c9c9c9]">
          {pending.map(({ slug, version }) => {
            const { name, to } = NAMES[slug];
            const doc = textOf(slug, version);
            const previous = previousOf(slug, version);
            return (
              <li
                key={slug}
                className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 border-b border-[#c9c9c9] py-3"
              >
                <span className="font-normal text-foreground">{name}</span>
                <span className="row-span-2 flex flex-col items-end justify-center gap-0.5 text-[13px] text-[#595959]">
                  <NewTabLink href={to}>Read the new version</NewTabLink>
                  {previous && (
                    <NewTabLink href={`${to}/${previous.version}`}>
                      Compare with version {previous.version}
                    </NewTabLink>
                  )}
                </span>
                <span className="text-xs text-[#757575]">
                  Version {version}
                  {doc
                    ? `, effective ${formatEffectiveDate(doc.effective)}`
                    : ""}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="flex flex-col gap-2 text-sm text-[#404040]">
          {terms && (
            <div className="flex items-start gap-2.5">
              <Checkbox
                id="legal-reacceptance-terms"
                ref={checkbox}
                className="mt-0.5 cursor-pointer"
                checked={checked}
                onCheckedChange={(value) => setChecked(value === true)}
                aria-required="true"
                aria-invalid={error ? true : undefined}
                aria-describedby="legal-reacceptance-error"
              />
              <label
                htmlFor="legal-reacceptance-terms"
                className="cursor-pointer"
              >
                I accept the new Terms and Conditions.
              </label>
            </div>
          )}
          {privacy && (
            <p className={cn("text-xs text-[#757575]", terms && "pl-[26px]")}>
              By continuing you confirm you have read the new Privacy Policy,
              which explains how we use your data.
            </p>
          )}
          <div
            id="legal-reacceptance-error"
            role="alert"
            className="pl-[26px] text-xs text-destructive"
          >
            {error ?? saveError}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-disabled={missing || accepting}
            onClick={() => void onAccept()}
            className="h-10 cursor-pointer border border-black bg-black px-[18px] font-inter text-xs font-light uppercase tracking-wider text-white aria-disabled:cursor-not-allowed aria-disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            {accepting ? "Saving…" : "Accept and continue"}
          </button>
          <button
            type="button"
            onClick={signOut}
            className="h-10 cursor-pointer border border-[#c9c9c9] bg-white px-[18px] font-inter text-xs font-light uppercase tracking-wider text-foreground hover:border-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            Sign out
          </button>
        </div>
      </section>
    </div>
  );
}
