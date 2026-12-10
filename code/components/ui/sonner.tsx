// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useTheme } from "next-themes";
import { Toaster as Sonner, ToasterProps } from "sonner";
import { cn } from "@/lib/utils";

const Toaster = ({
  toastOptions,
  className,
  style,
  ...props
}: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className={cn("toaster group", className)}
      position="top-center"
      offset={8}
      mobileOffset={8}
      gap={8}
      visibleToasts={3}
      style={
        {
          "--normal-bg": "#1e1e1e",
          "--normal-text": "#ffffff",
          "--normal-border": "#1e1e1e",
          "--border-radius": "0px",
          ...style,
        } as React.CSSProperties
      }
      {...props}
      toastOptions={{
        ...toastOptions,
        classNames: {
          toast: cn(
            "!items-start !gap-2 !px-3 !py-2.5 !font-sans !text-xs !font-normal !shadow-surface",
            toastOptions?.classNames?.toast,
          ),
          content: cn("!gap-0.5", toastOptions?.classNames?.content),
          title: cn(
            "!font-sans !text-sm !font-normal !leading-snug",
            toastOptions?.classNames?.title,
          ),
          description: cn(
            "!font-sans !text-xs !font-normal !leading-snug !text-white/60",
            toastOptions?.classNames?.description,
          ),
          icon: cn("!mt-px !mr-0", toastOptions?.classNames?.icon),
          success: "[&_[data-icon]]:!text-emerald-400",
          error: "[&_[data-icon]]:!text-[#ff6b6b]",
          warning: "[&_[data-icon]]:!text-amber-400",
          ...(toastOptions?.classNames?.success && {
            success: toastOptions.classNames.success,
          }),
        },
        style: toastOptions?.style,
      }}
    />
  );
};

export { Toaster };
