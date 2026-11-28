import React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "success" | "outline";
  pulsing?: boolean;
}

export function Badge({
  className,
  variant = "default",
  pulsing = false,
  children,
  ...props
}: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full transition-all duration-300",
        variant === "default" && "bg-blue-500/10 text-blue-500 border border-blue-500/20",
        variant === "success" && "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20",
        variant === "outline" && "border border-neutral-700 text-neutral-300 bg-neutral-900/40 backdrop-blur-sm",
        className
      )}
      {...props}
    >
      {pulsing && (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
        </span>
      )}
      {children}
    </div>
  );
}
