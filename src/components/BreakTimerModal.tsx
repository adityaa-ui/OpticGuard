"use client";

import React, { useEffect, useState } from "react";
import { Eye, Volume2, VolumeX, X, CheckCircle2 } from "lucide-react";
import { HairlineCard } from "@/components/BlueprintReticles";

interface BreakTimerModalProps {
  isOpen: boolean;
  onComplete: () => void;
  onClose: () => void;
}

function playGentleChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.35);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.85);
  } catch {
    // Ignore audio restrictions
  }
}

export function BreakTimerModal({
  isOpen,
  onComplete,
  onClose,
}: BreakTimerModalProps) {
  const [secondsLeft, setSecondsLeft] = useState(20);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setSecondsLeft(20);
      setFinished(false);
      return;
    }

    if (secondsLeft <= 0) {
      if (!finished) {
        setFinished(true);
        if (soundEnabled) playGentleChime();
      }
      return;
    }

    const timer = window.setTimeout(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [isOpen, secondsLeft, finished, soundEnabled]);

  if (!isOpen) return null;

  const progress = ((20 - secondsLeft) / 20) * 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <HairlineCard className="w-full max-w-sm p-6 text-center shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <button
            type="button"
            onClick={() => setSoundEnabled((v) => !v)}
            className="p-1 text-white/50 hover:text-white cursor-pointer"
            title={soundEnabled ? "Mute completion chime" : "Enable completion chime"}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>
          <span className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-[#10B981]">
            20-20-20 EYE RESET
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-white/50 hover:text-white cursor-pointer"
            aria-label="Close break timer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-6 flex flex-col items-center">
          <div className="w-24 h-24 rounded-full border border-[#10B981]/40 flex items-center justify-center bg-[#10B981]/5">
            {finished ? (
              <CheckCircle2 className="w-10 h-10 text-[#10B981]" />
            ) : (
              <span className="font-mono text-3xl font-bold text-white tabular-nums">
                {String(secondsLeft).padStart(2, "0")}S
              </span>
            )}
          </div>

          <h3 className="mt-4 text-base font-semibold uppercase tracking-wide text-white">
            {finished ? "EYES REFRESHED" : "LOOK 20 FEET AWAY"}
          </h3>
          <p className="mt-1.5 text-xs text-white/60 leading-relaxed">
            {finished
              ? "Your continuous screen timer has been reset. Remember to blink fully."
              : "Focus on a distant object (window, wall, or skyline) and take 3 slow, full blinks."}
          </p>

          <div className="mt-5 h-1 w-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-[#10B981] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-5 flex items-center gap-2 w-full">
            {finished ? (
              <button
                type="button"
                onClick={onComplete}
                className="w-full py-2.5 bg-white text-[#0D0D0E] hover:bg-white/90 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] cursor-pointer"
              >
                RESUME WORK &amp; RESET TIMER
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2 border border-white/15 font-mono text-[11px] uppercase tracking-[0.1em] text-white/70 hover:text-white cursor-pointer"
                >
                  SKIP
                </button>
                <button
                  type="button"
                  onClick={onComplete}
                  className="flex-1 py-2 border border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981] hover:bg-[#10B981]/20 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] cursor-pointer inline-flex items-center justify-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  COMPLETE
                </button>
              </>
            )}
          </div>
        </div>
      </HairlineCard>
    </div>
  );
}
