import * as React from "react";

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "primary" | "secondary" | "success" | "warning" | "danger";
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className = "", variant = "default", ...props }, ref) => {
    const variants = {
      default: "border border-slate-700 bg-slate-800 text-slate-200",
      primary: "border-blue-500/30 bg-blue-500/20 text-blue-400",
      secondary: "border-slate-700 bg-slate-700/30 text-slate-300",
      success: "border-green-500/30 bg-green-500/20 text-green-400",
      warning: "border-yellow-500/30 bg-yellow-500/20 text-yellow-400",
      danger: "border-red-500/30 bg-red-500/20 text-red-400"
    };

    return (
      <span
        ref={ref}
        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${variants[variant]} ${className}`}
        {...props}
      />
    );
  }
);

Badge.displayName = "Badge";

export { Badge };
