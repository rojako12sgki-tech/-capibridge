import type { ReactNode } from "react";

interface AlertProps {
  children: ReactNode;
  variant?: "info" | "success" | "warning" | "error";
}

export function Alert({ children, variant = "info" }: AlertProps) {
  const variants = {
    info: "border-blue-800 bg-blue-950/40 text-blue-200",
    success: "border-green-800 bg-green-950/40 text-green-200",
    warning: "border-yellow-800 bg-yellow-950/40 text-yellow-200",
    error: "border-red-800 bg-red-950/40 text-red-200"
  };

  return (
    <div className={`rounded-lg border px-4 py-3 text-sm ${variants[variant]}`}>
      {children}
    </div>
  );
}
