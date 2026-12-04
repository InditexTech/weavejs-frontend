// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import packageJson from "@/package.json";

type BuildInfoProps = {
  className?: string;
};

/** "v3.0.0 · 1a2b3c4", or "v3.0.0 · local" without a commit. */
export const BuildInfo = ({ className }: Readonly<BuildInfoProps>) => {
  const fullSha = __GIT_SHA__ ?? "";
  const sha = fullSha.slice(0, 7);
  const run = `${__GIT_RUN_ID__}.${__GIT_RUN_ATTEMPT__}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(fullSha);
      toast.success("Commit SHA copied");
    } catch {
      toast.error("Couldn't copy the commit SHA");
    }
  };

  return (
    <p
      className={cn(
        "font-mono text-[11px] font-light text-neutral-500 cursor-default",
        className,
      )}
    >
      v{packageJson.version}
      {" · "}
      {sha ? (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={copy}
                className="cursor-pointer underline decoration-dotted underline-offset-2 hover:text-neutral-900 focus-visible:text-neutral-900"
              >
                {sha}
              </button>
            </TooltipTrigger>
            <TooltipContent
              align="start"
              side="top"
              sideOffset={6}
              className="rounded-none font-mono text-[11px] font-light"
            >
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                <dt className="opacity-70">Commit</dt>
                <dd className="break-all">{fullSha}</dd>
                <dt className="opacity-70">Run</dt>
                <dd>{run}</dd>
              </dl>
              <p className="mt-2 opacity-70">Click to copy the commit</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ) : (
        "local"
      )}
    </p>
  );
};
