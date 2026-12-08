"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function ClosingCtaSection() {
  return (
    <section className="relative z-20 min-h-[70vh] flex items-center justify-center overflow-hidden bg-atmospheric-sky border-t border-white/12">
      <div className="absolute inset-0 bg-canvas-grain pointer-events-none" />
      <div className="absolute inset-0 bg-blueprint-grid opacity-45 pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto px-6 py-24 text-center space-y-8">
        <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-white/85">
          ZERO SERVERS • ZERO LATENCY • 100% BROWSER MEMORY
        </p>
        <h2 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-[-0.03em] leading-[1.02] text-white">
          Built for focus.
          <br />
          Ready to protect.
        </h2>
        <div className="pt-2">
          <Link
            href="/monitor"
            className="inline-flex items-center gap-2.5 px-7 py-4 bg-[#0D0D0E] text-white hover:bg-black border border-white/25 rounded-[2px] font-mono text-xs font-semibold tracking-[0.14em] uppercase transition-transform duration-200 hover:-translate-y-0.5"
          >
            <span>LAUNCH LIVE MONITOR</span>
            <ArrowUpRight className="w-4 h-4 text-[#FF3B6B]" />
          </Link>
        </div>
      </div>
    </section>
  );
}
