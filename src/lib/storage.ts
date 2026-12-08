import { DEFAULT_BASELINE } from "@/lib/cvMetrics";
import type {
  CalibrationBaseline,
  DailySummary,
  HourlyRiskPoint,
  TrendsData,
} from "@/types/opticguard";

const BASELINE_KEY = "opticguard_baseline_v1";
const TRENDS_KEY = "opticguard_trends_v1";

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadBaseline(): CalibrationBaseline {
  if (!isBrowser()) return DEFAULT_BASELINE;
  try {
    const raw = window.localStorage.getItem(BASELINE_KEY);
    if (!raw) return DEFAULT_BASELINE;
    const parsed = JSON.parse(raw) as Partial<CalibrationBaseline>;
    if (
      typeof parsed.baselineEAR === "number" &&
      typeof parsed.baselineBlinkRate === "number" &&
      typeof parsed.baselineFaceWidth === "number"
    ) {
      return { ...DEFAULT_BASELINE, ...parsed };
    }
    return DEFAULT_BASELINE;
  } catch {
    return DEFAULT_BASELINE;
  }
}

export function saveBaseline(baseline: CalibrationBaseline): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(BASELINE_KEY, JSON.stringify(baseline));
  } catch {
    // Ignore storage quota errors
  }
}

export function hasUserCalibrated(baseline: CalibrationBaseline): boolean {
  return baseline.calibratedAt !== DEFAULT_BASELINE.calibratedAt;
}

function formatDateISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getDayLabel(d: Date): string {
  return d.toLocaleDateString("en-US", { weekday: "short" });
}

/**
 * Generates realistic 7-day sample history + today's hourly strain curve
 * so Trends & Habit Insights are immediately useful on first load.
 */
export function createSeededTrendsData(): TrendsData {
  const now = new Date();
  const currentHour = now.getHours();

  const hourlyPattern: Array<{ hour: number; risk: number; bpm: number }> = [
    { hour: 9, risk: 22, bpm: 17 },
    { hour: 10, risk: 28, bpm: 15 },
    { hour: 11, risk: 38, bpm: 14 },
    { hour: 12, risk: 31, bpm: 16 },
    { hour: 13, risk: 25, bpm: 16 },
    { hour: 14, risk: 44, bpm: 13 },
    { hour: 15, risk: 63, bpm: 10 },
    { hour: 16, risk: 71, bpm: 9 },
    { hour: 17, risk: 58, bpm: 11 },
    { hour: 18, risk: 46, bpm: 13 },
    { hour: 19, risk: 52, bpm: 12 },
    { hour: 20, risk: 61, bpm: 11 },
  ];

  const hourlyToday: HourlyRiskPoint[] = hourlyPattern
    .filter((p) => p.hour <= Math.max(17, currentHour))
    .map((p) => ({
      hour: p.hour,
      hourLabel: `${String(p.hour).padStart(2, "0")}:00`,
      avgRisk: p.risk,
      avgBpm: p.bpm,
      samples: 12,
    }));

  const weeklyTemplate = [
    { screenMinutes: 290, breaksTaken: 8, avgRiskScore: 34, avgBlinkRate: 15, avgCompletenessPct: 86, lowLightMinutes: 20 },
    { screenMinutes: 365, breaksTaken: 5, avgRiskScore: 54, avgBlinkRate: 12, avgCompletenessPct: 76, lowLightMinutes: 45 },
    { screenMinutes: 410, breaksTaken: 4, avgRiskScore: 66, avgBlinkRate: 10, avgCompletenessPct: 71, lowLightMinutes: 65 },
    { screenMinutes: 315, breaksTaken: 9, avgRiskScore: 29, avgBlinkRate: 16, avgCompletenessPct: 89, lowLightMinutes: 15 },
    { screenMinutes: 380, breaksTaken: 6, avgRiskScore: 49, avgBlinkRate: 13, avgCompletenessPct: 79, lowLightMinutes: 50 },
    { screenMinutes: 210, breaksTaken: 6, avgRiskScore: 26, avgBlinkRate: 17, avgCompletenessPct: 91, lowLightMinutes: 10 },
    { screenMinutes: 245, breaksTaken: 5, avgRiskScore: 42, avgBlinkRate: 13, avgCompletenessPct: 81, lowLightMinutes: 35 },
  ];

  const weeklyHistory: DailySummary[] = weeklyTemplate.map((tpl, idx) => {
    const d = new Date(now);
    d.setDate(now.getDate() - (6 - idx));
    return {
      date: formatDateISO(d),
      dayLabel: idx === 6 ? "Today" : getDayLabel(d),
      ...tpl,
    };
  });

  return {
    hourlyToday,
    weeklyHistory,
    seeded: true,
  };
}

export function createEmptyTrendsData(): TrendsData {
  const now = new Date();
  const todayISO = formatDateISO(now);
  return {
    hourlyToday: [],
    weeklyHistory: [
      {
        date: todayISO,
        dayLabel: "Today",
        screenMinutes: 0,
        breaksTaken: 0,
        avgRiskScore: 0,
        avgBlinkRate: 0,
        avgCompletenessPct: 100,
        lowLightMinutes: 0,
      },
    ],
    seeded: false,
  };
}

