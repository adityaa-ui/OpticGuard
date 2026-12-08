"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Lightbulb, Trash2, TrendingUp, Calendar } from "lucide-react";
import { HairlineCard } from "@/components/BlueprintReticles";
import { generateHabitInsights } from "@/lib/storage";
import type { TrendsData } from "@/types/opticguard";

interface TrendsDashboardProps {
  trends: TrendsData;
  onClearData: () => void;
}

export function TrendsDashboard({ trends, onClearData }: TrendsDashboardProps) {
  const insights = generateHabitInsights(trends);

  return (
    <div id="trends" className="space-y-6">
      {/* Header row with RESET DATA button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-white/12 pt-8">
        <div>
          <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#FF3B6B]">
            TELEMETRY ARCHIVE // LOCALSTORAGE
          </span>
          <h2 className="text-xl font-bold tracking-[-0.02em] uppercase text-white mt-1">
            Daily &amp; Weekly Strain Trends
          </h2>
          <p className="font-mono text-[11px] text-white/50 mt-0.5">
            {trends.seeded
              ? "SEEDED WITH 7-DAY SAMPLE HISTORY + LIVE SESSION MINUTES APPENDED"
              : "SHOWING LIVE LOCALLY RECORDED TELEMETRY"}
          </p>
        </div>

        <button
          type="button"
          onClick={onClearData}
          className="inline-flex items-center gap-1.5 px-3 py-2 border border-white/15 hover:border-[#FF3B6B] hover:text-[#FF3B6B] rounded-[2px] font-mono text-[11px] tracking-[0.1em] uppercase text-white/75 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Trash2 className="w-3.5 h-3.5" />
          RESET DATA
        </button>
      </div>

      {/* Automated Habit Insights */}
      <HairlineCard className="p-5">
        <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] uppercase text-[#10B981]">
          <Lightbulb className="w-4 h-4" />
          <span>AUTOMATED HABIT INSIGHTS</span>
        </div>
        <ul className="mt-3 space-y-2">
          {insights.map((text, idx) => (
            <li
              key={idx}
              className="text-sm text-white/80 flex items-start gap-2.5"
            >
              <span className="mt-2 w-1.5 h-1.5 bg-[#FF3B6B] shrink-0" />
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </HairlineCard>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Strain Timeline */}
        <HairlineCard className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-white/50" />
              <h3 className="font-mono text-xs tracking-[0.12em] uppercase text-white">
                DAILY STRAIN TIMELINE (HOURLY)
              </h3>
            </div>
            <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-white/45">
              0–100 RISK
            </span>
          </div>

          <div className="h-64 w-full">
            {trends.hourlyToday.length === 0 ? (
              <div className="h-full flex items-center justify-center font-mono text-xs text-white/40">
                NO HOURLY DATA RECORDED TODAY YET
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={trends.hourlyToday}
                  margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="obsidianRiskGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF3B6B" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255,255,255,0.08)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="hourLabel"
                    tick={{ fontSize: 10, fill: "rgba(255,255,255,0.45)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 10, fill: "rgba(255,255,255,0.45)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0D0D0E",
                      borderColor: "rgba(255,255,255,0.2)",
                      borderRadius: "2px",
                      fontSize: "11px",
                      color: "#fff",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="avgRisk"
                    name="Avg Risk"
                    stroke="#FF3B6B"
                    strokeWidth={2}
                    fill="url(#obsidianRiskGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </HairlineCard>

        {/* Weekly Habit Comparison */}
        <HairlineCard className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-white/50" />
              <h3 className="font-mono text-xs tracking-[0.12em] uppercase text-white">
                WEEKLY HABIT COMPARISON
              </h3>
            </div>
            <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-white/45">
              MINS VS RISK
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={trends.weeklyHistory}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.08)"
                  vertical={false}
                />
                <XAxis
                  dataKey="dayLabel"
                  tick={{ fontSize: 10, fill: "rgba(255,255,255,0.45)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  tick={{ fontSize: 10, fill: "rgba(255,255,255,0.45)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  domain={[0, 100]}
                  tick={{ fontSize: 10, fill: "rgba(255,255,255,0.45)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0D0D0E",
                    borderColor: "rgba(255,255,255,0.2)",
                    borderRadius: "2px",
                    fontSize: "11px",
                    color: "#fff",
                  }}
                />
                <Bar
                  yAxisId="left"
                  dataKey="screenMinutes"
                  name="Screen Mins"
                  fill="rgba(255,255,255,0.22)"
                  barSize={18}
                />
                <Bar
                  yAxisId="left"
                  dataKey="breaksTaken"
                  name="20-20-20 Breaks"
                  fill="#10B981"
                  barSize={10}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="avgRiskScore"
                  name="Avg Risk Score"
                  stroke="#FF3B6B"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "#FF3B6B" }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </HairlineCard>
      </div>
    </div>
  );
}
