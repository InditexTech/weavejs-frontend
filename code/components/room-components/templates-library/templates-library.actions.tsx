// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";
import { Trash } from "lucide-react";
import { HeaderAction } from "../header-action";
import { useWeave } from "@inditextech/weave-react";
import { useCollaborationRoom } from "@/store/store";
import { TemplateEntity } from "./types";
import { delTemplate } from "@/api/del-template";
import { useGetSession } from "../hooks/use-get-session";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type TemplatesKind = "template" | "imageTemplate" | "all";

type TemplatesLibraryActions = {
  selectedTemplates: TemplateEntity[];
  kind: TemplatesKind;
  setKind: (kind: TemplatesKind) => void;
};

export const TemplatesLibraryActions = ({
  selectedTemplates,
  kind,
  setKind,
}: Readonly<TemplatesLibraryActions>) => {
  const instance = useWeave((state) => state.instance);

  const { session } = useGetSession();

  const clientId = useCollaborationRoom((state) => state.clientId);
  const room = useCollaborationRoom((state) => state.room);

  const mutationDelete = useMutation({
    mutationFn: async (templateId: string) => {
      return await delTemplate(
        session?.user.id ?? "",
        clientId ?? "",
        room ?? "",
        templateId,
      );
    },
    onMutate: () => {
      const toastId = toast.loading("Requesting templates deletion...");
      return { toastId };
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onSettled: (_, __, ___, context: any) => {
      if (context?.toastId) {
        toast.dismiss(context.toastId);
      }
    },
    onError() {
      toast.error("Error requesting templates deletion.");
    },
  });

  const handleDeleteTemplate = React.useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (template: any) => {
      if (!instance) {
        return;
      }

      mutationDelete.mutate(template.templateId);
    },
    [instance, mutationDelete],
  );

  if (!instance) {
    return null;
  }

  return (
    <>
      <Select
        value={kind}
        onValueChange={(value) => {
          setKind(value as TemplatesKind);
        }}
      >
        <SelectTrigger
          aria-label="Filter by kind"
          className="font-inter text-xs rounded-none !h-[28px] w-auto gap-2 px-2 !border-[0.5px] !border-[#c9c9c9] !shadow-none cursor-pointer"
        >
          <SelectValue placeholder="Kind" />
        </SelectTrigger>
        <SelectContent
          className="rounded-none p-0 border-[#c9c9c9]"
          align="end"
        >
          <SelectGroup>
            <SelectItem value="all" className="font-inter text-xs rounded-none">
              All
            </SelectItem>
            <SelectItem
              value="template"
              className="font-inter text-xs rounded-none"
            >
              Template
            </SelectItem>
            <SelectItem
              value="imageTemplate"
              className="font-inter text-xs rounded-none"
            >
              Image template
            </SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      <HeaderAction
        ariaLabel="Delete selected"
        label="Delete selected"
        disabled={selectedTemplates.length === 0}
        icon={<Trash className="text-[#c62828]" />}
        onClick={() => {
          for (const template of selectedTemplates) {
            handleDeleteTemplate(template);
          }
        }}
      />
      <div
        role="separator"
        className="mx-[4px] h-[16px] w-[1px] shrink-0 bg-[#c9c9c9]"
      />
    </>
  );
};
