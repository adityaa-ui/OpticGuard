"use client";

import React, { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "framer-motion";

const PIPELINE_STEPS = [
  {
    num: "01",
    title: "CAPTURE",
    subtitle: "IN-MEMORY FRAME & SESSION INGESTION",
    description:
      "Processes webcam frames and active session state in-memory at low CPU overhead—zero video stored.",
  },
  {
    num: "02",
    title: "DETECT",
    subtitle: "478-POINT FACIAL LANDMARK EXTRACTION",
    description:
      "478-point lightweight face mesh measures eye aspect ratio, blink depth, head tilt, and viewing distance.",
  },
  {
    num: "03",
    title: "SCORE",
    subtitle: "ROLLING-WINDOW BASELINE RISK MODEL",
    description:
      "Rolling 1-to-5 minute ML risk model calibrated to your personal baseline separates fatigue from normal focus.",
  },
  {
    num: "04",
    title: "ADVISE",
    subtitle: "COOLDOWN-GATED ADAPTIVE NUDGES",
    description:
      "Native desktop & mobile system notifications trigger 20-20-20 breaks, posture resets, and brightness alerts.",
  },
] as const;

export function PipelineBlueprintSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const idx = Math.min(3, Math.max(0, Math.floor(latest * 4)));
    if (idx !== activeIndex) {
      setActiveIndex(idx);
    }
  });

  const currentStep = PIPELINE_STEPS[activeIndex];

  return (
    <section
      id="process"
      ref={containerRef}
      className="relative h-[320vh] bg-[#0D0D0E] border-t border-white/12"
    >
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-blueprint-grid">
        <div className="max-w-[1400px] mx-auto h-full px-4 sm:px-8 pt-24 pb-12 flex flex-col justify-between">
          {/* Top-Left HUD */}
          <div className="flex items-start justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-3 font-mono text-xs tracking-[0.14em] uppercase">
                <span className="text-[#FF3B6B] font-semibold">
                  {currentStep.num}
                </span>
                <div className="flex items-center gap-1.5">
                  {PIPELINE_STEPS.map((s, idx) => (
                    <span
                      key={s.num}
                      className={`h-1.5 transition-all duration-300 ${
                        idx === activeIndex
                          ? "w-6 bg-[#FF3B6B]"
                          : "w-1.5 bg-white/25"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-white/55">— Our Pipeline</span>
              </div>
              <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-white/45">
                {currentStep.subtitle}
              </p>
            </div>

            <div className="hidden sm:block font-mono text-[11px] tracking-[0.12em] uppercase text-white/40 text-right">
              <div>EXPLODED ISOMETRIC CAD</div>
              <div>STAGE {currentStep.num} / 04</div>
            </div>
          </div>

          {/* Centerpiece Exploded Isometric Line-Art SVG */}
          <div className="flex-1 flex items-center justify-center my-2">
            <svg
              viewBox="0 0 640 420"
              className="w-full max-w-2xl h-auto max-h-[52vh]"
              fill="none"
            >
              {/* Layer 4 (Bottom): Rolling-Window Risk Scoring Engine */}
              <motion.g
                animate={{
                  y: activeIndex === 3 ? 12 : 0,
                }}
                transition={{ duration: 0.45, ease: "easeOut" }}
              >
                <polygon
                  points="320,275 510,330 320,385 130,330"
                  stroke={activeIndex === 3 ? "#FF3B6B" : "rgba(255,255,255,0.4)"}
                  strokeWidth={activeIndex === 3 ? 1.8 : 1}
                  fill={activeIndex === 3 ? "rgba(255,59,107,0.08)" : "rgba(20,20,22,0.5)"}
                />
                {/* Inner risk bars */}
                <line
                  x1="230"
                  y1="330"
                  x2="410"
                  y2="330"
                  stroke={activeIndex === 3 ? "#FF3B6B" : "rgba(255,255,255,0.25)"}
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <text
                  x="430"
                  y="366"
                  fill={activeIndex === 3 ? "#FF3B6B" : "rgba(255,255,255,0.45)"}
                  fontSize="9"
                  fontFamily="monospace"
                >
                  04 // RISK ENGINE &amp; ADVISOR
                </text>
              </motion.g>

              {/* Layer 3: Eyelid Aspect Ratio (EAR) & Blink Completeness Arc */}
              <motion.g
                animate={{
                  y: activeIndex === 2 ? -6 : 0,
                }}
                transition={{ duration: 0.45, ease: "easeOut" }}
              >
                <polygon
                  points="320,205 510,260 320,315 130,260"
                  stroke={activeIndex === 2 ? "#FF3B6B" : "rgba(255,255,255,0.45)"}
                  strokeWidth={activeIndex === 2 ? 1.8 : 1}
                  fill={activeIndex === 2 ? "rgba(255,59,107,0.08)" : "rgba(20,20,22,0.45)"}
                />
                {/* EAR Eye Arc */}
                <path
                  d="M250 260 Q320 228 390 260 Q320 292 250 260 Z"
                  stroke={activeIndex === 2 ? "#FF3B6B" : "rgba(255,255,255,0.7)"}
                  strokeWidth="1.2"
                />
                <circle
                  cx="320"
                  cy="260"
                  r="11"
                  stroke={activeIndex === 2 ? "#FF3B6B" : "rgba(255,255,255,0.7)"}
                  strokeWidth="1.2"
                />
                <text
                  x="430"
                  y="296"
                  fill={activeIndex === 2 ? "#FF3B6B" : "rgba(255,255,255,0.45)"}
                  fontSize="9"
                  fontFamily="monospace"
                >
                  03 // EAR &amp; BLINK ARC
                </text>
              </motion.g>

              {/* Layer 2: Facial Mesh & Head-Pose Axis Vectors */}
              <motion.g
                animate={{
                  y: activeIndex === 1 ? -10 : 0,
                }}
                transition={{ duration: 0.45, ease: "easeOut" }}
              >
                <polygon
                  points="320,135 510,190 320,245 130,190"
                  stroke={activeIndex === 1 ? "#FF3B6B" : "rgba(255,255,255,0.5)"}
                  strokeWidth={activeIndex === 1 ? 1.8 : 1}
                  fill={activeIndex === 1 ? "rgba(255,59,107,0.08)" : "rgba(20,20,22,0.45)"}
                />
                {/* Head-pose axis */}
                <line
                  x1="320"
                  y1="150"
                  x2="320"
                  y2="230"
                  stroke={activeIndex === 1 ? "#FF3B6B" : "rgba(255,255,255,0.65)"}
                  strokeWidth="1"
                />
                <line
                  x1="255"
                  y1="190"
                  x2="385"
                  y2="190"
                  stroke={activeIndex === 1 ? "#FF3B6B" : "rgba(255,255,255,0.65)"}
                  strokeWidth="1"
                />
                <circle cx="290" cy="182" r="2.5" fill={activeIndex === 1 ? "#FF3B6B" : "#fff"} />
                <circle cx="350" cy="182" r="2.5" fill={activeIndex === 1 ? "#FF3B6B" : "#fff"} />
                <circle cx="320" cy="198" r="2.5" fill={activeIndex === 1 ? "#FF3B6B" : "#fff"} />
                <text
                  x="430"
                  y="226"
                  fill={activeIndex === 1 ? "#FF3B6B" : "rgba(255,255,255,0.45)"}
                  fontSize="9"
                  fontFamily="monospace"
                >
                  02 // 478-PT FACE MESH
                </text>
              </motion.g>

              {/* Layer 1 (Top): Webcam Frame & Ambient Luminance Plane */}
              <motion.g
                animate={{
                  y: activeIndex === 0 ? -14 : 0,
                }}
                transition={{ duration: 0.45, ease: "easeOut" }}
              >
                <polygon
                  points="320,55 510,110 320,165 130,110"
                  stroke={activeIndex === 0 ? "#FF3B6B" : "rgba(255,255,255,0.55)"}
                  strokeWidth={activeIndex === 0 ? 1.8 : 1}
                  fill={activeIndex === 0 ? "rgba(255,59,107,0.08)" : "rgba(20,20,22,0.45)"}
                />
                {/* Luminance sampling grid */}
                <line x1="225" y1="82" x2="415" y2="138" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
                <line x1="415" y1="82" x2="225" y2="138" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
                <text
                  x="430"
                  y="146"
                  fill={activeIndex === 0 ? "#FF3B6B" : "rgba(255,255,255,0.45)"}
                  fontSize="9"
                  fontFamily="monospace"
                >
                  01 // WEBCAM &amp; LUMINANCE
                </text>
              </motion.g>

              {/* Vertical CAD alignment spine */}
              <line
                x1="130"
                y1="110"
                x2="130"
                y2="330"
                stroke="rgba(255,255,255,0.16)"
                strokeDasharray="3 3"
              />
              <line
                x1="510"
                y1="110"
                x2="510"
                y2="330"
                stroke="rgba(255,255,255,0.16)"
                strokeDasharray="3 3"
              />
            </svg>
          </div>

          {/* Bottom-Right Massive Display Title */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-t border-white/12 pt-6">
            <p className="max-w-md text-sm sm:text-base text-white/75 leading-relaxed">
              {currentStep.description}
            </p>
            <div className="overflow-hidden text-right">
              <AnimatePresence mode="wait">
                <motion.h3
                  key={currentStep.title}
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -40, opacity: 0 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="text-5xl sm:text-7xl lg:text-8xl font-bold tracking-[-0.04em] uppercase text-white leading-none"
                >
                  {currentStep.title}
                </motion.h3>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
