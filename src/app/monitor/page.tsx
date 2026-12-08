"use client";

import React, { useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  BatteryCharging,
  Bell,
  BellOff,
  Camera,
  Clock,
  Cpu,
  Pause,
  Play,
  Send,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";
import { useEyeTracker } from "@/hooks/useEyeTracker";
import { ArchitecturalHeader } from "@/components/ArchitecturalHeader";
import { ArchitecturalFooter } from "@/components/ArchitecturalFooter";
import { HairlineCard, ViewportGuides } from "@/components/BlueprintReticles";
import { RiskGauge } from "@/components/RiskGauge";
import { TelemetryCards } from "@/components/TelemetryCards";
import { CalibrationModal } from "@/components/CalibrationModal";
import { BreakTimerModal } from "@/components/BreakTimerModal";
import { TrendsDashboard } from "@/components/TrendsDashboard";

function formatSessionTimer(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function EarSparkline({ values }: { values: number[] }) {
  if (values.length < 2) {
    return (
      <div className="h-10 flex items-center justify-center font-mono text-[10px] text-white/35">
        EAR SPARKLINE // STANDBY
      </div>
    );
  }
  const min = 0.05;
  const max = 0.42;
  const w = 240;
  const h = 36;
  const pts = values
    .map((v, i) => {
      const x = (i / Math.max(1, values.length - 1)) * w;
      const norm = Math.min(1, Math.max(0, (v - min) / (max - min)));
      const y = h - norm * (h - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-10" fill="none">
      <polyline
        points={pts}
        stroke="#FF3B6B"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function MonitorPage() {
  const {
    videoRef,
    overlayCanvasRef,
    status,
    errorMessage,
    showWireframe,
    setShowWireframe,
    baseline,
    telemetry,
    earHistory,
    risk,
    activeAlert,
    snoozedUntilMs,
    trends,
    isCalibrating,
    calibrationProgress,
    isMobile,
    batteryLevel,
    notificationsEnabled,
    notificationPermission,
    iosStandaloneTip,
    startTracking,
    startSimulation,
    startBatterySaver,
    pauseTracking,
    toggleNotifications,
    triggerTestNotification,
    startCalibration,
    cancelCalibration,
    completeBreak,
    dismissAlert,
    snoozeAlerts,
    clearSnooze,
    clearTrendsData,
  } = useEyeTracker();

  const [calibModalOpen, setCalibModalOpen] = useState(false);
  const [breakModalOpen, setBreakModalOpen] = useState(false);
  const [notifHelperDismissed, setNotifHelperDismissed] = useState(false);

  const isWebcamRunning = status === "running";
  const isSimulating = status === "simulating";
  const isBatterySaver = status === "battery_saver";
  const isTracking = isWebcamRunning || isSimulating || isBatterySaver;
  const isInitializing = status === "initializing";
  const isSnoozed = snoozedUntilMs > 0;

  // Listen for Service Worker notification action clicks
  useEffect(() => {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }
    const handler = (event: MessageEvent) => {
      if (event.data?.type === "OPTICGUARD_NOTIFICATION_ACTION") {
        if (event.data.action === "start-break") {
          setBreakModalOpen(true);
        } else if (event.data.action === "snooze") {
          snoozeAlerts(15);
        }
      }
    };
    navigator.serviceWorker.addEventListener("message", handler);
    return () => {
      navigator.serviceWorker.removeEventListener("message", handler);
    };
  }, [snoozeAlerts]);

  const handleExportReport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      system: "OPTICGUARD Cross-Device Eye Strain Monitor",
      deviceProfile: isMobile ? "Mobile (8 FPS)" : "Desktop (12.5 FPS)",
      baseline,
      latestRisk: risk,
      trends,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `opticguard-wellness-report-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-[#0D0D0E] text-white pb-20 md:pb-0">
      <ViewportGuides />
      <ArchitecturalHeader
        variant="monitor"
        onCalibrate={() => setCalibModalOpen(true)}
        onExportReport={handleExportReport}
      />

      <main
        id="live-top"
        className="relative z-20 flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-8 pt-24 pb-16 space-y-6"
      >
        {/* Top HUD Strip */}
        <HairlineCard className="p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Left: Stream Status & Session Timer */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] uppercase">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isWebcamRunning
                      ? "bg-[#10B981] animate-pulse"
                      : isSimulating
                        ? "bg-[#F59E0B] animate-pulse"
                        : isBatterySaver
                          ? "bg-[#10B981]"
                          : "bg-white/30"
                  }`}
                />
                <span className="text-white/85">
                  {isWebcamRunning
                    ? "ON-DEVICE STREAM ACTIVE • 0 FRAMES STORED"
                    : isSimulating
                      ? "DEMO SIMULATION ACTIVE • 0 FRAMES STORED"
                      : isBatterySaver
                        ? "BATTERY SAVER TIMER ACTIVE • CAMERA OFF"
                        : isInitializing
                          ? "INITIALIZING MEDIAPIPE WASM..."
                          : "SENSOR STREAM STANDBY"}
                </span>
              </div>

              <div className="hidden sm:block h-4 w-[1px] bg-white/15" />

              <div className="font-mono text-[11px] tracking-[0.12em] uppercase text-white/60">
                SESSION:{" "}
                <span className="text-white font-semibold tabular-nums">
                  {formatSessionTimer(telemetry.continuousScreenSec)}
                </span>
              </div>

              {batteryLevel !== null && (
                <div className="font-mono text-[11px] tracking-[0.1em] uppercase text-white/50">
                  BAT: <span className="text-white">{batteryLevel}%</span>
                </div>
              )}
            </div>

            {/* Right: Notification ON/OFF Toggle + Test Button */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void toggleNotifications()}
                className={`min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 border rounded-[2px] font-mono text-[11px] font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                  notificationsEnabled
                    ? "border-[#10B981]/60 bg-[#10B981]/10 text-[#10B981]"
                    : "border-white/20 bg-[#0D0D0E] text-white/60 hover:text-white"
                }`}
                aria-pressed={notificationsEnabled}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    notificationsEnabled ? "bg-[#10B981]" : "bg-zinc-500"
                  }`}
                />
                {notificationsEnabled ? (
                  <Bell className="w-3.5 h-3.5" />
                ) : (
                  <BellOff className="w-3.5 h-3.5" />
                )}
                <span>NOTIFICATIONS: {notificationsEnabled ? "ON" : "OFF"}</span>
              </button>

              <button
                type="button"
                onClick={() => void triggerTestNotification()}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 border border-white/15 hover:border-white/45 rounded-[2px] font-mono text-[10px] tracking-[0.1em] uppercase text-white/75 hover:text-white cursor-pointer"
                title="Send a test system notification"
              >
                <Send className="w-3 h-3" />
                TEST NOTIFICATION
              </button>
            </div>
          </div>

          {/* Second HUD Row: Mode Controls */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                if (isTracking) pauseTracking();
                else void startTracking();
              }}
              disabled={isInitializing}
              className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] font-mono text-[11px] font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer disabled:opacity-50 ${
                isTracking
                  ? "border border-white/25 text-white hover:bg-white/10"
                  : "bg-white text-[#0D0D0E] hover:bg-white/90"
              }`}
            >
              {isTracking ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  PAUSE
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  {isInitializing ? "LOADING..." : "START WEBCAM"}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                if (isSimulating) pauseTracking();
                else startSimulation();
              }}
              className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 border rounded-[2px] font-mono text-[11px] tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                isSimulating
                  ? "border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]"
                  : "border-white/15 text-white/70 hover:text-white hover:border-white/40"
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              {isSimulating ? "STOP DEMO" : "DEMO SIMULATION"}
            </button>

            <button
              type="button"
              onClick={() => {
                if (isBatterySaver) pauseTracking();
                else startBatterySaver();
              }}
              className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 border rounded-[2px] font-mono text-[11px] tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                isBatterySaver
                  ? "border-[#10B981] bg-[#10B981]/15 text-[#10B981]"
                  : "border-white/15 text-white/70 hover:text-white hover:border-white/40"
              }`}
            >
              <BatteryCharging className="w-3.5 h-3.5" />
              {isBatterySaver ? "STOP BATTERY SAVER" : "BATTERY SAVER TIMER"}
            </button>

            <button
              type="button"
              onClick={() => setCalibModalOpen(true)}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 border border-white/15 hover:border-white/40 rounded-[2px] font-mono text-[11px] tracking-[0.1em] uppercase text-white/80 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#FF3B6B]" />
              CALIBRATE (15S)
            </button>

            <button
              type="button"
              onClick={() => setBreakModalOpen(true)}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 border border-white/15 hover:border-[#10B981] hover:text-[#10B981] rounded-[2px] font-mono text-[11px] tracking-[0.1em] uppercase text-white/80 cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5" />
              20-20-20 BREAK
            </button>

            <button
              type="button"
              onClick={() => {
                if (isSnoozed) clearSnooze();
                else snoozeAlerts(15);
              }}
              className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 border rounded-[2px] font-mono text-[11px] tracking-[0.1em] uppercase cursor-pointer ${
                isSnoozed
                  ? "border-[#FF3B6B]/60 bg-[#FF3B6B]/10 text-[#FF3B6B]"
                  : "border-white/15 text-white/70 hover:text-white"
              }`}
            >
              <BellOff className="w-3.5 h-3.5" />
              {isSnoozed ? "SNOOZED (15M)" : "SNOOZE (15M)"}
            </button>
          </div>
        </HairlineCard>

        {/* Permission Denied Helper / iOS Home Screen Tip */}
        {notificationsEnabled &&
          notificationPermission === "denied" &&
          !notifHelperDismissed && (
            <HairlineCard className="p-4 flex items-start justify-between gap-3 border-[#F59E0B]/40">
              <div className="space-y-1">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#F59E0B]">
                  OS NOTIFICATIONS BLOCKED — USING IN-APP AUDIO &amp; HAPTICS
                </p>
                <p className="text-xs text-white/70">
                  Browser notification permission is currently denied. To enable
                  system tray/lock-screen alerts, open your browser site settings
                  and allow Notifications for this site. In-app banners, chimes,
                  and vibration remain active.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNotifHelperDismissed(true)}
                className="p-1.5 text-white/50 hover:text-white cursor-pointer"
                aria-label="Close notification tip"
              >
                <X className="w-4 h-4" />
              </button>
            </HairlineCard>
          )}

        {iosStandaloneTip && notificationsEnabled && (
          <HairlineCard className="p-4 flex items-center gap-3 border-white/20">
            <Smartphone className="w-4 h-4 text-[#10B981] shrink-0" />
            <p className="text-xs text-white/75">
              <strong>iOS Tip:</strong> Tap <strong>Share → Add to Home Screen</strong>{" "}
              for iOS lock-screen notifications. In-app audio &amp; visual alerts
              are active now.
            </p>
          </HairlineCard>
        )}

        {/* Adaptive Alert Banner */}
        {activeAlert && (
          <HairlineCard
            active
            className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <Sparkles className="w-4 h-4 text-[#FF3B6B] shrink-0 mt-0.5" />
              <div>
                <p className="font-mono text-xs font-semibold tracking-[0.1em] uppercase text-white">
                  {activeAlert.title}
                </p>
                <p className="text-xs text-white/75 mt-1">{activeAlert.message}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {activeAlert.actionType === "start_202020" && (
                <button
                  type="button"
                  onClick={() => setBreakModalOpen(true)}
                  className="min-h-[44px] px-3 py-1.5 bg-white text-[#0D0D0E] font-mono text-[11px] font-semibold uppercase tracking-[0.1em] cursor-pointer"
                >
                  START 20-20-20
                </button>
              )}
              <button
                type="button"
                onClick={dismissAlert}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-white/60 hover:text-white cursor-pointer"
                aria-label="Dismiss alert"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </HairlineCard>
        )}

        {/* Camera Error Fallback */}
        {errorMessage && (
          <HairlineCard
            active
            className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#FF3B6B]">
                CAMERA ACCESS UNAVAILABLE
              </p>
              <p className="text-xs text-white/75 mt-1">{errorMessage}</p>
            </div>
            <button
              type="button"
              onClick={startSimulation}
              className="min-h-[44px] px-3.5 py-2 bg-white text-[#0D0D0E] font-mono text-[11px] font-semibold uppercase tracking-[0.1em] cursor-pointer shrink-0"
            >
              USE DEMO SIMULATION
            </button>
          </HairlineCard>
        )}

        {/* Primary Telemetry Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-9 space-y-6">
            <RiskGauge risk={risk} isTracking={isTracking} />
            <TelemetryCards
              telemetry={telemetry}
              baseline={baseline}
              isTracking={isTracking}
              onStartBreak={() => setBreakModalOpen(true)}
            />
          </div>

          <div className="lg:col-span-3 space-y-4">
            <HairlineCard className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Camera className="w-4 h-4 text-white/50" />
                  <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-white">
                    OPTICAL SENSOR
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowWireframe((v) => !v)}
                  className={`px-2 py-1 border font-mono text-[10px] tracking-[0.1em] uppercase cursor-pointer ${
                    showWireframe
                      ? "border-[#FF3B6B] bg-[#FF3B6B]/15 text-[#FF3B6B]"
                      : "border-white/15 text-white/50"
                  }`}
                >
                  {showWireframe ? "MESH ON" : "MESH OFF"}
                </button>
              </div>

              <div className="relative aspect-[4/3] w-full bg-[#0D0D0E] border border-white/10 overflow-hidden flex items-center justify-center">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className={`w-full h-full object-cover -scale-x-100 ${
                    isWebcamRunning ? "opacity-100" : "opacity-0"
                  }`}
                />
                <canvas
                  ref={overlayCanvasRef}
                  className="absolute inset-0 w-full h-full object-cover -scale-x-100 pointer-events-none"
                />
                {!isWebcamRunning && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 bg-blueprint-grid">
                    {isSimulating ? (
                      <>
                        <Cpu className="w-6 h-6 text-[#F59E0B] mb-2" />
                        <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#F59E0B]">
                          SIMULATION STREAM
                        </p>
                        <p className="font-mono text-[10px] text-white/50 mt-1">
                          SYNTHETIC 478-MESH ACTIVE
                        </p>
                      </>
                    ) : isBatterySaver ? (
                      <>
                        <BatteryCharging className="w-6 h-6 text-[#10B981] mb-2" />
                        <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#10B981]">
                          BATTERY SAVER
                        </p>
                        <p className="font-mono text-[10px] text-white/50 mt-1">
                          AUDIO &amp; TIMER ONLY
                        </p>
                      </>
                    ) : (
                      <>
                        <Camera className="w-6 h-6 text-white/35 mb-2" />
                        <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-white/60">
                          {isInitializing ? "LOADING WASM..." : "CAMERA STANDBY"}
                        </p>
                      </>
                    )}
                  </div>
                )}
              </div>

              <div className="border border-white/10 bg-[#0D0D0E] px-2 py-1.5">
                <div className="flex items-center justify-between font-mono text-[10px] text-white/45 mb-1">
                  <span>EAR WAVEFORM</span>
                  <span>{isTracking ? telemetry.earAvg.toFixed(3) : "--"}</span>
                </div>
                <EarSparkline values={earHistory} />
              </div>

              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.1em] uppercase text-white/50">
                <span>
                  {!isTracking
                    ? "IDLE"
                    : telemetry.faceDetected
                      ? "FACE LOCKED"
                      : "SEARCHING..."}
                </span>
                <span className="tabular-nums">
                  {isTracking
                    ? `${telemetry.fps} FPS (${isMobile ? "MOB" : "DSK"})`
                    : "0 FPS"}
                </span>
              </div>
            </HairlineCard>
          </div>
        </div>

        <TrendsDashboard trends={trends} onClearData={clearTrendsData} />
      </main>

      <ArchitecturalFooter />

      {/* Mobile Bottom Navigation Dock (< 768px) */}
      <nav
        aria-label="Mobile quick controls"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-white/15 bg-[#0D0D0E]/95 backdrop-blur-md px-2 py-1.5 grid grid-cols-4 gap-1"
      >
        <a
          href="#live-top"
          className="min-h-[44px] flex flex-col items-center justify-center gap-1 font-mono text-[10px] tracking-[0.08em] uppercase text-white/80 hover:text-white"
        >
          <Activity className="w-4 h-4" />
          <span>MONITOR</span>
        </a>
        <a
          href="#trends"
          className="min-h-[44px] flex flex-col items-center justify-center gap-1 font-mono text-[10px] tracking-[0.08em] uppercase text-white/80 hover:text-white"
        >
          <BarChart3 className="w-4 h-4" />
          <span>TRENDS</span>
        </a>
        <button
          type="button"
          onClick={() => setCalibModalOpen(true)}
          className="min-h-[44px] flex flex-col items-center justify-center gap-1 font-mono text-[10px] tracking-[0.08em] uppercase text-white/80 hover:text-white cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4 text-[#FF3B6B]" />
          <span>CALIBRATE</span>
        </button>
        <button
          type="button"
          onClick={() => void toggleNotifications()}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-1 font-mono text-[10px] tracking-[0.08em] uppercase cursor-pointer ${
            notificationsEnabled ? "text-[#10B981]" : "text-white/60"
          }`}
        >
          {notificationsEnabled ? (
            <Bell className="w-4 h-4" />
          ) : (
            <BellOff className="w-4 h-4" />
          )}
          <span>{notificationsEnabled ? "NOTIF ON" : "NOTIF OFF"}</span>
        </button>
      </nav>

      <CalibrationModal
        isOpen={calibModalOpen}
        isTracking={isTracking}
        isCalibrating={isCalibrating}
        progress={calibrationProgress}
        baseline={baseline}
        onStartCalibration={startCalibration}
        onCancelCalibration={cancelCalibration}
        onStartCamera={() => {
          void startTracking();
        }}
        onClose={() => setCalibModalOpen(false)}
      />

      <BreakTimerModal
        isOpen={breakModalOpen}
        onComplete={() => {
          completeBreak();
          setBreakModalOpen(false);
        }}
        onClose={() => setBreakModalOpen(false)}
      />
    </div>
  );
}
