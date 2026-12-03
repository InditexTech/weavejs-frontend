// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import Color from "color";
import { PipetteIcon } from "lucide-react";
import { Slider } from "radix-ui";
import {
  type ComponentProps,
  createContext,
  type HTMLAttributes,
  memo,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface ColorPickerContextValue {
  value?: string;
  onChange?: (value: string) => void;
  hue: number;
  saturation: number;
  lightness: number;
  alpha: number;
  mode: string;
  setHue: (hue: number) => void;
  setSaturation: (saturation: number) => void;
  setLightness: (lightness: number) => void;
  setAlpha: (alpha: number) => void;
  setMode: (mode: string) => void;
}

const ColorPickerContext = createContext<ColorPickerContextValue | undefined>(
  undefined,
);

export const useColorPicker = () => {
  const context = useContext(ColorPickerContext);

  if (!context) {
    throw new Error("useColorPicker must be used within a ColorPickerProvider");
  }

  return context;
};

export type ColorPickerProps = HTMLAttributes<HTMLDivElement> & {
  value?: string;
  defaultValue?: Parameters<typeof Color>[0];
  onChange?: (value: string) => void;
};

export const ColorPicker = ({
  value,
  defaultValue = "#000000",
  onChange,
  className,
  ...props
}: ColorPickerProps) => {
  const selectedColor = Color(value);
  const defaultColor = Color(defaultValue);

  const [hue, setHue] = useState(
    selectedColor.hue() || defaultColor.hue() || 0,
  );
  const [saturation, setSaturation] = useState(
    selectedColor.saturationl() || defaultColor.saturationl() || 100,
  );
  const [lightness, setLightness] = useState(
    selectedColor.lightness() || defaultColor.lightness() || 50,
  );
  const [alpha, setAlpha] = useState(
    selectedColor.alpha() * 100 || defaultColor.alpha() * 100,
  );
  const [mode, setMode] = useState("hex");

  // Update color when controlled value changes
  useEffect(() => {
    if (value) {
      const color = Color.rgb(value).hsl().object();
      const colorAlpha = Color.rgb(value).alpha() * 100;

      setHue(color.h);
      setSaturation(color.s);
      setLightness(color.l);
      setAlpha(colorAlpha);
    }
  }, [value, setHue, setSaturation, setLightness, setAlpha]);

  return (
    <ColorPickerContext.Provider
      value={{
        onChange,
        hue,
        saturation,
        lightness,
        alpha,
        mode,
        setHue,
        setSaturation,
        setLightness,
        setAlpha,
        setMode,
      }}
    >
      <div
        className={cn("flex size-full flex-col gap-4", className)}
        {...props}
      />
    </ColorPickerContext.Provider>
  );
};

export type ColorPickerSelectionProps = HTMLAttributes<HTMLDivElement> & {
  value?: string;
};

export const ColorPickerSelection = memo(
  ({ className, ...props }: ColorPickerSelectionProps) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [positionX, setPositionX] = useState(0);
    const [positionY, setPositionY] = useState(0);
    const {
      hue,
      saturation,
      lightness,
      alpha,
      setSaturation,
      setLightness,
      onChange,
    } = useColorPicker();

    const backgroundGradient = useMemo(() => {
      return `linear-gradient(0deg, rgba(0,0,0,1), rgba(0,0,0,0)),
            linear-gradient(90deg, rgba(255,255,255,1), rgba(255,255,255,0)),
            hsl(${hue}, 100%, 50%)`;
    }, [hue]);

    // Update color when controlled value changes
    useEffect(() => {
      if (saturation === 0 && lightness === 0) {
        setPositionX(0);
        setPositionY(1);
        return;
      }

      if (saturation === 0 && lightness === 100) {
        setPositionX(0);
        setPositionY(0);
        return;
      }

      if (saturation === 100 && lightness === 0) {
        setPositionX(0);
        setPositionY(1);
        return;
      }

      if (saturation === 100 && lightness === 100) {
        setPositionX(0);
        setPositionY(0);
        return;
      }

      const x = saturation === 0 ? 0 : saturation / 100;
      const topLightness = x < 0.01 ? 100 : 50 + 50 * (1 - x);
      const y = Math.max(0, 1 - lightness / topLightness);

      if (hue === 0 && saturation === 0 && lightness + topLightness === 100) {
        setPositionX(0);
        setPositionY(1);
        return;
      }
      if (saturation === 100 && lightness - topLightness === 0) {
        setPositionX(1);
        setPositionY(0);
        return;
      }

      setPositionX(x);
      setPositionY(y);
    }, [hue, saturation, lightness]);

    const handlePointerMove = useCallback(
      (event: PointerEvent) => {
        if (!containerRef.current) {
          return;
        }
        const rect = containerRef.current.getBoundingClientRect();
        const x = Math.max(
          0,
          Math.min(1, (event.clientX - rect.left) / rect.width),
        );
        const y = Math.max(
          0,
          Math.min(1, (event.clientY - rect.top) / rect.height),
        );
        setPositionX(x);
        setPositionY(y);
        setSaturation(x * 100);
        const topLightness = x < 0.01 ? 100 : 50 + 50 * (1 - x);
        const lightness = topLightness * (1 - y);

        setLightness(lightness);

        const newColor = Color.hsl(hue, x * 100, lightness).alpha(alpha / 100);
        onChange?.(newColor.hexa());
      },
      [hue, alpha, setSaturation, setLightness, onChange],
    );

    useEffect(() => {
      const handlePointerUp = () => setIsDragging(false);

      if (isDragging) {
        window.addEventListener("pointermove", handlePointerMove);
        window.addEventListener("pointerup", handlePointerUp);
      }

      return () => {
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerup", handlePointerUp);
      };
    }, [isDragging, handlePointerMove]);

    return (
      <div
        className={cn(
          "relative size-full cursor-crosshair rounded-none",
          className,
        )}
        onPointerDown={(e) => {
          e.preventDefault();
          setIsDragging(true);
          handlePointerMove(e.nativeEvent);
        }}
        ref={containerRef}
        style={{
          background: backgroundGradient,
        }}
        {...props}
      >
        <div
          className="-translate-x-1/2 -translate-y-1/2 pointer-events-none absolute h-4 w-4 rounded-full border-2 border-white"
          style={{
            left: `${positionX * 100}%`,
            top: `${positionY * 100}%`,
            boxShadow: "0 0 0 1px rgba(0,0,0,0.5)",
          }}
        />
      </div>
    );
  },
);

