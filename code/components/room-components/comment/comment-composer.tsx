// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { cn } from "@/lib/utils";
import { CommentTextarea } from "./comment-textarea";
import { COMMENT_COUNTER_FROM, MAX_COMMENT_LENGTH } from "./constants";
import {
  COMMENT_BUTTON,
  COMMENT_BUTTON_PRIMARY,
  COMMENT_BUTTON_SECONDARY,
  COMMENT_FIELD,
} from "./comment-controls";

type CommentComposerProps = {
  /** Sends the text. The composer clears only when this resolves. */
  onSubmit: (content: string) => Promise<unknown>;
  onCancel?: () => void;
  initialValue?: string;
  placeholder?: string;
  /** "Reply" for a new reply, "Save" when editing. */
  submitLabel?: string;
  errorText: string;
  autoFocus?: boolean;
  /** Clear the text after a successful send (a new reply), or keep it (an edit). */
  clearOnSuccess?: boolean;
  className?: string;
};

export const CommentComposer = ({
  onSubmit,
  onCancel,
  initialValue = "",
  placeholder = "Reply",
  submitLabel = "Reply",
  errorText,
  autoFocus = false,
  clearOnSuccess = true,
  className,
}: Readonly<CommentComposerProps>) => {
  const inputRef = React.useRef<HTMLTextAreaElement>(null);

  const [value, setValue] = React.useState(initialValue);
  const [pending, setPending] = React.useState(false);
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  const content = value.trim();
  const canSubmit = content !== "" && !pending;

  const submit = React.useCallback(async () => {
    if (content === "" || pending) return;

    setPending(true);
    setFailed(false);

    try {
      await onSubmit(content);
      if (clearOnSuccess) {
        setValue("");
      }
      inputRef.current?.focus();
    } catch (error) {
      console.error(error);
      setFailed(true);
    } finally {
      setPending(false);
    }
  }, [content, pending, onSubmit, clearOnSuccess]);

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      e.stopPropagation();

      // Enter that confirms an IME candidate (Chinese, Japanese, Korean) must not send.
      if (e.nativeEvent.isComposing || e.keyCode === 229) return;

      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        submit();
      }
    },
    [submit],
  );

  const nearLimit = value.length >= MAX_COMMENT_LENGTH * COMMENT_COUNTER_FROM;

  return (
    <div className={cn("w-full flex flex-col gap-1", className)}>
      <div className="w-full flex gap-1 items-end">
        <CommentTextarea
          ref={inputRef}
          dir="auto"
          className={cn(COMMENT_FIELD, "max-h-[120px]")}
          value={value}
          disabled={pending}
          maxLength={MAX_COMMENT_LENGTH}
          minRows={1}
          maxRows={5}
          placeholder={placeholder}
          aria-label={placeholder}
          onChange={(e) => setValue(e.target.value)}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={handleKeyDown}
        />
        {onCancel && (
          <button
            type="button"
            className={cn(COMMENT_BUTTON, COMMENT_BUTTON_SECONDARY)}
            disabled={pending}
            onClick={() => onCancel()}
          >
            Cancel
          </button>
        )}
        <button
          type="button"
          className={cn(COMMENT_BUTTON, COMMENT_BUTTON_PRIMARY)}
          disabled={!canSubmit}
          onClick={() => submit()}
        >
          {pending ? "Sending…" : submitLabel}
        </button>
      </div>
      {nearLimit && (
        <div
          className={cn(
            "text-xs tabular-nums text-end",
            value.length >= MAX_COMMENT_LENGTH
              ? "text-red-600"
              : "text-[#595959]",
          )}
        >
          {value.length.toLocaleString("en-US")} /{" "}
          {MAX_COMMENT_LENGTH.toLocaleString("en-US")}
        </div>
      )}
      {failed && (
        <div
          role="alert"
          className="flex gap-2 items-baseline text-xs leading-[18px] text-red-600"
        >
          <span>{errorText} Your text is still here.</span>
          <button
            type="button"
            className="text-[#1a1aff] whitespace-nowrap cursor-pointer hover:underline"
            onClick={() => submit()}
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
};
