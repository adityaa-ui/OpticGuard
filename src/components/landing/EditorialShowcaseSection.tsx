"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { HairlineCard } from "@/components/BlueprintReticles";

const FILMSTRIP_ITEMS = [
  {
    id: "completeness",
    code: "01",
    label: "Blink Completeness",
    metric: "88% FULL CLOSURE",
    caption:
      "Separates full tear-film-restoring blinks (>=80% closure) from shallow partial blinks (35–79%) that leave the cornea dry.",
  },
  {
    id: "ear",
    code: "02",
    label: "EAR Waveform",
    metric: "0.29 BASELINE EAR",
    caption:
      "Continuous 12.5 FPS Eye Aspect Ratio signal tracks closure velocity and detects prolonged >500ms fatigue micro-sleeps.",
  },
  {
    id: "posture",
    code: "03",
    label: "Head Posture Pitch",
    metric: "+2° ALIGNED",
    caption:
      "3D pitch, yaw, and roll vectors combined with inter-ocular width detect screen slouching and close-range leaning.",
  },
  {
    id: "glare",
    code: "04",
    label: "Ambient Glare Map",
    metric: "132 LUM • OPTIMAL",
    caption:
      "Samples downscaled offscreen luminance and contrast variance every 2 seconds to flag dim rooms or harsh backlight glare.",
  },
  {
    id: "trends",
    code: "05",
    label: "Weekly Strain Trends",
    metric: "34 AVG RISK",
    caption:
      "Correlates unbroken screen sessions, 20-20-20 break adherence, and hourly strain peaks in local browser storage.",
  },
] as const;