ColorPickerSelection.displayName = "ColorPickerSelection";

export type ColorPickerHueProps = ComponentProps<typeof Slider.Root>;

export const ColorPickerHue = ({
  className,
  ...props
}: ColorPickerHueProps) => {
  const { hue, saturation, lightness, alpha, onChange, setHue } =
    useColorPicker();

  return (
    <Slider.Root
      className={cn("relative flex h-4 w-full touch-none", className)}
      max={360}
      onValueChange={([hue]) => {
        setHue(hue);
        const newColor = Color.hsl(hue, saturation, lightness).alpha(
          alpha / 100,
        );
        onChange?.(newColor.hexa());
      }}
      step={1}
      value={[hue]}
      {...props}
    >
      <Slider.Track className="relative my-0.5 h-3 w-full grow rounded-full ring-1 ring-inset ring-white/20 bg-[linear-gradient(90deg,#FF0000,#FFFF00,#00FF00,#00FFFF,#0000FF,#FF00FF,#FF0000)]">
        <Slider.Range className="absolute h-full" />
      </Slider.Track>
      <Slider.Thumb className="block h-4 w-4 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.5),0_1px_3px_rgba(0,0,0,0.4)] transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d99ff] disabled:pointer-events-none disabled:opacity-50" />
    </Slider.Root>
  );
};

export type ColorPickerAlphaProps = ComponentProps<typeof Slider.Root>;

