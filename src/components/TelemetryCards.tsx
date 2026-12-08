"use client";

import React from "react";
import { Eye, Sparkles, Moon, Monitor, Clock, Sun, Play } from "lucide-react";
import { HairlineCard } from "@/components/BlueprintReticles";
import type { CalibrationBaseline, TelemetrySample } from "@/types/opticguard";

interface TelemetryCardsProps {
  telemetry: TelemetrySample;
  baseline: CalibrationBaseline;
  isTracking: boolean;
  onStartBreak: () => void;
}

function formatDuration(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function TelemetryCards({
  telemetry,
  baseline,
  isTracking,
  onStartBreak,
}: TelemetryCardsProps) {
  const lowBpm =
    isTracking &&
    telemetry.continuousScreenSec > 30 &&
    telemetry.bpm < baseline.baselineBlinkRate * 0.65;
  const lowCompleteness = isTracking && telemetry.completenessPct < 70;
  const highFatigue = isTracking && telemetry.prolongedClosuresPerMin >= 2;
  const badDistance = isTracking && telemetry.distanceStatus !== "Optimal";
  const badPosture = isTracking && telemetry.postureStatus !== "Aligned";
  const longScreen = isTracking && telemetry.continuousScreenSec >= 20 * 60;
  const badLighting = isTracking && telemetry.lightingStatus !== "Optimal";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {/* 1. Blink Rate */}
      <HairlineCard active={lowBpm} className="p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-white/50">
            01 // BLINK RATE
          </span>
          <Eye className="w-4 h-4 text-white/40" />
        </div>
        <div className="mt-4 flex items-baseline justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-bold text-white tabular-nums">
              {isTracking ? telemetry.bpm : "--"}
            </span>
            <span className="font-mono text-[11px] text-white/45">BPM</span>
          </div>
          <span
            className={`font-mono text-[10px] tracking-[0.1em] uppercase px-2 py-0.5 border rounded-[2px] ${
              !isTracking
                ? "border-white/15 text-white/45"
                : lowBpm
                  ? "border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#F59E0B]"
                  : "border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981]"
            }`}
          >
            {!isTracking ? "IDLE" : lowBpm ? "LOW VS BASE" : "HEALTHY"}
          </span>
        </div>
        <p className="mt-3 font-mono text-[11px] text-white/45">
          TARGET {baseline.baselineBlinkRate} BPM • EAR{" "}
          {isTracking ? telemetry.earAvg.toFixed(2) : baseline.baselineEAR.toFixed(2)}
        </p>
      </HairlineCard>

      {/* 2. Blink Completeness */}
      <HairlineCard active={lowCompleteness} className="p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-white/50">
            02 // BLINK COMPLETENESS
          </span>
          <Sparkles className="w-4 h-4 text-white/40" />
        </div>
        <div className="mt-4 flex items-baseline justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-bold text-white tabular-nums">
              {isTracking ? `${telemetry.completenessPct}%` : "--"}
            </span>
            <span className="font-mono text-[11px] text-white/45">FULL</span>
          </div>
          <span
            className={`font-mono text-[10px] tracking-[0.1em] uppercase px-2 py-0.5 border rounded-[2px] ${
              !isTracking
                ? "border-white/15 text-white/45"
                : lowCompleteness
                  ? "border-[#FF3B6B]/50 bg-[#FF3B6B]/10 text-[#FF3B6B]"
                  : "border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981]"
            }`}
          >
            {!isTracking
              ? "IDLE"
              : lowCompleteness
                ? "PARTIAL"
                : "FULL TEAR FILM"}
          </span>
        </div>
        <p className="mt-3 font-mono text-[11px] text-white/45">
          {isTracking
            ? `${telemetry.fullBlinksInWindow} FULL / ${telemetry.partialBlinksInWindow} PARTIAL (60S)`
            : "CLOSURE >= 80% OF BASELINE"}
        </p>
      </HairlineCard>

      {/* 3. Eye-Closure Fatigue */}
      <HairlineCard active={highFatigue} className="p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-white/50">
            03 // FATIGUE CLOSURES
          </span>
          <Moon className="w-4 h-4 text-white/40" />
        </div>
        <div className="mt-4 flex items-baseline justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-bold text-white tabular-nums">
              {isTracking ? telemetry.prolongedClosuresPerMin : "--"}
            </span>
            <span className="font-mono text-[11px] text-white/45">
              / MIN (&gt;500MS)
            </span>
          </div>
          <span
            className={`font-mono text-[10px] tracking-[0.1em] uppercase px-2 py-0.5 border rounded-[2px] ${
              !isTracking
                ? "border-white/15 text-white/45"
                : highFatigue
                  ? "border-[#FF3B6B]/50 bg-[#FF3B6B]/15 text-[#FF3B6B]"
                  : "border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981]"
            }`}
          >
            {!isTracking ? "IDLE" : highFatigue ? "MICRO-SLEEPS" : "ALERT"}
          </span>
        </div>
        <p className="mt-3 font-mono text-[11px] text-white/45">
          NORMAL &lt;400MS VS PROLONGED &gt;500MS
        </p>
      </HairlineCard>

      {/* 4. Distance & Posture */}
      <HairlineCard
        active={badDistance || badPosture}
        className="p-4 flex flex-col justify-between"
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-white/50">
            04 // DISTANCE &amp; POSTURE
          </span>
          <Monitor className="w-4 h-4 text-white/40" />
        </div>
        <div className="mt-4 flex items-center gap-2 flex-wrap">
          <span
            className={`font-mono text-[10px] tracking-[0.1em] uppercase px-2 py-0.5 border rounded-[2px] ${
              !isTracking
                ? "border-white/15 text-white/45"
                : badDistance
                  ? "border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#F59E0B]"
                  : "border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981]"
            }`}
          >
            {isTracking ? telemetry.distanceStatus : "DIST: --"}
          </span>
          <span
            className={`font-mono text-[10px] tracking-[0.1em] uppercase px-2 py-0.5 border rounded-[2px] ${
              !isTracking
                ? "border-white/15 text-white/45"
                : badPosture
                  ? "border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#F59E0B]"
                  : "border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981]"
            }`}
          >
            {isTracking ? telemetry.postureStatus : "POSTURE: --"}
          </span>
        </div>
        <p className="mt-3 font-mono text-[11px] text-white/45">
          {isTracking
            ? `PITCH ${telemetry.pitchDeg}° • ROLL ${telemetry.rollDeg}° • YAW ${telemetry.yawDeg}°`
            : "CALIBRATED FACE-WIDTH & TILT"}
        </p>
      </HairlineCard>

      {/* 5. Continuous Session Time */}
      <HairlineCard active={longScreen} className="p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-white/50">
            05 // CONTINUOUS SCREEN TIME
          </span>
          <Clock className="w-4 h-4 text-white/40" />
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <span
            className={`font-mono text-2xl font-bold tabular-nums ${
              longScreen ? "text-[#F59E0B]" : "text-white"
            }`}
          >
            {formatDuration(telemetry.continuousScreenSec)}
          </span>
          <button
            type="button"
            onClick={onStartBreak}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-white text-[#0D0D0E] hover:bg-white/90 rounded-[2px] font-mono text-[10px] font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer"
          >
            <Play className="w-3 h-3" />
            20-20-20 RESET
          </button>
        </div>
        <p className="mt-3 font-mono text-[11px] text-white/45">
          AUTO-RESETS WHEN AWAY &gt;= 20S
        </p>
      </HairlineCard>

      {/* 6. Ambient Lighting */}
      <HairlineCard active={badLighting} className="p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-white/50">
            06 // AMBIENT LUMINANCE
          </span>
          <Sun className="w-4 h-4 text-white/40" />
        </div>
        <div className="mt-4 flex items-baseline justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-bold text-white tabular-nums">
              {isTracking ? telemetry.luminance : "--"}
            </span>
            <span className="font-mono text-[11px] text-white/45">/ 255 LUM</span>
          </div>
          <span
            className={`font-mono text-[10px] tracking-[0.1em] uppercase px-2 py-0.5 border rounded-[2px] ${
              !isTracking
                ? "border-white/15 text-white/45"
                : badLighting
                  ? "border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#F59E0B]"
                  : "border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981]"
            }`}
          >
            {isTracking ? telemetry.lightingStatus : "IDLE"}
          </span>
        </div>
        <p className="mt-3 font-mono text-[11px] text-white/45">
          {isTracking
            ? `CONTRAST VARIANCE σ=${telemetry.contrastStd} (2S SAMPLE)`
            : "CHECKS DIMNESS & BACKLIGHT GLARE"}
        </p>
      </HairlineCard>
    </div>
  );
}
