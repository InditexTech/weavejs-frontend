// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Image } from "@unpic/react";
import logoSrc from "@/assets/images/logo.png";
import logoOnlySrc from "@/assets/images/logo-only.png";
import logoLandscapeSrc from "@/assets/images/logo-landscape.png";
import { cn } from "@/lib/utils";

type LogoProps = {
  kind?: "landscape" | "only-logo" | "large" | "small";
  variant?: "no-text" | "text";
  /** Scales the landscape logo. */
  scale?: number;
};

export function Logo({
  kind = "large",
  variant = "text",
  scale = 1,
}: Readonly<LogoProps>) {
  const width = React.useMemo(() => {
    if (kind === "landscape") return 345 * 0.6 * scale;
    if (kind === "only-logo") return 54 * 0.6;
    if (kind === "large") return 64;
    if (kind === "small") return 40;
  }, [kind, scale]);

  const height = React.useMemo(() => {
    if (kind === "landscape") return 40 * 0.6 * scale;
    if (kind === "only-logo") return 40 * 0.6;
    if (kind === "large") return 64;
    if (kind === "small") return 40;
  }, [kind, scale]);

  const src = React.useMemo(() => {
    if (kind === "landscape") return logoLandscapeSrc;
    if (kind === "only-logo") return logoOnlySrc;
    return logoSrc;
  }, [kind]);

  return (
    <div className="p-0 bg-transparent flex justify-start items-center gap-2">
      <Image
        src={src}
        width={width ?? 0}
        height={height ?? 0}
        // priority="true"
        className={cn(`object-cover`, {
          ["w-[calc(345px*0.6)] h-[calc(40px*0.6)]"]:
            kind === "landscape" && scale === 1,
          ["w-11 h-11"]: kind === "large",
          ["w-[calc(54px*0.6)] h-[calc(40px*0.6)]"]: kind === "only-logo",
          ["w-[40px] h-[40px]"]: kind === "small",
        })}
        alt="Weave.js logo"
        layout="fixed"
      />
      {variant === "text" && (
        <div
          className={cn("font-inter font-extralight text-black !normal-case", {
            ["text-[32px]"]: kind === "large",
            ["text-[22px]"]: kind === "small",
          })}
        >
          Weave.js
        </div>
      )}
    </div>
  );
}