export const ColorPickerAlpha = ({
  className,
  ...props
}: ColorPickerAlphaProps) => {
  const { hue, saturation, lightness, alpha, onChange, setAlpha } =
    useColorPicker();

  return (
    <Slider.Root
      className={cn("relative flex h-4 w-full touch-none", className)}
      max={100}
      onValueChange={([alpha]) => {
        setAlpha(alpha);
        const newColor = Color.hsl(hue, saturation, lightness).alpha(
          alpha / 100,
        );
        onChange?.(newColor.hexa());
      }}
      step={1}
      value={[alpha]}
      {...props}
    >
      <Slider.Track
        className="relative my-0.5 h-3 w-full grow overflow-hidden rounded-full ring-1 ring-inset ring-white/20"
        style={{
          backgroundColor: "#fff",
          backgroundImage:
            "conic-gradient(#9a9a9a 25%, #fff 0 50%, #9a9a9a 0 75%, #fff 0)",
          backgroundSize: "8px 8px",
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(90deg, hsla(${hue}, ${saturation}%, ${lightness}%, 0), hsl(${hue}, ${saturation}%, ${lightness}%))`,
          }}
        />
        <Slider.Range className="absolute h-full bg-transparent" />
      </Slider.Track>
      <Slider.Thumb className="block h-4 w-4 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.5),0_1px_3px_rgba(0,0,0,0.4)] transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d99ff] disabled:pointer-events-none disabled:opacity-50" />
    </Slider.Root>
  );
};

const FIELD =
  "h-7 rounded-none border border-transparent bg-white/10 px-2 !text-[12px] font-inter font-normal text-white shadow-none transition-colors hover:border-white/25 focus-visible:!border-[#0d99ff] focus-visible:bg-white/10 focus-visible:!ring-0";

export type ColorPickerEyeDropperProps = ComponentProps<typeof Button>;

export const ColorPickerEyeDropper = ({
  className,
  ...props
}: ColorPickerEyeDropperProps) => {
  const { setHue, setSaturation, setLightness, setAlpha, onChange } =
    useColorPicker();

  const handleEyeDropper = async () => {
    try {
      // @ts-expect-error - EyeDropper API is experimental
      const eyeDropper = new EyeDropper();
      const result = await eyeDropper.open();
      const color = Color(result.sRGBHex);
      const [h, s, l] = color.hsl().array();

      setHue(h);
      setSaturation(s);
      setLightness(l);
      setAlpha(100);

      const newColor = Color.hsl(h, s, l).alpha(1);
      onChange?.(newColor.hexa());
    } catch (error) {
      console.error("EyeDropper failed:", error);
    }
  };

  return (
    <Button
      className={cn(
        "size-7 shrink-0 rounded-none border border-transparent bg-white/10 text-white shadow-none transition-colors hover:border-white/25 hover:bg-white/10 hover:text-white focus-visible:!border-[#0d99ff] focus-visible:!ring-0",
        className,
      )}
      onPointerDown={handleEyeDropper}
      onClick={handleEyeDropper}
      size="icon"
      variant="outline"
      type="button"
      {...props}
    >
      <PipetteIcon size={16} />
    </Button>
  );
};

export type ColorPickerOutputProps = ComponentProps<typeof SelectTrigger>;

const formats = ["hex", "rgb", "css", "hsl"];

export const ColorPickerOutput = ({
  className,
  ...props
}: ColorPickerOutputProps) => {
  const { mode, setMode } = useColorPicker();

  return (
    <Select onValueChange={setMode} value={mode}>
      <SelectTrigger
        className={cn(
          "w-[4.25rem] shrink-0 gap-1 rounded-none border border-transparent bg-white/10 px-2 py-0 !text-[12px] font-normal text-white font-inter shadow-none transition-colors hover:border-white/25 hover:bg-white/10 dark:bg-white/10 dark:hover:bg-white/10 data-[size=default]:h-7 data-[state=open]:border-[#0d99ff] [&_svg]:!size-3.5 [&_svg]:!text-white/60 focus-visible:!border-[#0d99ff] focus-visible:!ring-0",
          className,
        )}
        {...props}
      >
        <SelectValue placeholder="Mode" />
      </SelectTrigger>
      <SelectContent
        position="popper"
        className="min-w-[4.25rem] rounded-none border-0 bg-[#1e1e1e] text-white [&_[data-radix-select-viewport]]:p-1"
      >
        {formats.map((format) => (
          <SelectItem
            className="h-7 rounded-none px-2 font-inter text-[12px] text-white focus:bg-white/10 focus:text-white"
            key={format}
            value={format}
          >
            {format.toUpperCase()}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

type PercentageInputProps = Omit<ComponentProps<typeof Input>, "value"> & {
  value: number;
};

// Editable alpha (0-100). Commits on Enter / blur.
const PercentageInput = ({
  className,
  value,
  ...props
}: PercentageInputProps) => {
  const { hue, saturation, lightness, setAlpha, onChange } = useColorPicker();
  const rounded = String(Math.round(value));
  const [draft, setDraft] = useState(rounded);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setDraft(rounded);
  }, [rounded, focused]);

  const commit = () => {
    const n = Number.parseFloat(draft);
    if (Number.isNaN(n)) {
      setDraft(rounded);
      return;
    }
    const next = Math.min(100, Math.max(0, n));
    setAlpha(next);
    onChange?.(Color.hsl(hue, saturation, lightness, next / 100).hexa());
  };

  return (
    <div className="relative">
      <Input
        type="text"
        inputMode="numeric"
        {...props}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onFocus={() => {
          setFocused(true);
          window.weaveOnFieldFocus = true;
        }}
        onBlur={() => {
          setFocused(false);
          window.weaveOnFieldFocus = false;
          commit();
        }}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === "Enter") {
            e.preventDefault();
            (e.target as HTMLInputElement).blur();
          }
        }}
        className={cn(FIELD, "w-[3.5rem] pr-5 tabular-nums", className)}
      />
      <span className="-translate-y-1/2 absolute top-1/2 right-2 text-white/50 text-[12px]">
        %
      </span>
    </div>
  );
};

export type ColorPickerFormatProps = HTMLAttributes<HTMLDivElement>;

const HEX_RE = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

const EditableHexInput = ({ hex }: { hex: string }) => {
  const { setHue, setSaturation, setLightness, setAlpha, onChange } =
    useColorPicker();
  const [draft, setDraft] = useState(hex);
  const [focused, setFocused] = useState(false);
  const [invalid, setInvalid] = useState(false);

  useEffect(() => {
    if (!focused) setDraft(hex);
  }, [hex, focused]);

  const commit = () => {
    let v = draft.trim();
    if (v !== "" && !v.startsWith("#")) v = `#${v}`;
    if (!HEX_RE.test(v)) {
      setInvalid(true);
      setDraft(hex);
      return;
    }
    setInvalid(false);
    const color = Color(v);
    const [h, s, l] = color.hsl().array();
    setHue(h);
    setSaturation(s);
    setLightness(l);
    setAlpha(color.alpha() * 100);
    onChange?.(color.hexa());
  };

  return (
    <Input
      className={cn(FIELD, { "!border-red-500": invalid })}
      type="text"
      value={draft}
      onChange={(e) => {
        setDraft(e.target.value);
        setInvalid(false);
      }}
      onFocus={() => {
        setFocused(true);
        window.weaveOnFieldFocus = true;
      }}
      onBlur={() => {
        setFocused(false);
        window.weaveOnFieldFocus = false;
        commit();
      }}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "Enter") {
          e.preventDefault();
          (e.target as HTMLInputElement).blur();
        }
      }}
    />
  );
};

