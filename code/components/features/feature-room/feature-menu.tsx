// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { cn } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Logo } from "@/components/utils/logo";
import { DOCUMENTATION_URL, GITHUB_URL } from "@/lib/constants";
import { LEGAL_PAGES } from "@/lib/legal-pages";
import { openCookieSettings } from "@/lib/onetrust";
import { HelpDrawerTrigger } from "@/components/room-components/help/help-drawer";
import { MENU_ITEM, MENU_SURFACE } from "@/components/room/room.menu-style";
import type { Feature } from "@/lib/features";

type FeatureMenuProps = {
  prev?: Feature;
  next?: Feature;
  onReset: () => void;
};

/** The menu of the logo, at the top of the rail: the same trigger as the room's. */
export function FeatureMenu({
  prev,
  next,
  onReset,
}: Readonly<FeatureMenuProps>) {
  const navigate = useNavigate();
  const [open, setOpen] = React.useState(false);

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        aria-label="Feature menu"
        className={cn(
          "group cursor-pointer rounded-none outline-none",
          "transition-[background-color,transform] duration-100 hover:bg-[#f2f2f2] active:scale-[0.96] aria-expanded:bg-[#e5e5e5] motion-reduce:transition-none",
          "focus-visible:ring-2 focus-visible:ring-[#0d99ff] focus-visible:ring-offset-1",
        )}
      >
        <div className="flex size-[40px] items-center justify-center gap-[2px]">
          <span className="block origin-center [&_img]:!h-[19px] [&_img]:!w-[26px]">
            <Logo kind="only-logo" variant="no-text" />
          </span>
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        onCloseAutoFocus={(e) => e.preventDefault()}
        align="start"
        side="bottom"
        alignOffset={0}
        sideOffset={4}
        className={MENU_SURFACE}
      >
        <DropdownMenuItem
          className={MENU_ITEM}
          onSelect={() =>
            navigate({
              to: "/features",
              viewTransition: { types: ["back-to-rooms"] },
            })
          }
        >
          Back to features
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className={MENU_ITEM} onSelect={onReset}>
          Reset the canvas
        </DropdownMenuItem>
        {prev && (
          <DropdownMenuItem
            className={MENU_ITEM}
            onSelect={() =>
              navigate({
                to: "/features/$featureId",
                params: { featureId: prev.id },
                viewTransition: { types: ["back-to-rooms"] },
              })
            }
          >
            Previous: {prev.name}
          </DropdownMenuItem>
        )}
        {next && (
          <DropdownMenuItem
            className={MENU_ITEM}
            onSelect={() =>
              navigate({
                to: "/features/$featureId",
                params: { featureId: next.id },
                viewTransition: { types: ["open-room"] },
              })
            }
          >
            Next: {next.name}
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <HelpDrawerTrigger onClick={() => setOpen(false)} />
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className={MENU_ITEM}
          onSelect={() =>
            window.open(GITHUB_URL, "_blank", "noopener,noreferrer")
          }
        >
          Github repo
        </DropdownMenuItem>
        <DropdownMenuItem
          className={MENU_ITEM}
          onSelect={() =>
            window.open(DOCUMENTATION_URL, "_blank", "noopener,noreferrer")
          }
        >
          Documentation
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {LEGAL_PAGES.map((page) => (
          <DropdownMenuItem key={page.to} asChild className={MENU_ITEM}>
            <a href={page.to} target="_blank" rel="noopener noreferrer">
              {page.title}
            </a>
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem className={MENU_ITEM} onSelect={openCookieSettings}>
          Cookie settings
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
