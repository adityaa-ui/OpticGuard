"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface ArchitecturalHeaderProps {
  variant?: "landing" | "monitor";
  onCalibrate?: () => void;
  onExportReport?: () => void;
}

const NAV_TABS = [
  { label: "PROCESS", href: "/#process" },
  { label: "SCIENCE", href: "/#science" },
  { label: "TRENDS", href: "/monitor#trends" },
  { label: "PRIVACY", href: "/#privacy" },
] as const;

export function ArchitecturalHeader({
  variant = "landing",
  onCalibrate,
  onExportReport,
}: ArchitecturalHeaderProps) {
  return (
    <header className="fixed top-0 inset-x-0 z-40 h-16 border-b border-white/12 bg-[#0D0D0E]/85 backdrop-blur-md">
      <div className="max-w-[1400px] mx-auto h-full px-4 sm:px-8 flex items-center justify-between gap-4">
        {/* Left: Aperture Emblem + Wordmark + Monospace Tabs */}
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 group focus:outline-none"
          >
            {/* Geometric Aperture / Eye Emblem */}
            <svg
              viewBox="0 0 28 28"
              className="w-6 h-6 text-white transition-transform duration-300 group-hover:rotate-45"
              fill="none"
            >
              <rect
                x="1"
                y="1"
                width="26"
                height="26"
                stroke="currentColor"
                strokeOpacity="0.35"
                strokeWidth="1"
              />
              <path
                d="M4 14C6.8 9.5 10.2 7.5 14 7.5C17.8 7.5 21.2 9.5 24 14C21.2 18.5 17.8 20.5 14 20.5C10.2 20.5 6.8 18.5 4 14Z"
                stroke="currentColor"
                strokeWidth="1.3"
              />
              <circle cx="14" cy="14" r="2.8" fill="#FF3B6B" />
            </svg>
            <span className="font-sans text-sm font-bold tracking-[0.08em] uppercase text-white">
              OPTICGUARD
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1.5">
            {NAV_TABS.map((tab) => (
              <Link
                key={tab.label}
                href={tab.href}
                className="px-2.5 py-1 border border-white/12 rounded-[2px] font-mono text-[11px] tracking-[0.12em] uppercase text-white/70 hover:text-white hover:border-white/40 hover:bg-white/[0.04] transition-colors"
              >
                {tab.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Right: Primary Rectangular Action */}
        <div className="flex items-center gap-2">
          {variant === "landing" ? (
            <Link
              href="/monitor"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-[#0D0D0E] hover:bg-white/90 rounded-[2px] font-mono text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors"
            >
              <span>LAUNCH MONITOR</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <>
              {onCalibrate && (
                <button
                  type="button"
                  onClick={onCalibrate}
                  className="px-3.5 py-2 border border-white/25 bg-transparent text-white hover:border-white/60 hover:bg-white/[0.05] rounded-[2px] font-mono text-[11px] font-medium tracking-[0.12em] uppercase transition-colors cursor-pointer"
                >
                  CALIBRATE BASELINE
                </button>
              )}
              {onExportReport && (
                <button
                  type="button"
                  onClick={onExportReport}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white text-[#0D0D0E] hover:bg-white/90 rounded-[2px] font-mono text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors cursor-pointer"
                >
                  <span>EXPORT REPORT</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
}
