// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { cn } from "@/lib/utils";

type InlineNameProps = {
  name: string;
  ariaLabel: string;
  /** Double-click starts the edition; without it the name is plain text. */
  editable?: boolean;
  onRename: (name: string) => void;
  className?: string;
  inputClassName?: string;
  /** Rendered before the text, outside of the part that gets edited. */
  prefix?: React.ReactNode;
  onEditingChange?: (editing: boolean) => void;
};

/** A name that is edited where it is, as the layers' are: double-click it, Enter saves, Escape or blur-with-no-change leaves it as it was. */
export const InlineName = ({
  name,
  ariaLabel,
  editable = true,
  onRename,
  className,
  inputClassName,
  prefix,
  onEditingChange,
}: Readonly<InlineNameProps>) => {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const done = React.useRef(false);
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(name);

  React.useEffect(() => {
    if (editing) {
      done.current = false;
      setDraft(name);
      requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing]);

  React.useEffect(() => {
    onEditingChange?.(editing);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing]);

  React.useEffect(() => () => onEditingChange?.(false), []);

  const commit = () => {
    if (done.current) return;
    done.current = true;
    const next = draft.trim();
    if (next && next !== name) {
      onRename(next);
    }
    setEditing(false);
  };

  const cancel = () => {
    done.current = true;
    setEditing(false);
  };

  if (editing) {
    return (
      <input
        ref={inputRef}
        value={draft}
        aria-label={ariaLabel}
        className={cn(
          "w-auto flex-1 min-w-0 h-[20px] -mx-1 px-1 font-normal bg-white outline-none ring-1 ring-inset ring-[#0d99ff] rounded-none",
          inputClassName,
        )}
        onChange={(e) => setDraft(e.target.value)}
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
        onKeyUp={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === "Enter") {
            e.preventDefault();
            commit();
          }
          if (e.key === "Escape") {
            e.preventDefault();
            cancel();
          }
        }}
        onBlur={commit}
      />
    );
  }

  return (
    <span
      title={name}
      className={cn(
        "min-w-0 truncate -mx-1 px-1 leading-[20px] h-[20px]",
        className,
      )}
      onDoubleClick={
        editable
          ? (e) => {
              e.stopPropagation();
              setEditing(true);
            }
          : undefined
      }
    >
      {prefix}
      {name}
    </span>
  );
};