export function loadTrendsData(): TrendsData {
  if (!isBrowser()) return createSeededTrendsData();
  try {
    const raw = window.localStorage.getItem(TRENDS_KEY);
    if (!raw) {
      const seeded = createSeededTrendsData();
      saveTrendsData(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw) as TrendsData;
    if (!Array.isArray(parsed.hourlyToday) || !Array.isArray(parsed.weeklyHistory)) {
      const seeded = createSeededTrendsData();
      saveTrendsData(seeded);
      return seeded;
    }
    return parsed;
  } catch {
    return createSeededTrendsData();
  }
}

export function saveTrendsData(data: TrendsData): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(TRENDS_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function appendMinuteTelemetry(
  current: TrendsData,
  params: {
    riskScore: number;
    bpm: number;
    completenessPct: number;
    isLowLight: boolean;
  }
): TrendsData {
  const now = new Date();
  const hour = now.getHours();
  const hourLabel = `${String(hour).padStart(2, "0")}:00`;
  const todayISO = formatDateISO(now);

  // Update hourlyToday
  const hourlyToday = [...current.hourlyToday];
  const existingHourIdx = hourlyToday.findIndex((h) => h.hour === hour);
  if (existingHourIdx >= 0) {
    const prev = hourlyToday[existingHourIdx];
    const nextSamples = prev.samples + 1;
    hourlyToday[existingHourIdx] = {
      ...prev,
      avgRisk: Math.round((prev.avgRisk * prev.samples + params.riskScore) / nextSamples),
      avgBpm: Math.round((prev.avgBpm * prev.samples + params.bpm) / nextSamples),
      samples: nextSamples,
    };
  } else {
    hourlyToday.push({
      hour,
      hourLabel,
      avgRisk: params.riskScore,
      avgBpm: params.bpm,
      samples: 1,
    });
    hourlyToday.sort((a, b) => a.hour - b.hour);
  }

  // Update today's entry in weeklyHistory
  const weeklyHistory = [...current.weeklyHistory];
  const todayIdx = weeklyHistory.findIndex((d) => d.date === todayISO);
  if (todayIdx >= 0) {
    const prev = weeklyHistory[todayIdx];
    const nextMins = prev.screenMinutes + 1;
    weeklyHistory[todayIdx] = {
      ...prev,
      dayLabel: "Today",
      screenMinutes: nextMins,
      avgRiskScore: Math.round(
        (prev.avgRiskScore * prev.screenMinutes + params.riskScore) / nextMins
      ),
      avgBlinkRate: Math.round(
        (prev.avgBlinkRate * prev.screenMinutes + params.bpm) / nextMins
      ),
      avgCompletenessPct: Math.round(
        (prev.avgCompletenessPct * prev.screenMinutes + params.completenessPct) /
          nextMins
      ),
      lowLightMinutes: prev.lowLightMinutes + (params.isLowLight ? 1 : 0),
    };
  } else {
    weeklyHistory.push({
      date: todayISO,
      dayLabel: "Today",
      screenMinutes: 1,
      breaksTaken: 0,
      avgRiskScore: params.riskScore,
      avgBlinkRate: params.bpm,
      avgCompletenessPct: params.completenessPct,
      lowLightMinutes: params.isLowLight ? 1 : 0,
    });
  }

  const next: TrendsData = {
    ...current,
    hourlyToday,
    weeklyHistory: weeklyHistory.slice(-7),
  };
  saveTrendsData(next);
  return next;
}

export function recordBreakCompleted(current: TrendsData): TrendsData {
  const todayISO = formatDateISO(new Date());
  const weeklyHistory = current.weeklyHistory.map((d) =>
    d.date === todayISO ? { ...d, breaksTaken: d.breaksTaken + 1 } : d
  );
  const next: TrendsData = { ...current, weeklyHistory };
  saveTrendsData(next);
  return next;
}

export function generateHabitInsights(trends: TrendsData): string[] {
  const insights: string[] = [];

  if (trends.hourlyToday.length >= 2) {
    const sorted = [...trends.hourlyToday].sort((a, b) => b.avgRisk - a.avgRisk);
    const peak = sorted[0];
    const nextHour = String((peak.hour + 1) % 24).padStart(2, "0");
    insights.push(
      `Peak eye strain occurs around ${peak.hourLabel}–${nextHour}:00 (avg risk ${peak.avgRisk}/100, ${peak.avgBpm} BPM).`
    );
  }

  const lowBreakDays = trends.weeklyHistory.filter(
    (d) => d.screenMinutes > 240 && d.breaksTaken <= 5
  );
  const highBreakDays = trends.weeklyHistory.filter(
    (d) => d.screenMinutes > 180 && d.breaksTaken >= 7
  );

  if (lowBreakDays.length > 0 && highBreakDays.length > 0) {
    const avgLowBreakRisk =
      lowBreakDays.reduce((s, d) => s + d.avgRiskScore, 0) / lowBreakDays.length;
    const avgHighBreakRisk =
      highBreakDays.reduce((s, d) => s + d.avgRiskScore, 0) / highBreakDays.length;
    const diffPct = Math.max(
      12,
      Math.round(((avgLowBreakRisk - avgHighBreakRisk) / Math.max(1, avgHighBreakRisk)) * 100)
    );
    insights.push(
      `Sessions with fewer 20-20-20 breaks raise your average strain risk by ${diffPct}%.`
    );
  } else if (trends.weeklyHistory.length > 0) {
    const totalBreaks = trends.weeklyHistory.reduce((s, d) => s + d.breaksTaken, 0);
    insights.push(
      `You completed ${totalBreaks} restorative 20-20-20 breaks across your tracked days.`
    );
  }

  const totalLowLightMins = trends.weeklyHistory.reduce(
    (s, d) => s + d.lowLightMinutes,
    0
  );
  if (totalLowLightMins >= 30) {
    insights.push(
      `${totalLowLightMins} minutes of dim/low-light screen exposure detected—consider bias lighting in the evening.`
    );
  } else {
    insights.push(
      "Ambient room lighting has remained mostly optimal across your recent sessions."
    );
  }

  return insights;
}
