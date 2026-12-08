import type { NormalizedLandmark } from "@mediapipe/tasks-vision";
import type {
  BlinkEvent,
  CalibrationBaseline,
  DistanceStatus,
  LightingStatus,
  PostureStatus,
} from "@/types/opticguard";

// MediaPipe FaceLandmarker 478-landmark indices
export const LEFT_EYE_EAR_INDICES = [362, 385, 387, 263, 373, 380] as const;
export const RIGHT_EYE_EAR_INDICES = [33, 160, 158, 133, 153, 144] as const;

export const LEFT_EYE_CONTOUR = [
  362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398,
];
export const RIGHT_EYE_CONTOUR = [
  33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246,
];

export const DEFAULT_BASELINE: CalibrationBaseline = {
  baselineEAR: 0.29,
  baselineBlinkRate: 16,
  baselineFaceWidth: 0.24,
  baselinePitch: 0,
  baselineLighting: 128,
  calibratedAt: new Date(0).toISOString(),
};

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function dist2D(a: NormalizedLandmark, b: NormalizedLandmark): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

/**
 * Computes Eye Aspect Ratio (EAR) from 6 ordered eye landmarks:
 * [p1 (corner), p2 (upper1), p3 (upper2), p4 (corner), p5 (lower2), p6 (lower1)]
 */
export function computeEAR(
  landmarks: NormalizedLandmark[],
  indices: readonly [number, number, number, number, number, number]
): number {
  const p1 = landmarks[indices[0]];
  const p2 = landmarks[indices[1]];
  const p3 = landmarks[indices[2]];
  const p4 = landmarks[indices[3]];
  const p5 = landmarks[indices[4]];
  const p6 = landmarks[indices[5]];

  if (!p1 || !p2 || !p3 || !p4 || !p5 || !p6) return 0.28;

  const vertical1 = dist2D(p2, p6);
  const vertical2 = dist2D(p3, p5);
  const horizontal = dist2D(p1, p4);

  if (horizontal < 1e-5) return 0.28;
  return (vertical1 + vertical2) / (2 * horizontal);
}

export interface HeadPostureMetrics {
  faceWidth: number;
  distanceStatus: DistanceStatus;
  pitchDeg: number;
  yawDeg: number;
  rollDeg: number;
  postureStatus: PostureStatus;
}

/**
 * Estimates normalized face width (viewing distance proxy) and 3D head orientation
 * (pitch, yaw, roll) from MediaPipe face landmarks.
 */
export function computeHeadPosture(
  landmarks: NormalizedLandmark[],
  baseline: CalibrationBaseline
): HeadPostureMetrics {
  const leftCheek = landmarks[234];
  const rightCheek = landmarks[454];
  const leftEyeOuter = landmarks[33];
  const rightEyeOuter = landmarks[263];
  const forehead = landmarks[10];
  const chin = landmarks[152];
  const noseTip = landmarks[1];

  if (
    !leftCheek ||
    !rightCheek ||
    !leftEyeOuter ||
    !rightEyeOuter ||
    !forehead ||
    !chin ||
    !noseTip
  ) {
    return {
      faceWidth: baseline.baselineFaceWidth,
      distanceStatus: "Optimal",
      pitchDeg: 0,
      yawDeg: 0,
      rollDeg: 0,
      postureStatus: "Aligned",
    };
  }

  const faceWidth = dist2D(leftCheek, rightCheek);
  const ratio = faceWidth / Math.max(0.08, baseline.baselineFaceWidth);

  let distanceStatus: DistanceStatus = "Optimal";
  if (ratio > 1.22) {
    distanceStatus = "Too Close";
  } else if (ratio < 0.78) {
    distanceStatus = "Too Far";
  }

  // Roll: angle between outer eye corners
  const rollDeg =
    (Math.atan2(rightEyeOuter.y - leftEyeOuter.y, rightEyeOuter.x - leftEyeOuter.x) *
      180) /
    Math.PI;

  // Yaw: nose horizontal offset relative to cheek midpoint
  const cheekMidX = (leftCheek.x + rightCheek.x) / 2;
  const yawDeg = ((noseTip.x - cheekMidX) / Math.max(0.08, faceWidth)) * 85;

  // Pitch: vertical position of nose between forehead and chin relative to neutral
  const faceHeight = Math.max(0.08, chin.y - forehead.y);
  const noseRelY = (noseTip.y - forehead.y) / faceHeight;
  const rawPitchDeg = (noseRelY - 0.56) * 110;
  const pitchDeg = rawPitchDeg - baseline.baselinePitch;

  let postureStatus: PostureStatus = "Aligned";
  if (pitchDeg > 11) {
    postureStatus = "Slouching";
  } else if (Math.abs(rollDeg) > 12 || Math.abs(yawDeg) > 18) {
    postureStatus = "Tilted";
  }

  return {
    faceWidth,
    distanceStatus,
    pitchDeg,
    yawDeg,
    rollDeg,
    postureStatus,
  };
}

