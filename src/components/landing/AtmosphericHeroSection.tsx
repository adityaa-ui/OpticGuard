"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform, useSpring } from "framer-motion";

const DISPERSE_TITLE = "REAL-TIME PROTECTION FOR YOUR EYES";

function seededVector(index: number): { x: number; y: number; rot: number } {
  // Deterministic outward dispersion vectors so SSR & client match 100%
  const angle = ((index * 137.5) % 360) * (Math.PI / 180);
  const dist = 90 + ((index * 29) % 140);
  return {
    x: Math.round(Math.cos(angle) * dist),
    y: Math.round(Math.sin(angle) * dist * 0.75),
    rot: ((index % 7) - 3) * 8,
  };
}

function DispersingChar({
  char,
  index,
  progress,
  scaleFactor,
}: {
  char: string;
  index: number;
  progress: ReturnType<typeof useSpring>;
  scaleFactor: number;
}) {
  const vec = seededVector(index);
  const x = useTransform(progress, [0.46, 0.92], [0, Math.round(vec.x * scaleFactor)]);
  const y = useTransform(progress, [0.46, 0.92], [0, Math.round(vec.y * scaleFactor)]);
  const rotate = useTransform(progress, [0.46, 0.92], [0, vec.rot]);
  const opacity = useTransform(progress, [0.46, 0.85], [1, 0]);

  if (char === " ") {
    return <span className="inline-block w-[0.28em]">&nbsp;</span>;
  }

  return (
    <motion.span
      style={{ x, y, rotate, opacity }}
      className="inline-block will-change-transform"
    >
      {char}
    </motion.span>
  );
}

