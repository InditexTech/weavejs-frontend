// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { cn } from "@/lib/utils";
import { useWeave } from "@inditextech/weave-react";

type ContextMenuButtonProps = {
  label: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
};

export type ContextMenuOption = {
  id: string;
  type: "button" | "divider";
} & (
  | {
      type: "button";
      label: string | React.ReactNode;
      icon?: React.ReactNode;
      disabled?: boolean;
      onClick: (
        e?: React.MouseEvent<HTMLButtonElement>,
      ) => void | Promise<void>;
    }
  | {
      type: "divider";
    }
);

type ContextMenuProps = {
  show: boolean;
  onChanged: (show: boolean) => void;
  position: { x: number; y: number };
  options: ContextMenuOption[];
};

function ContextMenuButton({
  label,
  icon,
  disabled,
  onClick,
}: Readonly<ContextMenuButtonProps>) {
  return (
    <button
      className={cn(
        "!cursor-pointer w-full min-h-[28px] flex justify-between items-center gap-2 font-inter text-[12px] text-left whitespace-nowrap text-white px-2 py-1",
        {
          ["hover:bg-[#0d99ff] focus-visible:bg-[#0d99ff] focus-visible:outline-none"]:
            !disabled,
          ["!cursor-default opacity-40"]: disabled,
        },
      )}
      style={{
        userSelect: "none",
        WebkitUserSelect: "none",
        WebkitTouchCallout: "none",
      }}
      disabled={disabled}
      onClick={onClick}
    >
      {icon &&
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        React.cloneElement(icon as any, {
          className: "size-4 shrink-0",
          strokeWidth: 1.25,
        })}
      <div className="w-full">{label}</div>
    </button>
  );
}

export const ContextMenuRender = ({
  show,
  onChanged,
  position,
  options,
}: Readonly<ContextMenuProps>) => {
  const ref = React.useRef<HTMLDivElement>(null);

  const instance = useWeave((state) => state.instance);

  React.useEffect(() => {
    if (ref.current && show) {
      const boundingRect = ref.current.getBoundingClientRect();
      let X = boundingRect.x;
      let Y = boundingRect.y;

      X = Math.max(
        20,
        Math.min(X, window.innerWidth - boundingRect.width - 20),
      );
      Y = Math.max(
        20,
        Math.min(Y, window.innerHeight - boundingRect.height - 20),
      );

      ref.current.style.top = `${Y}px`;
      ref.current.style.left = `${X}px`;
    }
  }, [show]);

  React.useEffect(() => {
    function checkIfClickedOutside(e: PointerEvent) {
      if (!ref.current) {
        return;
      }

      if (
        ref.current &&
        e.target !== ref.current &&
        !ref.current.contains(e.target as Node)
      ) {
        ref.current.click();
        ref.current.style.display = `none`;
        ref.current.style.pointerEvents = `none`;
        onChanged(false);
      }
    }

    if (instance) {
      instance
        .getStage()
        .container()
        .addEventListener("pointerdown", checkIfClickedOutside);
    }

    return () => {
      if (instance) {
        instance
          .getStage()
          .container()
          .removeEventListener("pointerdown", checkIfClickedOutside);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instance]);

  return (
    <div
      ref={ref}
      className="fixed w-[300px] bg-[#1e1e1e] text-white p-2 flex flex-col shadow-[0_5px_17px_rgba(0,0,0,0.3),0_2px_7px_rgba(0,0,0,0.15)]"
      style={{
        pointerEvents: show && options.length > 0 ? "auto" : "none",
        display: show && options.length > 0 ? "block" : "none",
        top: `${position.y}px`,
        left: `${position.x}px`,
        zIndex: 10,
      }}
    >
      {options.map((option) => {
        if (option.type === "button") {
          return (
            <ContextMenuButton
              key={option.id}
              label={option.label}
              icon={option.icon}
              disabled={option.disabled ?? false}
              onClick={option.onClick}
            />
          );
        }
        if (option.type === "divider") {
          return (
            <div
              key={option.id}
              className="-mx-2 my-2 w-[calc(100%+16px)] h-px bg-white/25"
            ></div>
          );
        }
      })}
    </div>
  );
};
