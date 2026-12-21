import * as React from "react";
import { cn } from "@/lib/utils";

interface ChillChatLogoProps {
  className?: string;
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
  wordmarkClassName?: string;
}

/**
 * ChillChat brand mark (two interlocking "C" speech bubbles) + optional wordmark.
 */
export function ChillChatLogo({
  className,
  showWordmark = true,
  size = "md",
  wordmarkClassName,
}: ChillChatLogoProps) {
  const iconSizes = {
    sm: "h-4 w-auto",
    md: "h-5 w-auto",
    lg: "h-6 w-auto",
  };

  const textSizes = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg",
  };

  return (
    <span className={cn("inline-flex items-center gap-2 select-none", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/chillchat-logo.png"
        alt={showWordmark ? "" : "ChillChat"}
        width={354}
        height={226}
        className={cn("shrink-0 object-contain", iconSizes[size])}
      />

      {showWordmark && (
        <span
          className={cn(
            "font-display font-bold tracking-tight text-foreground",
            textSizes[size],
            wordmarkClassName
          )}
        >
          ChillChat
        </span>
      )}
    </span>
  );
}
