// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { useNavigate } from "@tanstack/react-router";
import * as ScrollArea from "@radix-ui/react-scroll-area";
import { cn } from "@/lib/utils";
import {
  imageUrl,
  useStandaloneImages,
} from "../../hooks/use-standalone-images";

/**
 * The images of the room as a contact sheet: two to a row, each with its frame
 * number under it. The open one has a crop-mark ring that snaps in around it. The
 * pictures are never covered or moved.
 */
export const ImagesPanel = ({ current }: Readonly<{ current?: string }>) => {
  const navigate = useNavigate();
  const { images, roomId } = useStandaloneImages();

  return (
    <ScrollArea.Root className="h-full w-full overflow-hidden">
      <ScrollArea.Viewport className="h-full">
        {images.length === 0 && (
          <div className="mx-[12px] my-3 flex flex-col items-center gap-1 border-[0.5px] border-dashed border-[#c9c9c9] px-3 py-6 text-center">
            <span className="font-inter text-xs text-[#1a1a1a]">
              Nothing to look at yet
            </span>
            <span className="font-inter text-[11px] text-[#757575]">
              Upload an image and it will show up here.
            </span>
          </div>
        )}
        <ul className="grid grid-cols-2 gap-x-[10px] gap-y-[14px] p-[12px]">
          {images.map((image, index) => {
            const active = image === current;
            const number = String(index + 1).padStart(2, "0");
            return (
              <li key={image}>
                <button
                  type="button"
                  aria-label={`Image ${index + 1}`}
                  aria-current={active ? "page" : undefined}
                  onClick={() => {
                    if (!active) {
                      navigate({
                        to: "/use-cases/design-review/$instanceId/{-$imageId}",
                        params: { instanceId: roomId ?? "", imageId: image },
                      });
                    }
                  }}
                  className="group block w-full cursor-pointer text-left outline-none"
                >
                  <span
                    className={cn(
                      "room-thumb-shimmer relative block aspect-[4/3] border-[0.5px] transition-colors duration-200",
                      active
                        ? "border-[#0d99ff]"
                        : "border-[#c9c9c9] group-hover:border-black group-focus-visible:border-black",
                    )}
                  >
                    <img
                      src={imageUrl(roomId ?? "", image)}
                      alt=""
                      className="absolute inset-0 h-full w-full bg-white object-cover"
                    />
                    {active && (
                      <span
                        aria-hidden
                        className="crop-ring pointer-events-none absolute -inset-[5px] border-[1.5px] border-[#0d99ff]"
                      />
                    )}
                    <span className="absolute inset-0 group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-black" />
                  </span>
                  <span className="mt-[7px] flex items-center justify-between font-inter text-[11px] tabular-nums text-[#757575] transition-colors duration-200 group-hover:text-[#1a1a1a] motion-reduce:transition-none">
                    <span className={active ? "text-[#1a1a1a]" : undefined}>
                      {number}
                    </span>
                    {active && (
                      <span className="font-medium text-[#0d99ff]">Open</span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar orientation="vertical" />
    </ScrollArea.Root>
  );
};
