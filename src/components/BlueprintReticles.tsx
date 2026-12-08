"use client";

import React from "react";

interface HairlineCardProps {
  children: React.ReactNode;
  className?: string;
  active?: boolean;
}

/**
 * Elevated obsidian telemetry surface (#141416) with 1px hairline blueprint
 * borders and 6px x 6px corner crosshair reticle nodes.
 */
export function HairlineCard({
  children,
  className = "",
  active = false,
}: HairlineCardProps) {
  const borderClass = active
    ? "border-[#FF3B6B]/60"
    : "border-white/12";
  const nodeColor = active
    ? "border-[#FF3B6B] bg-[#0D0D0E]"
    : "border-white/35 bg-[#0D0D0E]";

  return (
    <div
      className={`relative bg-[#141416] border ${borderClass} rounded-[2px] ${className}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-[3px] -left-[3px] w-[6px] h-[6px] border ${nodeColor}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-[3px] -right-[3px] w-[6px] h-[6px] border ${nodeColor}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-[3px] -left-[3px] w-[6px] h-[6px] border ${nodeColor}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-[3px] -right-[3px] w-[6px] h-[6px] border ${nodeColor}`}
      />
      {children}
    </div>
  );
}

/**
 * Global 1px vertical guide lines running down the viewport margins
 * so every section aligns to a unified architectural grid.
 */
export function ViewportGuides() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 mx-auto max-w-[1400px] px-4 sm:px-8"
    >
      <div className="h-full w-full border-x border-white/[0.06]" />
    </div>
  );
}
