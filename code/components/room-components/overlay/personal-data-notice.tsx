// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { ShieldAlert } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

type PersonalDataNoticeProps = {
  accepted: boolean;
  onAcceptedChange: (accepted: boolean) => void;
};

const LINK =
  "underline underline-offset-2 decoration-white/50 transition-colors hover:text-[#0d99ff] hover:decoration-[#0d99ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d99ff]";

/**
 * The notice about personal data that comes before a room is created, inside
 * the form of the room: the action that creates it is off until the user
 * agrees, with a checkbox.
 */
export const PersonalDataNotice = ({
  accepted,
  onAcceptedChange,
}: Readonly<PersonalDataNoticeProps>) => {
  return (
    <section
      aria-label="Personal data notice"
      className={cn(
        "flex gap-3 border p-3 text-sm transition-colors duration-200 motion-reduce:transition-none",
        accepted
          ? "border-[#4ade80]/50 bg-[#4ade80]/10"
          : "border-white/25 bg-white/5",
      )}
    >
      <ShieldAlert
        aria-hidden="true"
        size={18}
        strokeWidth={1.5}
        className={cn(
          "mt-0.5 shrink-0",
          accepted ? "text-[#4ade80]" : "text-white",
        )}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <p className="leading-5 text-white">
          Avoid including personal data on this platform.
        </p>
        <p className="text-xs leading-[18px] text-white/70">
          See the{" "}
          <a
            href="/privacy-policy"
            target="_blank"
            rel="noopener noreferrer"
            className={LINK}
          >
            Privacy Policy
          </a>{" "}
          and the{" "}
          <a
            href="/legal-notice"
            target="_blank"
            rel="noopener noreferrer"
            className={LINK}
          >
            Terms and Conditions
          </a>
          .
        </p>
        <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-white">
          <Checkbox
            checked={accepted}
            onCheckedChange={(checked) => onAcceptedChange(checked === true)}
            className="size-[18px] rounded-none border-white/60 bg-transparent data-[state=checked]:border-[#4ade80] data-[state=checked]:bg-[#4ade80] data-[state=checked]:text-[#111] focus-visible:border-[#0d99ff] focus-visible:ring-[#0d99ff]/50"
          />
          I agree
        </label>
      </div>
    </section>
  );
};
