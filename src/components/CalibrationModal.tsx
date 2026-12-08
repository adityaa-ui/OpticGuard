"use client";

import React from "react";
import { SlidersHorizontal, X, CheckCircle2, Camera } from "lucide-react";
import { HairlineCard } from "@/components/BlueprintReticles";
import type { CalibrationBaseline } from "@/types/opticguard";

interface CalibrationModalProps {
  isOpen: boolean;
  isTracking: boolean;
  isCalibrating: boolean;
  progress: number;
  baseline: CalibrationBaseline;
  onStartCalibration: () => void;
  onCancelCalibration: () => void;
  onStartCamera: () => void;
  onClose: () => void;
}

export function CalibrationModal({
  isOpen,
  isTracking,
  isCalibrating,
  progress,
  baseline,
  onStartCalibration,
  onCancelCalibration,
  onStartCamera,
  onClose,
}: CalibrationModalProps) {
  if (!isOpen) return null;

  const isDone = !isCalibrating && progress === 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <HairlineCard className="w-full max-w-md p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#FF3B6B]" />
            <h3 className="font-mono text-xs font-semibold tracking-[0.12em] uppercase text-white">
              15-SECOND BASELINE CALIBRATION
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              if (isCalibrating) onCancelCalibration();
              onClose();
            }}
            className="p-1 text-white/50 hover:text-white cursor-pointer"
            aria-label="Close calibration modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-4 text-sm text-white/70 leading-relaxed">
          Sit comfortably at your normal viewing distance and posture, look at the
          center of your screen, and blink naturally for 15 seconds. Personal
          baselines are stored only in <code className="text-xs text-white">localStorage</code>.
        </p>

        {!isTracking ? (
          <div className="mt-5 border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-4 text-sm text-[#F59E0B]">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.1em]">
              SENSOR STREAM PAUSED
            </p>
            <p className="mt-1 text-xs text-white/75">
              Start your webcam or Demo Simulation Mode first so OpticGuard can sample
              your natural eye aspect ratio and posture.
            </p>
            <button
              type="button"
              onClick={onStartCamera}
              className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-[#0D0D0E] hover:bg-white/90 rounded-[2px] font-mono text-[11px] font-semibold uppercase tracking-[0.1em] cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              START WEBCAM
            </button>
          </div>
        ) : isCalibrating ? (
          <div className="mt-5 space-y-3">
            <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.1em] uppercase text-white/75">
              <span>SAMPLING NATURAL BLINK &amp; POSTURE...</span>
              <span className="tabular-nums text-[#FF3B6B]">{progress}%</span>
            </div>
            <div className="h-1.5 w-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#FF3B6B] transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={onCancelCalibration}
                className="px-3 py-1.5 border border-white/15 font-mono text-[11px] uppercase tracking-[0.1em] text-white/70 hover:text-white cursor-pointer"
              >
                CANCEL
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {isDone && (
              <div className="flex items-center gap-2 border border-[#10B981]/40 bg-[#10B981]/10 p-3 font-mono text-[11px] uppercase tracking-[0.08em] text-[#10B981]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>CALIBRATION COMPLETE • BASELINE SAVED</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 bg-[#0D0D0E] border border-white/10 p-3.5 font-mono text-xs">
              <div>
                <span className="text-[10px] text-white/45 uppercase">OPEN-EYE EAR</span>
                <p className="font-semibold text-white mt-0.5">
                  {baseline.baselineEAR.toFixed(3)}
                </p>
              </div>
              <div>
                <span className="text-[10px] text-white/45 uppercase">TARGET BLINK RATE</span>
                <p className="font-semibold text-white mt-0.5">
                  {baseline.baselineBlinkRate} BPM
                </p>
              </div>
              <div>
                <span className="text-[10px] text-white/45 uppercase">FACE WIDTH REF</span>
                <p className="font-semibold text-white mt-0.5">
                  {baseline.baselineFaceWidth.toFixed(3)}
                </p>
              </div>
              <div>
                <span className="text-[10px] text-white/45 uppercase">AMBIENT REF</span>
                <p className="font-semibold text-white mt-0.5">
                  {baseline.baselineLighting} LUM
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 border border-white/15 font-mono text-[11px] uppercase tracking-[0.1em] text-white/70 hover:text-white cursor-pointer"
              >
                CLOSE
              </button>
              <button
                type="button"
                onClick={onStartCalibration}
                className="px-4 py-2 bg-white text-[#0D0D0E] hover:bg-white/90 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] cursor-pointer"
              >
                {isDone ? "RECALIBRATE (15S)" : "START 15S CALIBRATION"}
              </button>
            </div>
          </div>
        )}
      </HairlineCard>
    </div>
  );
}
