// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

type LegalConsentCheckboxProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  error?: string | null;
  checkboxRef?: React.Ref<HTMLButtonElement>;
  className?: string;
};

const LINK_CLASS = "underline underline-offset-2";

export function NewTabLink({
  href,
  children,
}: Readonly<{ href: string; children: React.ReactNode }>) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={LINK_CLASS}
    >
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export function LegalConsentCheckbox({
  checked,
  onCheckedChange,
  error,
  checkboxRef,
  className,
}: Readonly<LegalConsentCheckboxProps>) {
  const id = React.useId();
  const checkboxId = `${id}-accept-terms`;
  const infoId = `${id}-privacy-info`;
  const errorId = `${id}-error`;

  return (
    <div
      className={cn(
        "flex flex-col gap-2 max-w-[420px] text-sm leading-relaxed text-[#757575]",
        className,
      )}
    >
      <div className="flex items-start gap-2">
        <Checkbox
          id={checkboxId}
          ref={checkboxRef}
          className="mt-0.5 cursor-pointer"
          checked={checked}
          onCheckedChange={(value) => onCheckedChange(value === true)}
          aria-required="true"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${infoId} ${errorId}` : infoId}
        />
        <label htmlFor={checkboxId} className="cursor-pointer">
          I accept the{" "}
          <NewTabLink href="/legal-notice">Terms and Conditions</NewTabLink>.
        </label>
      </div>
      <p id={infoId} className="pl-6 text-xs">
        By signing in you confirm you have read the{" "}
        <NewTabLink href="/privacy-policy">Privacy Policy</NewTabLink>, which
        explains how we use your data.
      </p>
      <div id={errorId} role="alert" className="pl-6 text-xs text-destructive">
        {error}
      </div>
    </div>
  );
}
