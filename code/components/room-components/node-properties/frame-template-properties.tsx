// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import React from "react";
import Konva from "konva";
import { useQuery } from "@tanstack/react-query";
import { useWeave } from "@inditextech/weave-react";
import { WeaveFrameToolAction } from "@inditextech/weave-sdk";
import { WEAVE_STORE_CONNECTION_STATUS } from "@inditextech/weave-types";
import { useCollaborationRoom } from "@/store/store";
import { getFrameTemplates } from "@/api/get-frame-templates";
import { setTemplateOnPosition } from "@/components/utils/templates";
import { TemplateEntity } from "../templates-library/types";
import InputSelect from "../inputs/input-select";
import { InputColor } from "../inputs/input-color";
import { PropertySection } from "./property-section";

export function FrameTemplateProperties() {
  const instance = useWeave((state) => state.instance);
  const actualAction = useWeave((state) => state.actions.actual);
  const weaveConnectionStatus = useWeave((state) => state.connection.status);

  const room = useCollaborationRoom((state) => state.room);
  const nodeCreateProps = useCollaborationRoom(
    (state) => state.nodeProperties.createProps,
  );

  const [frameTemplate, setFrameTemplate] = React.useState<"none" | string>(
    "none",
  );
  const [frameKind, setFrameKind] = React.useState<"horizontal" | "vertical">(
    "horizontal",
  );
  const [backgroundColor, setBackgroundColor] = React.useState("#ffffffff");

  const isFrameTool = actualAction === "frameTool";

  const query = useQuery({
    queryKey: ["getFrameTemplates", room],
    queryFn: async () => {
      if (!room) {
        return [];
      }

      return await getFrameTemplates(room ?? "");
    },
    select: (newData) => newData,
    structuralSharing: true,
    enabled: isFrameTool,
  });

  const templates: TemplateEntity[] = React.useMemo(
    () => query.data?.items ?? [],
    [query.data],
  );

  React.useEffect(() => {
    if (!isFrameTool) {
      setFrameTemplate("none");
      setFrameKind("horizontal");
      setBackgroundColor("#ffffffff");
    }
  }, [isFrameTool]);

  React.useEffect(() => {
    if (!instance || !isFrameTool) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    function handleClickStage(e: any) {
      if (!instance) return;

      if (frameTemplate === "none") {
        return;
      }

      const template = templates.find((t) => t.templateId === frameTemplate);

      if (!template) {
        return;
      }

      e.cancelBubble = true;

      const position: Konva.Vector2d | null | undefined = instance
        .getStage()
        .getPointerPosition();

      if (!position) {
        return;
      }

      const { mousePoint } = instance.getMousePointer(position);

      setTemplateOnPosition(
        instance,
        JSON.parse(template.templateData),
        mousePoint,
      );

      const actionHandler: WeaveFrameToolAction | undefined =
        instance.getActionHandler("frameTool");

      if (actionHandler) {
        actionHandler.cleanup();
      }
    }

    instance.getStage().on("pointerclick", handleClickStage);

    return () => {
      instance.getStage().off("pointerclick", handleClickStage);
    };
  }, [instance, isFrameTool, frameTemplate, templates]);

  if (!instance || !isFrameTool) return null;

  const propsDisabled =
    weaveConnectionStatus !== WEAVE_STORE_CONNECTION_STATUS.CONNECTED ||
    frameTemplate !== "none";

  return (
    <PropertySection title="Properties">
      <InputSelect
        label="Template ID"
        value={frameTemplate}
        options={[
          { value: "none", label: "Blank" },
          ...templates.map((template) => ({
            value: template.templateId,
            label: template.name,
          })),
        ]}
        onChange={(value) => {
          setFrameTemplate(value);

          if (value !== "none") {
            const actionHandler: WeaveFrameToolAction | undefined =
              instance.getActionHandler("frameTool");

            if (actionHandler) {
              actionHandler.setTemplateToUse(value);
            }
          }
        }}
      />
      <InputColor
        label="Background"
        value={nodeCreateProps?.frameBackground ?? backgroundColor}
        disabled={propsDisabled}
        onChange={(color) => {
          setBackgroundColor(color);
          instance.updatePropsAction("frameTool", {
            frameBackground: color,
          });
        }}
      />
      <InputSelect
        hideSearch
        label="Orientation"
        value={frameKind}
        disabled={propsDisabled}
        options={[
          { value: "horizontal", label: "Horizontal" },
          { value: "vertical", label: "Vertical" },
        ]}
        onChange={(value) => {
          if (value === "horizontal") {
            setFrameKind("horizontal");
            instance.updatePropsAction("frameTool", {
              frameWidth: 1920,
              frameHeight: 1080,
            });
          }
          if (value === "vertical") {
            setFrameKind("vertical");
            instance.updatePropsAction("frameTool", {
              frameWidth: 1080,
              frameHeight: 1920,
            });
          }
        }}
      />
    </PropertySection>
  );
}
