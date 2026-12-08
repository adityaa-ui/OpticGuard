export type RiskLevel = "Low" | "Moderate" | "High";

export type DistanceStatus = "Optimal" | "Too Close" | "Too Far";
export type PostureStatus = "Aligned" | "Slouching" | "Tilted";
export type LightingStatus = "Dim / Low Light" | "Optimal" | "Harsh / High Glare";

export interface CalibrationBaseline {
  baselineEAR: number;
  baselineBlinkRate: number;
  baselineFaceWidth: number;
  baselinePitch: number;
  baselineLighting: number;
  calibratedAt: string;
}

export interface BlinkEvent {
  timestamp: number;
  durationMs: number;
  minEAR: number;
  completenessPct: number;
  kind: "full" | "partial";
  isProlonged: boolean;
}

export interface TelemetrySample {
  timestamp: number;
  earLeft: number;
  earRight: number;
  earAvg: number;
  bpm: number;
  completenessPct: number;
  fullBlinksInWindow: number;
  partialBlinksInWindow: number;
  prolongedClosuresPerMin: number;
  faceWidth: number;
  distanceStatus: DistanceStatus;
  pitchDeg: number;
  yawDeg: number;
  rollDeg: number;
  postureStatus: PostureStatus;
  luminance: number;
  contrastStd: number;
  lightingStatus: LightingStatus;
  continuousScreenSec: number;
  faceDetected: boolean;
  fps: number;
}

export interface RiskBreakdown {
  blinkScore: number; // 0-100 sub-score (weight 30%)
  screenTimeScore: number; // 0-100 sub-score (weight 25%)
  postureDistanceScore: number; // 0-100 sub-score (weight 20%)
  fatigueScore: number; // 0-100 sub-score (weight 15%)
  lightingScore: number; // 0-100 sub-score (weight 10%)
  totalScore: number; // 0-100 weighted total
  level: RiskLevel;
  primaryDriver: string;
  drivers: string[];
}

export type AlertCategory =
  | "low_blink"
  | "break_202020"
  | "too_close"
  | "poor_posture"
  | "poor_lighting"
  | "high_risk";

export interface AdvisorAlert {
  id: string;
  category: AlertCategory;
  title: string;
  message: string;
  severity: "info" | "warning" | "critical";
  actionLabel?: string;
  actionType?: "start_202020";
  timestamp: number;
}

export interface HourlyRiskPoint {
  hourLabel: string; // e.g., "09:00"
  hour: number;
  avgRisk: number;
  avgBpm: number;
  samples: number;
}

export interface DailySummary {
  date: string; // YYYY-MM-DD
  dayLabel: string; // e.g., "Mon"
  screenMinutes: number;
  breaksTaken: number;
  avgRiskScore: number;
  avgBlinkRate: number;
  avgCompletenessPct: number;
  lowLightMinutes: number;
}

export interface TrendsData {
  hourlyToday: HourlyRiskPoint[];
  weeklyHistory: DailySummary[];
  seeded: boolean;
}
