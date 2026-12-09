// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { Command } from "cmdk";
import { Dialog as DialogPrimitive } from "radix-ui";
import { useNavigate } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { formatForDisplay, useHotkey } from "@tanstack/react-hotkeys";
import { FEATURES, FEATURE_CATEGORIES } from "@/lib/features";
import { hasFeatureRoom } from "@/lib/feature-rooms";

type FeaturePaletteProps = {
  /** The feature that is open. */
  currentId: string;
  name: string;
};

const ITEM =
  "flex h-[28px] cursor-pointer items-center justify-between gap-4 px-2 text-xs text-white data-[selected=true]:bg-[#0d99ff]";

/**
 * Every feature in one place, to filter and go to. It opens from the name in the
 * breadcrumb, or with Mod+K or "/".
 */
export function FeaturePalette({
  currentId,
  name,
}: Readonly<FeaturePaletteProps>) {
  const navigate = useNavigate();
  const [open, setOpen] = React.useState(false);

  useHotkey({ key: "K", mod: true }, () => setOpen(true));
  useHotkey({ key: "/", mod: false, shift: false }, () => setOpen(true), {
    preventDefault: true,
  });

  const go = (id: string) => {
    setOpen(false);
    if (id === currentId) return;
    const from = FEATURES.findIndex((feature) => feature.id === currentId);
    const to = FEATURES.findIndex((feature) => feature.id === id);
    navigate({
      to: "/features/$featureId",
      params: { featureId: id },
      viewTransition: { types: [to < from ? "back-to-rooms" : "open-room"] },
    });
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>
        <button
          type="button"
          aria-label="Go to another feature"
          className="-mx-1.5 flex min-w-0 cursor-pointer items-center gap-1.5 px-1.5 py-1 font-light transition-colors hover:bg-[#f2f2f2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0d99ff] motion-reduce:transition-none"
        >
          <span className="truncate">{name}</span>
          <ChevronDown aria-hidden="true" size={12} strokeWidth={1} />
          <kbd className="ml-1 border border-[#c9c9c9] px-1.5 font-mono text-[10px] font-normal text-[#757575]">
            {formatForDisplay("Mod+K")}
          </kbd>
        </button>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-white/40" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-[72px] z-50 w-[420px] -translate-x-1/2 bg-[#1e1e1e] p-2 font-inter text-white shadow-surface outline-none"
        >
          <DialogPrimitive.Title className="sr-only">
            Go to a feature
          </DialogPrimitive.Title>
          <Command loop>
            <div className="mb-1.5 flex h-[32px] items-center bg-[#2d2d2d] px-2.5">
              <Command.Input
                autoFocus
                placeholder="Search features…"
                className="h-full w-full bg-transparent text-xs text-white outline-none placeholder:text-[#bbb]"
              />
              <kbd className="ml-2 border border-[#555] px-1.5 font-mono text-[10px] text-[#aaa]">
                esc
              </kbd>
            </div>
            <Command.List className="max-h-[320px] overflow-y-auto [scrollbar-color:#5a5a5a_transparent] [scrollbar-width:thin]">
              <Command.Empty className="px-2 py-3 text-xs text-white/50">
                No feature matches.
              </Command.Empty>
              {FEATURE_CATEGORIES.map((category) => (
                <Command.Group
                  key={category.id}
                  heading={category.title}
                  className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-0.5 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:text-white/50"
                >
                  {FEATURES.filter(
                    (feature) => feature.category === category.id,
                  ).map((feature) => {
                    const soon = !hasFeatureRoom(feature.id);
                    return (
                      <Command.Item
                        key={feature.id}
                        value={`${feature.name} ${category.title}`}
                        onSelect={() => go(feature.id)}
                        className={`${ITEM} ${soon ? "opacity-60" : ""}`}
                      >
                        {feature.name}
                        {feature.id === currentId ? (
                          <span className="text-[10px] opacity-70">here</span>
                        ) : (
                          soon && (
                            <span className="text-[10px] opacity-70">soon</span>
                          )
                        )}
                      </Command.Item>
                    );
                  })}
                </Command.Group>
              ))}
            </Command.List>
          </Command>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
