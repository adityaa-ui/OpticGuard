import { clamp } from "@/lib/cvMetrics";
import type {
  CalibrationBaseline,
  RiskBreakdown,
  RiskLevel,
  TelemetrySample,
} from "@/types/opticguard";

/**
 * Trend-aware rolling-window Eye Strain Risk Scorer.
 * Aggregates telemetry over rolling 1-minute and 5-minute windows
 * so single transient spikes do not trigger false alarms.
 */
export class RollingRiskEngine {
  private samples: TelemetrySample[] = [];

  public reset(): void {
    this.samples = [];
  }

  public addSample(sample: TelemetrySample): void {
    this.samples.push(sample);
    const cutoff = sample.timestamp - 5 * 60_000;
    this.samples = this.samples.filter((s) => s.timestamp >= cutoff);
  }

  public evaluate(
    latest: TelemetrySample,
    baseline: CalibrationBaseline
  ): RiskBreakdown {
    const now = latest.timestamp;
    const oneMinSamples = this.samples.filter((s) => s.timestamp >= now - 60_000);
    const fiveMinSamples = this.samples;

    const activeSamples1m = oneMinSamples.length > 0 ? oneMinSamples : [latest];
    const activeSamples5m = fiveMinSamples.length > 0 ? fiveMinSamples : [latest];

    const avgBpm1m =
      activeSamples1m.reduce((acc, s) => acc + s.bpm, 0) / activeSamples1m.length;
    const avgCompleteness1m =
      activeSamples1m.reduce((acc, s) => acc + s.completenessPct, 0) /
      activeSamples1m.length;
    const avgProlonged1m =
      activeSamples1m.reduce((acc, s) => acc + s.prolongedClosuresPerMin, 0) /
      activeSamples1m.length;

    // 5-min window for posture, distance, and lighting stability
    const poorDistanceRatio5m =
      activeSamples5m.filter((s) => s.distanceStatus !== "Optimal").length /
      activeSamples5m.length;
    const poorPostureRatio5m =
      activeSamples5m.filter((s) => s.postureStatus !== "Aligned").length /
      activeSamples5m.length;
    const poorLightingRatio5m =
      activeSamples5m.filter((s) => s.lightingStatus !== "Optimal").length /
      activeSamples5m.length;

    // 1. Blink Rate Deficit & Incomplete Blink Ratio (0-100 sub-score, weight 30%)
    const targetBpm = Math.max(10, baseline.baselineBlinkRate);
    // Deficit only counts if session has been active > 25s so initial ramp-up doesn't spike
    const rampFactor = clamp(latest.continuousScreenSec / 30, 0.2, 1);
    const bpmDeficitRatio = clamp((targetBpm - avgBpm1m) / targetBpm, 0, 1);
    const incompleteRatio = clamp((100 - avgCompleteness1m) / 70, 0, 1);
    const blinkScore = Math.round(
      clamp((bpmDeficitRatio * 0.65 + incompleteRatio * 0.35) * 100 * rampFactor, 0, 100)
    );

    // 2. Continuous Unbroken Screen Time (0-100 sub-score, weight 25%)
    // 0 at 0m, ~50 at 20m, 100 at 45m+
    const screenMinutes = latest.continuousScreenSec / 60;
    const screenTimeScore = Math.round(clamp((screenMinutes / 40) * 100, 0, 100));

    // 3. Viewing Distance & Head Posture Deviation (0-100 sub-score, weight 20%)
    const postureDistanceScore = Math.round(
      clamp((poorDistanceRatio5m * 0.55 + poorPostureRatio5m * 0.45) * 100, 0, 100)
    );

    // 4. Prolonged Eye-Closure Fatigue Events (0-100 sub-score, weight 15%)
    // >= 3 prolonged closures/min -> 100
    const fatigueScore = Math.round(clamp((avgProlonged1m / 3) * 100, 0, 100));

    // 5. Ambient Lighting / Glare Mismatch (0-100 sub-score, weight 10%)
    const lightingScore = Math.round(clamp(poorLightingRatio5m * 100, 0, 100));

    const totalScore = Math.round(
      clamp(
        blinkScore * 0.3 +
          screenTimeScore * 0.25 +
          postureDistanceScore * 0.2 +
          fatigueScore * 0.15 +
          lightingScore * 0.1,
        0,
        100
      )
    );

    let level: RiskLevel = "Low";
    if (totalScore >= 70) {
      level = "High";
    } else if (totalScore >= 35) {
      level = "Moderate";
    }

    // Identify top contributing drivers for human-readable explanation
    const driverCandidates: Array<{ label: string; weighted: number }> = [];
    if (blinkScore >= 35) {
      driverCandidates.push({
        label: avgBpm1m < targetBpm * 0.7 ? "low blink rate" : "incomplete blinks",
        weighted: blinkScore * 0.3,
      });
    }
    if (screenTimeScore >= 40) {
      driverCandidates.push({
        label: `${Math.max(1, Math.round(screenMinutes))}m unbroken screen time`,
        weighted: screenTimeScore * 0.25,
      });
    }
    if (postureDistanceScore >= 35) {
      driverCandidates.push({
        label:
          poorDistanceRatio5m >= poorPostureRatio5m
            ? "close viewing distance"
            : "head slouch/tilt",
        weighted: postureDistanceScore * 0.2,
      });
    }
    if (fatigueScore >= 30) {
      driverCandidates.push({
        label: "prolonged eye closures",
        weighted: fatigueScore * 0.15,
      });
    }
    if (lightingScore >= 40) {
      driverCandidates.push({
        label:
          latest.lightingStatus === "Dim / Low Light"
            ? "dim ambient lighting"
            : "harsh screen glare",
        weighted: lightingScore * 0.1,
      });
    }

    driverCandidates.sort((a, b) => b.weighted - a.weighted);
    const drivers = driverCandidates.map((d) => d.label);

    let primaryDriver = "All visual & ergonomic metrics within healthy range";
    if (drivers.length === 1) {
      primaryDriver = `Driven by ${drivers[0]}`;
    } else if (drivers.length >= 2) {
      primaryDriver = `Driven by ${drivers[0]} & ${drivers[1]}`;
    }

    return {
      blinkScore,
      screenTimeScore,
      postureDistanceScore,
      fatigueScore,
      lightingScore,
      totalScore,
      level,
      primaryDriver,
      drivers,
    };
  }
}