export interface AmbientLightingMetrics {
  luminance: number;
  contrastStd: number;
  lightingStatus: LightingStatus;
}

/**
 * Samples pixel data from a downscaled offscreen canvas to compute mean relative
 * luminance (0.2126R + 0.7152G + 0.0722B) and contrast standard deviation.
 */
export function analyzeAmbientLighting(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): AmbientLightingMetrics {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const pixelCount = width * height;
  if (pixelCount === 0) {
    return { luminance: 128, contrastStd: 30, lightingStatus: "Optimal" };
  }

  let sum = 0;
  let sumSq = 0;
  // Sample every 2nd pixel for speed on downscaled canvas
  let sampled = 0;
  for (let i = 0; i < data.length; i += 8) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    sum += lum;
    sumSq += lum * lum;
    sampled++;
  }

  const mean = sum / Math.max(1, sampled);
  const variance = Math.max(0, sumSq / Math.max(1, sampled) - mean * mean);
  const contrastStd = Math.sqrt(variance);

  let lightingStatus: LightingStatus = "Optimal";
  if (mean < 65) {
    lightingStatus = "Dim / Low Light";
  } else if (mean > 205 || (mean > 175 && contrastStd > 68)) {
    lightingStatus = "Harsh / High Glare";
  }

  return {
    luminance: Math.round(mean),
    contrastStd: Math.round(contrastStd),
    lightingStatus,
  };
}

/**
 * Stateful rolling-window blink & eye-closure tracker.
 * Distinguishes Full Blinks (>=80% closure), Partial Blinks (35-79%),
 * and Prolonged Fatigue Closures (>500ms).
 */
export class BlinkTracker {
  private isClosed = false;
  private closureStartMs = 0;
  private minEAR = 1;
  private events: BlinkEvent[] = [];

  public reset(): void {
    this.isClosed = false;
    this.closureStartMs = 0;
    this.minEAR = 1;
    this.events = [];
  }

  public update(
    ear: number,
    nowMs: number,
    baselineEAR: number
  ): {
    bpm: number;
    completenessPct: number;
    fullBlinksInWindow: number;
    partialBlinksInWindow: number;
    prolongedClosuresPerMin: number;
  } {
    const openRef = Math.max(0.18, baselineEAR);
    const closeThreshold = openRef * 0.74;
    const reopenThreshold = openRef * 0.81;

    if (!this.isClosed) {
      if (ear < closeThreshold) {
        this.isClosed = true;
        this.closureStartMs = nowMs;
        this.minEAR = ear;
      }
    } else {
      if (ear < this.minEAR) {
        this.minEAR = ear;
      }
      if (ear >= reopenThreshold) {
        const durationMs = nowMs - this.closureStartMs;
        this.isClosed = false;

        // Calculate closure depth relative to open-eye baseline
        // Full closure typically reaches ~0.18 * openRef
        const closedRef = openRef * 0.18;
        const depthRatio = (openRef - this.minEAR) / Math.max(0.05, openRef - closedRef);
        const completenessPct = clamp(Math.round(depthRatio * 100), 0, 100);

        // Filter out noise (<45ms or <35% closure unless prolonged)
        const isProlonged = durationMs > 500;
        if ((durationMs >= 45 && completenessPct >= 35) || isProlonged) {
          this.events.push({
            timestamp: nowMs,
            durationMs,
            minEAR: this.minEAR,
            completenessPct,
            kind: completenessPct >= 80 ? "full" : "partial",
            isProlonged,
          });
        }
      }
    }

    // Prune events older than 60 seconds
    const windowStart = nowMs - 60_000;
    this.events = this.events.filter((e) => e.timestamp >= windowStart);

    const bpm = this.events.length;
    const fullBlinksInWindow = this.events.filter((e) => e.kind === "full").length;
    const partialBlinksInWindow = this.events.filter((e) => e.kind === "partial").length;
    const prolongedClosuresPerMin = this.events.filter((e) => e.isProlonged).length;

    const completenessPct =
      this.events.length > 0
        ? Math.round((fullBlinksInWindow / this.events.length) * 100)
        : 100;

    return {
      bpm,
      completenessPct,
      fullBlinksInWindow,
      partialBlinksInWindow,
      prolongedClosuresPerMin,
    };
  }
}
