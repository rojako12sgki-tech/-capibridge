import React from "react";

export function BrandLogo({ size = 32 }: { size?: number }) {
  return (
    <div className="relative flex items-center justify-center transition-all duration-300 group-hover:drop-shadow-[0_0_14px_rgba(0,240,255,0.6)]">
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="cyberShield" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00F0FF" />
            <stop offset="50%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
          <linearGradient id="corePillar" x1="24" y1="10" x2="24" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
        </defs>

        {/* Outer Hex-Shield Armour */}
        <path
          d="M6 15L24 4L42 15V33L24 44L6 33V15Z"
          stroke="url(#cyberShield)"
          strokeWidth="3"
          fill="#060A12"
          strokeLinejoin="round"
        />

        {/* Angular High-Energy Bridge Reactor */}
        <path
          d="M16 18L24 13L32 18V30L24 35L16 30V18Z"
          fill="url(#corePillar)"
          opacity="0.9"
        />

        {/* Vertical Pulse Spine */}
        <path d="M24 13V35" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />

        {/* Kinetic Nodes */}
        <circle cx="24" cy="13" r="2.5" fill="#00F0FF" />
        <circle cx="24" cy="35" r="2.5" fill="#C084FC" />
        <path d="M10 24H17M31 24H38" stroke="#00F0FF" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}