export function EditorialShowcaseSection() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const active = FILMSTRIP_ITEMS[selectedIdx];

  return (
    <section
      id="science"
      className="relative z-20 bg-[#0D0D0E] border-t border-white/12 py-24"
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 space-y-20">
        {/* Top Half: Asymmetrical 55% / 45% Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left 55% (7 cols): Warm Painterly Studio Artwork */}
          <div className="lg:col-span-7 relative min-h-[340px] border border-white/12 rounded-[2px] overflow-hidden bg-atmospheric-sky">
            <div className="absolute inset-0 bg-canvas-grain pointer-events-none" />
            <div className="absolute inset-0 bg-blueprint-grid opacity-45 pointer-events-none" />
            {/* Minimalist architectural studio desk & light cone */}
            <svg
              viewBox="0 0 800 480"
              preserveAspectRatio="xMidYMid slice"
              className="absolute inset-0 w-full h-full"
              fill="none"
            >
              <circle cx="580" cy="140" r="110" fill="rgba(255,245,230,0.22)" />
              <path
                d="M120 390 L680 390 L740 480 L60 480 Z"
                fill="rgba(13,13,14,0.72)"
              />
              <rect
                x="265"
                y="185"
                width="270"
                height="165"
                stroke="rgba(255,255,255,0.65)"
                strokeWidth="1.2"
                fill="rgba(13,13,14,0.55)"
              />
              <line
                x1="400"
                y1="350"
                x2="400"
                y2="390"
                stroke="rgba(255,255,255,0.55)"
                strokeWidth="2"
              />
              <circle
                cx="400"
                cy="265"
                r="38"
                stroke="#FF3B6B"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />
            </svg>
            <div className="absolute bottom-4 left-4 font-mono text-[11px] tracking-[0.12em] uppercase text-white/85 bg-[#0D0D0E]/75 px-2.5 py-1 border border-white/15">
              FIG 02 // ADAPTIVE SENSING VS STATIC TIMERS
            </div>
          </div>

          {/* Right 45% (5 cols): Editorial Manifesto */}
          <div className="lg:col-span-5 flex flex-col justify-between py-2">
            <div className="space-y-5">
              <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#FF3B6B]">
                WHY STATIC TIMERS FAIL
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.08] uppercase text-white">
                YOUR EYES DON&apos;T STRAIN ON A FIXED 20-MINUTE CLOCK.
              </h2>
              <p className="text-sm sm:text-base text-white/70 leading-relaxed">
                Blind countdown reminders interrupt deep focus when your blink rate
                is healthy—and miss early strain when glare, slouching, and partial
                blinks compound in under ten minutes.
              </p>
              <p className="text-sm text-white/60 leading-relaxed">
                OpticGuard replaces guesswork with rolling-window computer vision,
                triggering micro-interventions only when sustained biometric
                deviation occurs.
              </p>
            </div>

            <div className="pt-8">
              <Link
                href="/monitor"
                className="inline-flex items-center gap-2 px-5 py-3 border border-white/35 hover:border-white hover:bg-white hover:text-[#0D0D0E] rounded-[2px] font-mono text-xs font-semibold tracking-[0.12em] uppercase transition-colors"
              >
                <span>OPEN LIVE MONITOR</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Half: 16:9 Technical Preview + Filmstrip Switcher */}
        <div className="space-y-4">
          <HairlineCard className="p-4 sm:p-8 overflow-hidden">
            <div className="aspect-[4/3] sm:aspect-[16/9] max-h-[440px] w-full flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-[#FF3B6B]">
                    [{active.code}]
                  </span>
                  <span className="font-mono text-xs tracking-[0.12em] uppercase text-white">
                    {active.label}
                  </span>
                </div>
                <span className="font-mono text-xs tracking-[0.12em] uppercase text-emerald-400">
                  {active.metric}
                </span>
              </div>

              <div className="flex-1 flex items-center justify-center py-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                    className="w-full h-full flex flex-col items-center justify-center gap-6"
                  >
                    {/* Crisp SVG Telemetry Graphic per Feature */}
                    <svg viewBox="0 0 600 180" className="w-full max-w-2xl h-36" fill="none">
                      <line x1="20" y1="150" x2="580" y2="150" stroke="rgba(255,255,255,0.15)" />
                      <line x1="20" y1="30" x2="580" y2="30" stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
                      {active.id === "completeness" && (
                        <>
                          {[70, 140, 210, 280, 350, 420, 490].map((x, i) => {
                            const h = i === 3 || i === 5 ? 55 : 105;
                            const isPartial = h < 80;
                            return (
                              <g key={x}>
                                <rect
                                  x={x}
                                  y={150 - h}
                                  width="36"
                                  height={h}
                                  fill={isPartial ? "rgba(255,59,107,0.35)" : "rgba(16,185,129,0.35)"}
                                  stroke={isPartial ? "#FF3B6B" : "#10B981"}
                                />
                              </g>
                            );
                          })}
                        </>
                      )}
                      {active.id === "ear" && (
                        <path
                          d="M20 60 L120 58 L135 135 L150 58 L260 62 L275 138 L290 60 L410 56 L425 142 L455 142 L470 58 L580 60"
                          stroke="#FF3B6B"
                          strokeWidth="2"
                        />
                      )}
                      {active.id === "posture" && (
                        <>
                          <circle cx="300" cy="90" r="56" stroke="rgba(255,255,255,0.3)" />
                          <line x1="220" y1="90" x2="380" y2="90" stroke="rgba(255,255,255,0.25)" />
                          <line x1="300" y1="25" x2="300" y2="155" stroke="rgba(255,255,255,0.25)" />
                          <line x1="245" y1="84" x2="355" y2="96" stroke="#10B981" strokeWidth="2" />
                          <circle cx="300" cy="90" r="6" fill="#FF3B6B" />
                        </>
                      )}
                      {active.id === "glare" && (
                        <>
                          {Array.from({ length: 12 }).map((_, i) => (
                            <rect
                              key={i}
                              x={40 + i * 44}
                              y={50}
                              width="34"
                              height="80"
                              fill={`rgba(245, 158, 11, ${0.12 + (i % 4) * 0.14})`}
                              stroke="rgba(255,255,255,0.2)"
                            />
                          ))}
                        </>
                      )}
                      {active.id === "trends" && (
                        <path
                          d="M30 130 C110 115, 160 125, 230 90 C300 55, 360 40, 430 75 C490 105, 530 85, 570 65"
                          stroke="#10B981"
                          strokeWidth="2.2"
                        />
                      )}
                    </svg>
                    <p className="max-w-xl text-center text-sm text-white/75">
                      {active.caption}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </HairlineCard>

          {/* Bottom-Right Horizontal Thumbnail Filmstrip Switcher (scrollable on mobile) */}
          <div className="flex items-center sm:justify-end gap-2 overflow-x-auto pb-1">
            {FILMSTRIP_ITEMS.map((item, idx) => {
              const isSelected = idx === selectedIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`shrink-0 min-h-[44px] px-3 py-2 border rounded-[2px] text-left transition-all cursor-pointer ${
                    isSelected
                      ? "border-[#FF3B6B] bg-[#141416] text-white"
                      : "border-white/12 bg-[#0D0D0E] text-white/55 hover:text-white hover:border-white/35"
                  }`}
                >
                  <div className="font-mono text-[10px] tracking-[0.12em] uppercase opacity-70">
                    {item.code}
                  </div>
                  <div className="font-mono text-[11px] tracking-[0.06em] uppercase mt-0.5">
                    {item.label}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
