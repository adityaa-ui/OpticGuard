"use client";

import React from "react";
import { ShieldCheck, AlertTriangle, ShieldAlert } from "lucide-react";
import { HairlineCard } from "@/components/BlueprintReticles";
import type { RiskBreakdown } from "@/types/opticguard";

interface RiskGaugeProps {
  risk: RiskBreakdown;
  isTracking: boolean;
}

export function RiskGauge({ risk, isTracking }: RiskGaugeProps) {
  const score = isTracking ? risk.totalScore : 0;

  const levelStyles = {
    Low: {
      stroke: "#10B981",
      badge: "border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981]",
      Icon: ShieldCheck,
      label: "LOW RISK",
    },
    Moderate: {
      stroke: "#F59E0B",
      badge: "border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#F59E0B]",
      Icon: AlertTriangle,
      label: "MODERATE RISK",
    },
    High: {
      stroke: "#FF3B6B",
      badge: "border-[#FF3B6B]/50 bg-[#FF3B6B]/15 text-[#FF3B6B]",
      Icon: ShieldAlert,
      label: "HIGH RISK",
    },
  }[risk.level];

  const { Icon } = levelStyles;

  const radius = 84;
  const circumference = Math.PI * radius;
  const dashOffset = circumference - (score / 100) * circumference;

  const subFactors = [
    { label: "BLINK & COMPLETENESS (30%)", value: risk.blinkScore },
    { label: "UNBROKEN SCREEN TIME (25%)", value: risk.screenTimeScore },
    { label: "DISTANCE & POSTURE (20%)", value: risk.postureDistanceScore },
    { label: "FATIGUE CLOSURES (15%)", value: risk.fatigueScore },
    { label: "AMBIENT LIGHTING (10%)", value: risk.lightingScore },
  ];

  return (
    <HairlineCard active={isTracking && risk.level === "High"} className="p-6">
      <div className="flex flex-col lg:flex-row lg:items-center gap-8">
        {/* Left: Semi-circular Telemetry Gauge */}
        <div className="flex flex-col items-center justify-center shrink-0 lg:w-64">
          <div className="relative w-52 h-28 flex items-end justify-center">
            <svg viewBox="0 0 200 110" className="w-full h-full overflow-visible">
              <path
                d="M 16 100 A 84 84 0 0 1 184 100"
                fill="none"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="12"
              />
              <path
                d="M 16 100 A 84 84 0 0 1 184 100"
                fill="none"
                stroke={levelStyles.stroke}
                strokeWidth="12"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-500 ease-out"
              />
            </svg>
            <div className="absolute bottom-0 flex flex-col items-center">
              <span className="font-mono text-4xl font-bold tracking-tight text-white tabular-nums">
                {String(score).padStart(2, "0")}
              </span>
              <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-white/45">
                RISK INDEX / 100
              </span>
            </div>
          </div>

          <div
            className={`mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-[2px] border font-mono text-[11px] font-semibold tracking-[0.12em] uppercase ${levelStyles.badge}`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{levelStyles.label}</span>
          </div>
        </div>

        {/* Right: Primary Driver & 5-Factor Weighted Breakdown */}
        <div className="flex-1 min-w-0">
          <div className="mb-5 border-b border-white/10 pb-3">
            <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-white/45">
              ROLLING 1M–5M STRAIN ASSESSMENT
            </p>
            <h2 className="mt-1 text-lg font-medium text-white">
              {isTracking
                ? risk.primaryDriver
                : "Start live webcam or simulation mode to compute real-time eye strain risk"}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
            {subFactors.map((factor) => {
              const val = isTracking ? factor.value : 0;
              const barColor =
                val >= 70
                  ? "bg-[#FF3B6B]"
                  : val >= 35
                    ? "bg-[#F59E0B]"
                    : "bg-[#10B981]";
              return (
                <div key={factor.label} className="space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.1em]">
                    <span className="text-white/60 truncate pr-2">
                      {factor.label}
                    </span>
                    <span className="font-semibold text-white tabular-nums">
                      {String(val).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="h-1 w-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${val}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </HairlineCard>
  );
}
