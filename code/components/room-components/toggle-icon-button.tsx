// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { cn } from "@/lib/utils";

type ToggleIconButtonKind = "toggle" | "switch";

interface ToggleIconButtonCommonProps {
  className?: string;
  kind: ToggleIconButtonKind;
  onClick: (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
  pressed: boolean;
  ariaLabel?: string;
  disabled?: boolean;
}

type ToggleIconButtonToggleProps = ToggleIconButtonCommonProps & {
  kind: "toggle";
  icon: React.ReactNode;
  pressedIcon: React.ReactNode;
};

type ToggleIconButtonSwitchProps = ToggleIconButtonCommonProps & {
  kind: "switch";
  icon: React.ReactNode;
  pressedIcon?: never;
};

type ToggleIconButtonProps =
  ToggleIconButtonToggleProps | ToggleIconButtonSwitchProps;

export const ToggleIconButton = (props: Readonly<ToggleIconButtonProps>) => {
  const {
    kind,
    className,
    onClick,
    pressed,
    disabled,
    icon,
    pressedIcon,
    ariaLabel,
  } = props;

  const [isPressed, setIsPressed] = React.useState<boolean>(pressed);

  React.useEffect(() => {
    setIsPressed(pressed);
  }, [pressed]);

  return (
    <button
      className={cn(
        "flex items-center justify-center cursor-pointer p-1 min-h-7",
        "transition-all duration-200 ease-in-out",
        "disabled:cursor-not-allowed disabled:opacity-50",
        {
          ["p-1"]: kind === "switch",
          ["text-[#595959] bg-[#f5f5f5] hover:bg-[#ebebeb] hover:text-black"]:
            (kind === "switch" && !isPressed) || kind === "toggle",
          ["bg-[#1a1a1a] text-white hover:bg-[#1a1a1a]"]:
            kind === "switch" && isPressed,
          ["focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0d99ff]"]: true,
        },
        className,
      )}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-pressed={kind === "switch" ? isPressed : undefined}
      onClick={(e) => onClick?.(e)}
    >
      {kind === "toggle" && (isPressed ? pressedIcon : icon)}
      {kind === "switch" && icon}
    </button>
  );
};
