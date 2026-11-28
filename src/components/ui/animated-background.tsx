import React from "react";

export function AnimatedBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Radial Gradient Glows */}
      <div className="absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-blue-500/15 blur-[128px] animate-pulse" />
      <div className="absolute top-1/3 -right-40 h-[600px] w-[600px] rounded-full bg-indigo-500/10 blur-[140px]" />
      <div className="absolute -bottom-40 left-1/3 h-[500px] w-[500px] rounded-full bg-purple-500/15 blur-[128px]" />

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
    </div>
  );
}
