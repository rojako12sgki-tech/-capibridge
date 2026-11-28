import React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "glow" | "default" | "danger";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 active:scale-95 disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none",
          // Sizes
          size === "sm" && "text-xs px-3 py-1.5 gap-1.5",
          size === "md" && "text-sm px-4 py-2 gap-2",
          size === "lg" && "text-base px-6 py-3 gap-2.5 shadow-lg",
          // Variants
          (variant === "primary" || variant === "default") && "bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-500/25 border border-blue-400/30",
          variant === "secondary" && "bg-neutral-800 hover:bg-neutral-700 text-neutral-100 border border-neutral-700/60",
          variant === "outline" && "border border-neutral-700 hover:border-neutral-500 text-neutral-300 hover:text-white bg-transparent",
          variant === "ghost" && "text-neutral-400 hover:text-white hover:bg-neutral-800/50",
          variant === "glow" && "relative text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-[0_0_20px_rgba(37,99,235,0.4)] border border-blue-400/40",
          variant === "danger" && "bg-red-600 hover:bg-red-500 text-white border border-red-500/30 shadow-md shadow-red-500/20",
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";