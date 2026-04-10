import Image from "next/image";

import { cn } from "@/lib/utils";

type AvatarProps = {
  src?: string | null;
  alt: string;
  size?: number;
  className?: string;
  mode?: "auto" | "image" | "letter";
};

export function Avatar({ src, alt, size = 36, className, mode = "auto" }: AvatarProps) {
  const sizeClassMap: Record<number, string> = {
    24: "h-6 w-6",
    32: "h-8 w-8",
    36: "h-9 w-9",
    56: "h-14 w-14",
  };

  const textSizeClassMap: Record<number, string> = {
    24: "text-[10px]",
    32: "text-xs",
    36: "text-sm",
    56: "text-lg",
  };

  const sizeClass = sizeClassMap[size] ?? "h-9 w-9";
  const textSizeClass = textSizeClassMap[size] ?? "text-sm";
  const initial = alt.trim().charAt(0).toUpperCase() || "U";

  const shouldUseImage =
    mode === "image" ? true : mode === "letter" ? false : Boolean(src && src.length > 0);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-full border border-zinc-200 bg-white",
        sizeClass,
        className,
      )}
    >
      {shouldUseImage ? (
        <Image
          src={src as string}
          alt={alt}
          fill
          sizes={`${size}px`}
          className="object-cover"
        />
      ) : (
        <span
          className={cn(
            "flex h-full w-full items-center justify-center bg-zinc-100 font-mono font-semibold text-zinc-700",
            textSizeClass,
          )}
          aria-hidden="true"
        >
          {initial}
        </span>
      )}
    </div>
  );
}
