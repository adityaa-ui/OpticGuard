"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { HairlineCard } from "@/components/BlueprintReticles";

const ARCHITECTURE_PILLARS = [
  {
    code: "01 // PRIVACY",
    title: "100% ON-DEVICE",
    body: "All landmark extraction and risk scoring run locally in browser memory via WebAssembly. Zero video frames or images ever leave your device.",
  },
  {
    code: "02 // CALIBRATION",
    title: "PERSONALISED BASELINE",
    body: "A 15-second calibration adapts thresholds to your natural blink rate, open-eye aspect ratio, and desk setup.",
  },
  {
    code: "03 // CROSS-DEVICE",
    title: "CROSS-DEVICE ALERTS",
    body: "Installable PWA with native desktop & mobile system notifications, haptic feedback, and battery-aware throttling.",
  },
] as const;

export function ArchitectureRevealSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "center center"],
  });

  const leftTextX = useTransform(scrollYProgress, [0.1, 0.85], [30, -32]);
  const rightTextX = useTransform(scrollYProgress, [0.1, 0.85], [-30, 32]);
  const silhouetteOpacity = useTransform(scrollYProgress, [0.15, 0.75], [0, 1]);
  const silhouetteScale = useTransform(scrollYProgress, [0.15, 0.75], [0.9, 1]);
  const cardTitleY = useTransform(scrollYProgress, [0.3, 0.95], [20, 0]);

  return (
    <section
      id="privacy"
      ref={sectionRef}
      className="relative z-20 bg-[#0D0D0E] border-t border-white/12 py-28 overflow-hidden"
    >
      {/* Faint dark topographic contour lines (#18181B) */}
      <svg
        viewBox="0 0 1440 700"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-80"
        fill="none"
      >
        <path
          d="M-50 180 Q320 90 720 210 T1490 160"
          stroke="#18181B"
          strokeWidth="1.5"
        />
        <path
          d="M-50 260 Q360 160 720 290 T1490 250"
          stroke="#18181B"
          strokeWidth="1.5"
        />
        <path
          d="M-50 350 Q400 240 720 370 T1490 340"
          stroke="#18181B"
          strokeWidth="1.5"
        />
        <path
          d="M-50 450 Q380 340 720 460 T1490 430"
          stroke="#18181B"
          strokeWidth="1.5"
        />
        <circle cx="720" cy="240" r="180" stroke="#18181B" strokeWidth="1.2" />
        <circle cx="720" cy="240" r="260" stroke="#18181B" strokeWidth="1.2" />
      </svg>

      <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-8 space-y-20">
        {/* Silhouette Reveal + Split Display Text */}
        <div className="relative min-h-[260px] flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12 text-center">
          <motion.h2
            style={{ x: leftTextX }}
            className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.03em] uppercase text-white"
          >
            THE OPTICGUARD
          </motion.h2>

          {/* Minimalist Front-Facing Wireframe Head/Eye-Gaze Silhouette */}
          <motion.div
            style={{ opacity: silhouetteOpacity, scale: silhouetteScale }}
            className="shrink-0"
          >
            <svg viewBox="0 0 180 200" className="w-36 sm:w-44 text-white" fill="none">
              <path
                d="M90 18 C52 18 32 48 32 88 C32 135 58 176 90 182 C122 176 148 135 148 88 C148 48 128 18 90 18 Z"
                stroke="currentColor"
                strokeOpacity="0.45"
                strokeWidth="1.2"
              />
              {/* Eye-gaze horizontal vector */}
              <line
                x1="20"
                y1="86"
                x2="160"
                y2="86"
                stroke="currentColor"
                strokeOpacity="0.2"
                strokeDasharray="3 3"
              />
              <line
                x1="90"
                y1="10"
                x2="90"
                y2="190"
                stroke="currentColor"
                strokeOpacity="0.2"
                strokeDasharray="3 3"
              />
              {/* Left & Right eye reticles */}
              <ellipse cx="64" cy="86" rx="14" ry="7" stroke="#FF3B6B" strokeWidth="1.4" />
              <ellipse cx="116" cy="86" rx="14" ry="7" stroke="#FF3B6B" strokeWidth="1.4" />
              <circle cx="64" cy="86" r="2.5" fill="#FF3B6B" />
              <circle cx="116" cy="86" r="2.5" fill="#FF3B6B" />
            </svg>
          </motion.div>

          <motion.h2
            style={{ x: rightTextX }}
            className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.03em] uppercase text-white"
          >
            ARCHITECTURE
          </motion.h2>
        </div>

        {/* 3-Column Crosshair Blueprint Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border border-white/12">
          {ARCHITECTURE_PILLARS.map((pillar, idx) => (
            <HairlineCard
              key={pillar.code}
              className={`p-8 rounded-none border-0 ${
                idx < 2 ? "md:border-r md:border-white/12" : ""
              } ${idx > 0 ? "border-t md:border-t-0 border-white/12" : ""}`}
            >
              <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#FF3B6B]">
                {pillar.code}
              </span>
              <motion.h3
                style={{ y: cardTitleY }}
                className="mt-4 font-mono text-base font-semibold tracking-[0.1em] uppercase text-white"
              >
                {pillar.title}
              </motion.h3>
              <p className="mt-3 text-sm leading-relaxed text-white/65">
                {pillar.body}
              </p>
            </HairlineCard>
          ))}
        </div>
      </div>
    </section>
  );
}
