"use client";

import React from "react";
import Link from "next/link";

export function ArchitecturalFooter() {
  return (
    <footer className="relative z-20 bg-[#0D0D0E] border-t border-white/12">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Column 1: Emblem & Brand */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <svg viewBox="0 0 28 28" className="w-5 h-5 text-white" fill="none">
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
            <span className="font-sans text-sm font-bold tracking-[0.08em] uppercase">
              OPTICGUARD
            </span>
          </div>
          <p className="font-mono text-[11px] leading-relaxed text-white/50 uppercase tracking-[0.06em]">
            ON-DEVICE BIOMETRIC EYE STRAIN RISK MONITOR • ZERO VIDEO TRANSMITTED
          </p>
        </div>

        {/* Column 2: NAVIGATION */}
        <div>
          <h4 className="font-mono text-[11px] tracking-[0.14em] uppercase text-white/40 mb-4">
            NAVIGATION
          </h4>
          <ul className="space-y-2.5 font-mono text-[12px] tracking-[0.08em] uppercase">
            {[
              { label: "HOME OVERVIEW", href: "/" },
              { label: "PIPELINE ARCHITECTURE", href: "/#process" },
              { label: "CLINICAL SCIENCE", href: "/#science" },
              { label: "LIVE MONITOR", href: "/monitor" },
            ].map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className="inline-block text-white/75 hover:text-white relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1px] after:w-0 after:bg-[#FF3B6B] hover:after:w-full after:transition-all after:duration-300"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3: FEATURES */}
        <div>
          <h4 className="font-mono text-[11px] tracking-[0.14em] uppercase text-white/40 mb-4">
            FEATURES
          </h4>
          <ul className="space-y-2.5 font-mono text-[12px] tracking-[0.08em] uppercase text-white/70">
            <li>BLINK COMPLETENESS (EAR)</li>
            <li>PROLONGED CLOSURE FATIGUE</li>
            <li>HEAD PITCH &amp; DISTANCE</li>
            <li>20-20-20 ADAPTIVE RESET</li>
          </ul>
        </div>

        {/* Column 4: WELLNESS NOTICE */}
        <div>
          <h4 className="font-mono text-[11px] tracking-[0.14em] uppercase text-white/40 mb-4">
            WELLNESS NOTICE
          </h4>
          <p className="text-xs leading-relaxed text-white/60">
            OpticGuard is a preventive visual wellness and ergonomic aid—not a
            medical diagnostic device. All computer vision inference runs strictly
            in browser memory via WebAssembly.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 font-mono text-[11px] tracking-[0.1em] uppercase text-white/40">
          <span>© 2026 OPTICGUARD BIOMETRIC SYSTEMS</span>
          <span>LOCAL WASM INFERENCE • 0 FRAMES STORED</span>
        </div>
      </div>
    </footer>
  );
}