export function AtmosphericHeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [isMobileViewport, setIsMobileViewport] = useState(false);

  useEffect(() => {
    setIsMobileViewport(window.innerWidth < 640);
  }, []);

  const dispersionScale = prefersReducedMotion ? 0 : isMobileViewport ? 0.42 : 1;
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });

  // Phase 1: Split quadrants fade & drift inward
  const splitOpacity = useTransform(smoothProgress, [0, 0.28], [1, 0]);
  const upperLeftX = useTransform(smoothProgress, [0, 0.3], [0, 60]);
  const lowerRightX = useTransform(smoothProgress, [0, 0.3], [0, -60]);

  // Phase 2: Centered focal lockup fades in (0.2 -> 0.4) then disperses (0.46 -> 0.92)
  const centerOpacity = useTransform(smoothProgress, [0.18, 0.36], [0, 1]);
  const centerScale = useTransform(smoothProgress, [0.18, 0.42], [0.94, 1]);

  // Phase 3: Vector eye-tracking reticle scales up in center during dispersion
  const reticleOpacity = useTransform(smoothProgress, [0.45, 0.7, 0.96], [0, 1, 0.85]);
  const reticleScale = useTransform(smoothProgress, [0.45, 0.92], [0.65, 1.15]);

  // Subtle mountain parallax
  const horizonY = useTransform(smoothProgress, [0, 1], [30, -25]);

  return (
    <section ref={containerRef} className="relative h-[200vh] w-full">
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-atmospheric-sky">
        {/* Painterly canvas grain & 1px blueprint grid */}
        <div className="absolute inset-0 bg-canvas-grain pointer-events-none" />
        <div className="absolute inset-0 bg-blueprint-grid pointer-events-none opacity-60" />

        {/* Serene Mountain / Horizon Silhouette */}
        <motion.svg
          style={{ y: horizonY }}
          viewBox="0 0 1440 420"
          preserveAspectRatio="none"
          className="absolute bottom-0 inset-x-0 w-full h-[38vh] pointer-events-none"
        >
          <path
            d="M0 320 L180 240 L360 285 L590 175 L820 265 L1040 160 L1260 245 L1440 195 L1440 420 L0 420 Z"
            fill="#1B1F27"
            fillOpacity="0.65"
          />
          <path
            d="M0 365 L240 310 L490 340 L740 250 L980 325 L1220 275 L1440 320 L1440 420 L0 420 Z"
            fill="#0D0D0E"
          />
        </motion.svg>

        {/* Main Viewport Content */}
        <div className="relative z-10 max-w-[1400px] mx-auto h-full px-4 sm:px-8 pt-24 pb-16 flex flex-col justify-between">
          {/* Initial Split Hero: Upper-Left & Lower-Right */}
          <motion.div
            style={{ opacity: splitOpacity }}
            className="flex-1 flex flex-col justify-between py-6 pointer-events-none"
          >
            <motion.div style={{ x: upperLeftX }} className="max-w-2xl">
              <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-white/80 mb-3">
                OPTICGUARD // BIOMETRIC TELEMETRY v2.0
              </p>
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-[-0.03em] leading-[0.95] uppercase text-white">
                THE BIOMETRIC LAYER
              </h1>
            </motion.div>

            <motion.div
              style={{ x: lowerRightX }}
              className="self-end text-right max-w-xl"
            >
              <h2 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-[-0.03em] leading-[0.95] uppercase text-white">
                OF VISUAL COMFORT
              </h2>
              <p className="mt-5 text-sm sm:text-base text-white/85 leading-relaxed max-w-md ml-auto">
                On-device computer vision for desktop and mobile that tracks blink
                completeness, posture, viewing distance, and ambient light to
                prevent Digital Eye Strain.
              </p>
            </motion.div>
          </motion.div>

          {/* Centered Focal Lockup + Kinetic Dispersion */}
          <motion.div
            style={{ opacity: centerOpacity, scale: centerScale }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center"
          >
            <h2 className="max-w-4xl text-3xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.03em] leading-[1.05] uppercase text-white drop-shadow-sm">
              {DISPERSE_TITLE.split("").map((char, idx) => (
                <DispersingChar
                  key={idx}
                  char={char}
                  index={idx}
                  progress={smoothProgress}
                  scaleFactor={dispersionScale}
                />
              ))}
            </h2>
          </motion.div>

          {/* Centered Vector Wireframe Eye-Tracking Reticle */}
          <motion.div
            style={{ opacity: reticleOpacity, scale: reticleScale }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <svg viewBox="0 0 320 220" className="w-72 sm:w-96 text-white" fill="none">
              {/* Outer CAD frame */}
              <rect
                x="20"
                y="20"
                width="280"
                height="180"
                stroke="currentColor"
                strokeOpacity="0.35"
                strokeWidth="1"
              />
              {/* Corner reticles */}
              <path d="M20 40 V20 H40" stroke="#FF3B6B" strokeWidth="1.5" />
              <path d="M280 20 H300 V40" stroke="#FF3B6B" strokeWidth="1.5" />
              <path d="M20 180 V200 H40" stroke="#FF3B6B" strokeWidth="1.5" />
              <path d="M280 200 H300 V180" stroke="#FF3B6B" strokeWidth="1.5" />
              {/* Eye contour */}
              <path
                d="M55 110 C88 65 124 48 160 48 C196 48 232 65 265 110 C232 155 196 172 160 172 C124 172 88 155 55 110 Z"
                stroke="currentColor"
                strokeWidth="1.4"
              />
              {/* Iris & tracking crosshair */}
              <circle
                cx="160"
                cy="110"
                r="34"
                stroke="#FF3B6B"
                strokeWidth="1.4"
                strokeDasharray="4 4"
              />
              <circle cx="160" cy="110" r="11" stroke="currentColor" strokeWidth="1.2" />
              <line x1="160" y1="28" x2="160" y2="192" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
              <line x1="35" y1="110" x2="285" y2="110" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
              <text
                x="30"
                y="38"
                fill="currentColor"
                fillOpacity="0.7"
                fontSize="9"
                fontFamily="monospace"
                letterSpacing="2"
              >
                EAR_LOCK // 478-MESH
              </text>
            </svg>
          </motion.div>

          {/* Bottom Scroll Cue */}
          <div className="relative z-20 flex items-center justify-between font-mono text-[11px] tracking-[0.14em] uppercase text-white/75">
            <span>SCROLL TO EXPLORE PIPELINE</span>
            <span>00 / 04</span>
          </div>
        </div>
      </div>
    </section>
  );
}
