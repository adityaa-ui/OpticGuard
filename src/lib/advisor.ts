import type {
  AdvisorAlert,
  AlertCategory,
  CalibrationBaseline,
  RiskBreakdown,
  TelemetrySample,
} from "@/types/opticguard";

const COOLDOWN_MS = 4 * 60_000; // 4-minute strict cooldown per alert category
const SUSTAINED_DEVIATION_MS = 12_000;

/**
 * Adaptive suggestion engine with sustained-deviation checks,
 * per-category cooldowns (4m), and global 15m snooze support.
 */
export class AdaptiveAdvisor {
  private lastFiredByCategory = new Map<AlertCategory, number>();
  private deviationStartByCategory = new Map<AlertCategory, number>();
  private snoozedUntilMs = 0;

  public setSnooze(minutes: number): number {
    this.snoozedUntilMs = Date.now() + minutes * 60_000;
    return this.snoozedUntilMs;
  }

  public clearSnooze(): void {
    this.snoozedUntilMs = 0;
  }

  public getSnoozedUntil(): number {
    return this.snoozedUntilMs;
  }

  public reset(): void {
    this.lastFiredByCategory.clear();
    this.deviationStartByCategory.clear();
  }

  public evaluate(
    sample: TelemetrySample,
    risk: RiskBreakdown,
    baseline: CalibrationBaseline
  ): AdvisorAlert | null {
    const now = sample.timestamp;

    if (now < this.snoozedUntilMs) {
      return null;
    }

    if (!sample.faceDetected) {
      return null;
    }

    const candidates: Array<{
      category: AlertCategory;
      active: boolean;
      sustainedMs?: number;
      alert: Omit<AdvisorAlert, "id" | "timestamp">;
    }> = [
      {
        category: "break_202020",
        active: sample.continuousScreenSec >= 20 * 60,
        sustainedMs: 2_000,
        alert: {
          category: "break_202020",
          title: "20-20-20 Eye Reset",
          message:
            "Look 20 feet away for 20 seconds to relax eye focus.",
          severity: "warning",
          actionLabel: "Start 20-20-20 Break",
          actionType: "start_202020",
        },
      },
      {
        category: "high_risk",
        active: risk.totalScore >= 70,
        sustainedMs: 10_000,
        alert: {
          category: "high_risk",
          title: `High Eye Strain Risk (${risk.totalScore}/100)`,
          message: `High Eye Strain Risk (${risk.totalScore}/100) — Take a 2-minute visual recovery break.`,
          severity: "critical",
          actionLabel: "Start 20-20-20 Break",
          actionType: "start_202020",
        },
      },
      {
        category: "low_blink",
        active:
          sample.continuousScreenSec >= 35 &&
          (sample.bpm < Math.max(8, baseline.baselineBlinkRate * 0.62) ||
            sample.completenessPct < 60),
        sustainedMs: SUSTAINED_DEVIATION_MS,
        alert: {
          category: "low_blink",
          title: "Dry Eye Risk",
          message: `Blink rate dropped to ${sample.bpm} BPM (${sample.completenessPct}% full). Take 3 slow, full blinks now.`,
          severity: risk.level === "High" ? "critical" : "warning",
        },
      },
      {
        category: "too_close",
        active: sample.distanceStatus === "Too Close",
        sustainedMs: SUSTAINED_DEVIATION_MS,
        alert: {
          category: "too_close",
          title: "Viewing Distance Alert",
          message:
            "Hold your device farther back to reduce accommodation strain.",
          severity: "warning",
        },
      },
      {
        category: "poor_posture",
        active: sample.postureStatus !== "Aligned",
        sustainedMs: SUSTAINED_DEVIATION_MS,
        alert: {
          category: "poor_posture",
          title: "Posture Check",
          message:
            "Raise your screen to eye level and straighten your head tilt.",
          severity: "info",
        },
      },
      {
        category: "poor_lighting",
        active: sample.lightingStatus !== "Optimal",
        sustainedMs: 18_000,
        alert: {
          category: "poor_lighting",
          title: "Lighting Mismatch",
          message:
            "Ambient light is too dim/harsh. Adjust screen brightness.",
          severity: "info",
        },
      },
    ];

    for (const item of candidates) {
      if (!item.active) {
        this.deviationStartByCategory.delete(item.category);
        continue;
      }

      const start = this.deviationStartByCategory.get(item.category);
      if (!start) {
        this.deviationStartByCategory.set(item.category, now);
        continue;
      }

      const requiredDuration = item.sustainedMs ?? SUSTAINED_DEVIATION_MS;
      if (now - start < requiredDuration) {
        continue;
      }

      const lastFired = this.lastFiredByCategory.get(item.category) ?? 0;
      if (now - lastFired < COOLDOWN_MS) {
        continue;
      }

      this.lastFiredByCategory.set(item.category, now);
      return {
        ...item.alert,
        id: `${item.category}-${now}`,
        timestamp: now,
      };
    }

    return null;
  }
}