export const ColorPickerFormat = ({
  className,
  ...props
}: ColorPickerFormatProps) => {
  const { hue, saturation, lightness, alpha, mode } = useColorPicker();
  const color = Color.hsl(hue, saturation, lightness, alpha / 100);

  if (mode === "hex") {
    const hex = color.hex();

    return (
      <div
        className={cn(
          "relative flex w-full items-center gap-1 font-inter",
          className,
        )}
        {...props}
      >
        <EditableHexInput hex={hex} />
        <PercentageInput value={alpha} />
      </div>
    );
  }

  if (mode === "rgb") {
    const rgb = color
      .rgb()
      .array()
      .map((value) => Math.round(value));

    return (
      <div
        className={cn("flex items-center gap-1 font-inter", className)}
        {...props}
      >
        {rgb.map((value, index) => (
          <Input
            className={cn(FIELD, "min-w-0 flex-1 tabular-nums")}
            key={index}
            readOnly
            type="text"
            value={value}
          />
        ))}
        <PercentageInput value={alpha} />
      </div>
    );
  }

  if (mode === "css") {
    const rgb = color
      .rgb()
      .array()
      .map((value) => Math.round(value));

    return (
      <div className={cn("w-full font-inter", className)} {...props}>
        <Input
          className={cn(FIELD, "w-full")}
          readOnly
          type="text"
          value={`rgba(${rgb.join(", ")}, ${alpha}%)`}
          {...props}
        />
      </div>
    );
  }

  if (mode === "hsl") {
    const hsl = color
      .hsl()
      .array()
      .map((value) => Math.round(value));

    return (
      <div
        className={cn("flex items-center gap-1 font-inter", className)}
        {...props}
      >
        {hsl.map((value, index) => (
          <Input
            className={cn(FIELD, "min-w-0 flex-1 tabular-nums")}
            key={index}
            readOnly
            type="text"
            value={value}
          />
        ))}
        <PercentageInput value={alpha} />
      </div>
    );
  }

  return null;
};
