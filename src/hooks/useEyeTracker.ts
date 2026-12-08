"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  FaceLandmarker,
  FilesetResolver,
  type NormalizedLandmark,
} from "@mediapipe/tasks-vision";
import {
  analyzeAmbientLighting,
  BlinkTracker,
  computeEAR,
  computeHeadPosture,
  DEFAULT_BASELINE,
  LEFT_EYE_CONTOUR,
  LEFT_EYE_EAR_INDICES,
  RIGHT_EYE_CONTOUR,
  RIGHT_EYE_EAR_INDICES,
} from "@/lib/cvMetrics";
import { RollingRiskEngine } from "@/lib/riskEngine";
import { AdaptiveAdvisor } from "@/lib/advisor";
import {
  appendMinuteTelemetry,
  createEmptyTrendsData,
  loadBaseline,
  loadTrendsData,
  recordBreakCompleted,
  saveBaseline,
  saveTrendsData,
} from "@/lib/storage";
import {
  dispatchSystemNotification,
  getNotificationPermission,
  isIosSafariOutsidePwa,
  loadNotificationsEnabled,
  type NotificationPermissionState,
  registerServiceWorker,
  requestNotificationPermission,
  saveNotificationsEnabled,
  sendTestNotification,
} from "@/lib/notifications";
import type {
  AdvisorAlert,
  CalibrationBaseline,
  RiskBreakdown,
  TelemetrySample,
  TrendsData,
} from "@/types/opticguard";

export type TrackerStatus =
  | "idle"
  | "initializing"
  | "running"
  | "simulating"
  | "battery_saver"
  | "paused"
  | "permission_denied"
  | "error";

const DESKTOP_INTERVAL_MS = 80; // ~12.5 FPS on desktop
const MOBILE_INTERVAL_MS = 125; // ~8 FPS on mobile to save battery/thermals
const LIGHTING_SAMPLE_INTERVAL_MS = 2000;
const AUTO_BREAK_AWAY_SEC = 20;

const INITIAL_TELEMETRY: TelemetrySample = {
  timestamp: 0,
  earLeft: 0.29,
  earRight: 0.29,
  earAvg: 0.29,
  bpm: 16,
  completenessPct: 100,
  fullBlinksInWindow: 0,
  partialBlinksInWindow: 0,
  prolongedClosuresPerMin: 0,
  faceWidth: 0.24,
  distanceStatus: "Optimal",
  pitchDeg: 0,
  yawDeg: 0,
  rollDeg: 0,
  postureStatus: "Aligned",
  luminance: 128,
  contrastStd: 32,
  lightingStatus: "Optimal",
  continuousScreenSec: 0,
  faceDetected: false,
  fps: 0,
};

const INITIAL_RISK: RiskBreakdown = {
  blinkScore: 0,
  screenTimeScore: 0,
  postureDistanceScore: 0,
  fatigueScore: 0,
  lightingScore: 0,
  totalScore: 0,
  level: "Low",
  primaryDriver: "Start monitoring to analyze eye strain risk",
  drivers: [],
};

const INITIAL_TRENDS: TrendsData = {
  hourlyToday: [],
  weeklyHistory: [],
  seeded: false,
};

interface CalibrationBuffer {
  active: boolean;
  startedAt: number;
  ears: number[];
  faceWidths: number[];
  pitches: number[];
  luminances: number[];
  initialBlinks: number;
}

export function useEyeTracker() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const landmarkerRef = useRef<FaceLandmarker | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const simIntervalRef = useRef<number | null>(null);

  const blinkTrackerRef = useRef(new BlinkTracker());
  const riskEngineRef = useRef(new RollingRiskEngine());
  const advisorRef = useRef(new AdaptiveAdvisor());

  const [status, setStatus] = useState<TrackerStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showWireframe, setShowWireframe] = useState<boolean>(true);
  const showWireframeRef = useRef<boolean>(true);

  const [baseline, setBaseline] = useState<CalibrationBaseline>(DEFAULT_BASELINE);
  const baselineRef = useRef<CalibrationBaseline>(DEFAULT_BASELINE);

  const [telemetry, setTelemetry] = useState<TelemetrySample>(INITIAL_TELEMETRY);
  const [earHistory, setEarHistory] = useState<number[]>([]);
  const [risk, setRisk] = useState<RiskBreakdown>(INITIAL_RISK);
  const [activeAlert, setActiveAlert] = useState<AdvisorAlert | null>(null);
  const [snoozedUntilMs, setSnoozedUntilMs] = useState<number>(0);
  const [trends, setTrends] = useState<TrendsData>(INITIAL_TRENDS);

  const [calibrationProgress, setCalibrationProgress] = useState<number>(0);
  const [isCalibrating, setIsCalibrating] = useState<boolean>(false);

  const [isMobile, setIsMobile] = useState<boolean>(false);
  const isMobileRef = useRef<boolean>(false);
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(false);
  const notificationsEnabledRef = useRef<boolean>(false);
  const [notificationPermission, setNotificationPermission] =
    useState<NotificationPermissionState>("default");
  const [iosStandaloneTip, setIosStandaloneTip] = useState<boolean>(false);

  const calibRef = useRef<CalibrationBuffer>({
    active: false,
    startedAt: 0,
    ears: [],
    faceWidths: [],
    pitches: [],
    luminances: [],
    initialBlinks: 0,
  });

  // Timing refs
  const lastFrameTimeRef = useRef<number>(0);
  const lastVideoTimestampRef = useRef<number>(0);
  const lastLightingTimeRef = useRef<number>(0);
  const lastLightingResultRef = useRef({
    luminance: 128,
    contrastStd: 32,
    lightingStatus: "Optimal" as TelemetrySample["lightingStatus"],
  });
  const continuousScreenSecRef = useRef<number>(0);
  const awaySecRef = useRef<number>(0);
  const lastTickSecRef = useRef<number>(0);
  const lastMinutePersistRef = useRef<number>(0);
  const latestSampleRef = useRef<TelemetrySample>(INITIAL_TELEMETRY);
  const latestRiskRef = useRef<RiskBreakdown>(INITIAL_RISK);

  useEffect(() => {
    showWireframeRef.current = showWireframe;
  }, [showWireframe]);

  useEffect(() => {
    const loaded = loadBaseline();
    setBaseline(loaded);
    baselineRef.current = loaded;
    setTrends(loadTrendsData());

    const mobile =
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
      ) || window.innerWidth < 768;
    setIsMobile(mobile);
    isMobileRef.current = mobile;

    const notifPref = loadNotificationsEnabled();
    setNotificationsEnabled(notifPref);
    notificationsEnabledRef.current = notifPref;
    setNotificationPermission(getNotificationPermission());
    setIosStandaloneTip(isIosSafariOutsidePwa());

    void registerServiceWorker();

    // Battery API monitoring when supported
    const navWithBattery = navigator as unknown as {
      getBattery?: () => Promise<{
        level: number;
        addEventListener: (ev: string, cb: () => void) => void;
      }>;
    };
    if (typeof navWithBattery.getBattery === "function") {
      void navWithBattery
        .getBattery()
        .then((bat) => {
          setBatteryLevel(Math.round(bat.level * 100));
          bat.addEventListener("levelchange", () => {
            setBatteryLevel(Math.round(bat.level * 100));
          });
        })
        .catch(() => {});
    }
  }, []);

  const drawWireframe = useCallback((landmarks: NormalizedLandmark[] | null) => {
    const canvas = overlayCanvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!showWireframeRef.current || !landmarks) return;

    const w = canvas.width;
    const h = canvas.height;

    const drawContour = (indices: number[], color: string) => {
      ctx.beginPath();
      indices.forEach((idx, i) => {
        const pt = landmarks[idx];
        if (!pt) return;
        const x = pt.x * w;
        const y = pt.y * h;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    };

    drawContour(LEFT_EYE_CONTOUR, "rgba(16, 185, 129, 0.85)");
    drawContour(RIGHT_EYE_CONTOUR, "rgba(16, 185, 129, 0.85)");

    // Subtle nose-to-forehead posture axis
    const forehead = landmarks[10];
    const chin = landmarks[152];
    const leftCheek = landmarks[234];
    const rightCheek = landmarks[454];
    if (forehead && chin && leftCheek && rightCheek) {
      ctx.beginPath();
      ctx.moveTo(forehead.x * w, forehead.y * h);
      ctx.lineTo(chin.x * w, chin.y * h);
      ctx.moveTo(leftCheek.x * w, leftCheek.y * h);
      ctx.lineTo(rightCheek.x * w, rightCheek.y * h);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const ensureLandmarker = useCallback(async (): Promise<FaceLandmarker> => {
    if (landmarkerRef.current) return landmarkerRef.current;

    const origError = console.error;
    console.error = (...args: unknown[]) => {
      if (typeof args[0] === "string" && args[0].startsWith("INFO:")) {
        return;
      }
      origError(...args);
    };

    try {
      const vision = await FilesetResolver.forVisionTasks("/mediapipe/wasm");
      try {
        const lm = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "/mediapipe/face_landmarker.task",
            delegate: "GPU",
          },
          runningMode: "VIDEO",
          numFaces: 1,
        });
        landmarkerRef.current = lm;
        return lm;
      } catch {
        const lm = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "/mediapipe/face_landmarker.task",
            delegate: "CPU",
          },
          runningMode: "VIDEO",
          numFaces: 1,
        });
        landmarkerRef.current = lm;
        return lm;
      }
    } finally {
      console.error = origError;
    }
  }, []);

  const processLoop = useCallback(() => {
    const loop = (nowMs: number) => {
      rafRef.current = requestAnimationFrame(loop);

      const video = videoRef.current;
      const landmarker = landmarkerRef.current;
      if (
        !video ||
        !landmarker ||
        video.readyState < 2 ||
        video.videoWidth === 0 ||
        video.videoHeight === 0
      ) {
        return;
      }

      const delta = nowMs - lastFrameTimeRef.current;
      const targetInterval = isMobileRef.current
        ? MOBILE_INTERVAL_MS
        : DESKTOP_INTERVAL_MS;
      if (delta < targetInterval) return;
      const fps = delta > 0 ? Math.round(1000 / delta) : 12;
      lastFrameTimeRef.current = nowMs;

      const wallNow = Date.now();

      // 1. Sample ambient lighting every 2 seconds using downscaled offscreen canvas
      if (wallNow - lastLightingTimeRef.current >= LIGHTING_SAMPLE_INTERVAL_MS) {
        lastLightingTimeRef.current = wallNow;
        if (!offscreenCanvasRef.current) {
          offscreenCanvasRef.current = document.createElement("canvas");
          offscreenCanvasRef.current.width = 64;
          offscreenCanvasRef.current.height = 48;
        }
        const offCtx = offscreenCanvasRef.current.getContext("2d", {
          willReadFrequently: true,
        });
        if (offCtx) {
          offCtx.drawImage(video, 0, 0, 64, 48);
          lastLightingResultRef.current = analyzeAmbientLighting(offCtx, 64, 48);
        }
      }

      // 2. Run MediaPipe FaceLandmarker strictly in-memory
      const timestampMs = Math.max(
        lastVideoTimestampRef.current + 1,
        Math.round(nowMs)
      );
      lastVideoTimestampRef.current = timestampMs;

      const origError = console.error;
      console.error = (...args: unknown[]) => {
        if (typeof args[0] === "string" && args[0].startsWith("INFO:")) {
          return;
        }
        origError(...args);
      };
      let result;
      try {
        result = landmarker.detectForVideo(video, timestampMs);
      } finally {
        console.error = origError;
      }
      const landmarks = result.faceLandmarks?.[0] ?? null;
      const faceDetected = Boolean(landmarks);

      drawWireframe(landmarks);

      // 3. Continuous screen time & auto-break detection
      if (lastTickSecRef.current === 0) {
        lastTickSecRef.current = wallNow;
      }
      const elapsedSec = (wallNow - lastTickSecRef.current) / 1000;
      lastTickSecRef.current = wallNow;

      const isTabVisible =
        typeof document === "undefined" || document.visibilityState === "visible";

      if (faceDetected && isTabVisible) {
        awaySecRef.current = 0;
        continuousScreenSecRef.current += elapsedSec;
      } else {
        awaySecRef.current += elapsedSec;
        if (awaySecRef.current >= AUTO_BREAK_AWAY_SEC) {
          continuousScreenSecRef.current = 0;
        }
      }

      const activeBaseline = baselineRef.current;
      let sample: TelemetrySample;

      if (landmarks) {
        const earLeft = computeEAR(landmarks, LEFT_EYE_EAR_INDICES);
        const earRight = computeEAR(landmarks, RIGHT_EYE_EAR_INDICES);
        const earAvg = (earLeft + earRight) / 2;

        const blinkStats = blinkTrackerRef.current.update(
          earAvg,
          wallNow,
          activeBaseline.baselineEAR
        );
        const posture = computeHeadPosture(landmarks, activeBaseline);

        // Handle 15-second calibration buffer if active
        if (calibRef.current.active) {
          const elapsedCalib = (wallNow - calibRef.current.startedAt) / 1000;
          setCalibrationProgress(Math.min(100, Math.round((elapsedCalib / 15) * 100)));

          calibRef.current.ears.push(earAvg);
          calibRef.current.faceWidths.push(posture.faceWidth);
          calibRef.current.pitches.push(posture.pitchDeg + activeBaseline.baselinePitch);
          calibRef.current.luminances.push(lastLightingResultRef.current.luminance);

          if (elapsedCalib >= 15) {
            const avg = (arr: number[], fallback: number) =>
              arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : fallback;

            // Use 75th percentile of EAR as open-eye baseline (ignores brief blinks)
            const sortedEars = [...calibRef.current.ears].sort((a, b) => a - b);
            const openEar =
              sortedEars.length > 0
                ? sortedEars[Math.floor(sortedEars.length * 0.75)]
                : DEFAULT_BASELINE.baselineEAR;

            const newBaseline: CalibrationBaseline = {
              baselineEAR: Number(Math.max(0.2, openEar).toFixed(3)),
              baselineBlinkRate: Math.max(
                10,
                Math.min(24, Math.round(blinkStats.bpm * 4) / 1 || 15)
              ),
              baselineFaceWidth: Number(
                avg(calibRef.current.faceWidths, DEFAULT_BASELINE.baselineFaceWidth).toFixed(3)
              ),
              baselinePitch: Number(
                avg(calibRef.current.pitches, 0).toFixed(1)
              ),
              baselineLighting: Math.round(
                avg(calibRef.current.luminances, DEFAULT_BASELINE.baselineLighting)
              ),
              calibratedAt: new Date().toISOString(),
            };

            calibRef.current.active = false;
            setIsCalibrating(false);
            setCalibrationProgress(100);
            setBaseline(newBaseline);
            baselineRef.current = newBaseline;
            saveBaseline(newBaseline);
          }
        }

        sample = {
          timestamp: wallNow,
          earLeft,
          earRight,
          earAvg,
          bpm: blinkStats.bpm,
          completenessPct: blinkStats.completenessPct,
          fullBlinksInWindow: blinkStats.fullBlinksInWindow,
          partialBlinksInWindow: blinkStats.partialBlinksInWindow,
          prolongedClosuresPerMin: blinkStats.prolongedClosuresPerMin,
          faceWidth: posture.faceWidth,
          distanceStatus: posture.distanceStatus,
          pitchDeg: Math.round(posture.pitchDeg),
          yawDeg: Math.round(posture.yawDeg),
          rollDeg: Math.round(posture.rollDeg),
          postureStatus: posture.postureStatus,
          luminance: lastLightingResultRef.current.luminance,
          contrastStd: lastLightingResultRef.current.contrastStd,
          lightingStatus: lastLightingResultRef.current.lightingStatus,
          continuousScreenSec: Math.round(continuousScreenSecRef.current),
          faceDetected: true,
          fps,
        };
      } else {
        sample = {
          ...latestSampleRef.current,
          timestamp: wallNow,
          faceDetected: false,
          continuousScreenSec: Math.round(continuousScreenSecRef.current),
          luminance: lastLightingResultRef.current.luminance,
          contrastStd: lastLightingResultRef.current.contrastStd,
          lightingStatus: lastLightingResultRef.current.lightingStatus,
          fps,
        };
      }

      latestSampleRef.current = sample;
      setTelemetry(sample);
      if (sample.faceDetected) {
        setEarHistory((prev) => [...prev.slice(-39), Number(sample.earAvg.toFixed(3))]);
      }

      if (sample.faceDetected) {
        riskEngineRef.current.addSample(sample);
        const nextRisk = riskEngineRef.current.evaluate(sample, activeBaseline);
        latestRiskRef.current = nextRisk;
        setRisk(nextRisk);

        const alert = advisorRef.current.evaluate(sample, nextRisk, activeBaseline);
        if (alert) {
          setActiveAlert(alert);
          void dispatchSystemNotification(alert, notificationsEnabledRef.current);
        }

        // Persist 1-minute aggregate into TrendsData
        if (lastMinutePersistRef.current === 0) {
          lastMinutePersistRef.current = wallNow;
        } else if (wallNow - lastMinutePersistRef.current >= 60_000) {
          lastMinutePersistRef.current = wallNow;
          setTrends((prev) =>
            appendMinuteTelemetry(prev, {
              riskScore: nextRisk.totalScore,
              bpm: sample.bpm,
              completenessPct: sample.completenessPct,
              isLowLight: sample.lightingStatus === "Dim / Low Light",
            })
          );
        }
      }
    };

    rafRef.current = requestAnimationFrame(loop);
  }, [drawWireframe]);

  const stopSimulation = useCallback(() => {
    if (simIntervalRef.current !== null) {
      window.clearInterval(simIntervalRef.current);
      simIntervalRef.current = null;
    }
  }, []);

  const startTracking = useCallback(async () => {
    stopSimulation();
    setErrorMessage(null);
    setStatus("initializing");
    try {
      const mobile = isMobileRef.current;
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: mobile ? 320 : 640 },
          height: { ideal: mobile ? 240 : 480 },
          facingMode: "user",
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      await ensureLandmarker();
      lastTickSecRef.current = Date.now();
      setStatus("running");
      processLoop();
    } catch (err) {
      stopCamera();
      const name = err instanceof Error ? err.name : "";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        setStatus("permission_denied");
        setErrorMessage(
          "Camera permission was denied. Enable webcam access in your browser settings to start on-device monitoring."
        );
      } else {
        setStatus("error");
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Unable to initialize camera or MediaPipe FaceLandmarker."
        );
      }
    }
  }, [ensureLandmarker, processLoop, stopCamera]);

  const startSimulation = useCallback(() => {
    stopCamera();
    stopSimulation();
    setErrorMessage(null);
    setStatus("simulating");
    lastTickSecRef.current = Date.now();

    let tick = 0;
    simIntervalRef.current = window.setInterval(() => {
      tick += 1;
      const wallNow = Date.now();
      const elapsedSec = (wallNow - lastTickSecRef.current) / 1000;
      lastTickSecRef.current = wallNow;
      continuousScreenSecRef.current += elapsedSec;

      const activeBaseline = baselineRef.current;
      // Simulate realistic EAR with periodic blinks every ~3.5s
      const phase = tick % 42;
      let earAvg = activeBaseline.baselineEAR + (Math.sin(tick * 0.2) * 0.012);
      if (phase === 12 || phase === 13) earAvg = activeBaseline.baselineEAR * 0.25;
      else if (phase === 30) earAvg = activeBaseline.baselineEAR * 0.55; // partial blink

      const blinkStats = blinkTrackerRef.current.update(
        earAvg,
        wallNow,
        activeBaseline.baselineEAR
      );

      // Slowly vary posture/distance/lighting for realistic live telemetry
      const isClose = tick % 180 > 130;
      const isSlouch = tick % 220 > 165;
      const pitchDeg = isSlouch ? 14 : Math.round(Math.sin(tick * 0.05) * 4);
      const rollDeg = Math.round(Math.cos(tick * 0.04) * 3);
      const yawDeg = Math.round(Math.sin(tick * 0.03) * 5);
      const luminance = Math.round(124 + Math.sin(tick * 0.02) * 28);

      const sample: TelemetrySample = {
        timestamp: wallNow,
        earLeft: earAvg,
        earRight: earAvg + 0.004,
        earAvg,
        bpm: blinkStats.bpm > 0 ? blinkStats.bpm : 14,
        completenessPct: blinkStats.bpm > 0 ? blinkStats.completenessPct : 88,
        fullBlinksInWindow: blinkStats.fullBlinksInWindow,
        partialBlinksInWindow: blinkStats.partialBlinksInWindow,
        prolongedClosuresPerMin: blinkStats.prolongedClosuresPerMin,
        faceWidth: isClose
          ? activeBaseline.baselineFaceWidth * 1.26
          : activeBaseline.baselineFaceWidth,
        distanceStatus: isClose ? "Too Close" : "Optimal",
        pitchDeg,
        yawDeg,
        rollDeg,
        postureStatus: isSlouch ? "Slouching" : "Aligned",
        luminance,
        contrastStd: 34,
        lightingStatus: luminance < 65 ? "Dim / Low Light" : "Optimal",
        continuousScreenSec: Math.round(continuousScreenSecRef.current),
        faceDetected: true,
        fps: 12,
      };

      if (calibRef.current.active) {
        const elapsedCalib = (wallNow - calibRef.current.startedAt) / 1000;
        setCalibrationProgress(Math.min(100, Math.round((elapsedCalib / 15) * 100)));
        calibRef.current.ears.push(earAvg);
        calibRef.current.faceWidths.push(sample.faceWidth);
        calibRef.current.pitches.push(pitchDeg);
        calibRef.current.luminances.push(luminance);
        if (elapsedCalib >= 15) {
          const newBaseline: CalibrationBaseline = {
            ...activeBaseline,
            calibratedAt: new Date().toISOString(),
          };
          calibRef.current.active = false;
          setIsCalibrating(false);
          setCalibrationProgress(100);
          setBaseline(newBaseline);
          baselineRef.current = newBaseline;
          saveBaseline(newBaseline);
        }
      }

      latestSampleRef.current = sample;
      setTelemetry(sample);
      setEarHistory((prev) => [...prev.slice(-39), Number(earAvg.toFixed(3))]);

      riskEngineRef.current.addSample(sample);
      const nextRisk = riskEngineRef.current.evaluate(sample, activeBaseline);
      latestRiskRef.current = nextRisk;
      setRisk(nextRisk);

      const alert = advisorRef.current.evaluate(sample, nextRisk, activeBaseline);
      if (alert) {
        setActiveAlert(alert);
        void dispatchSystemNotification(alert, notificationsEnabledRef.current);
      }
    }, 85);
  }, [stopCamera, stopSimulation]);

  const startBatterySaver = useCallback(() => {
    stopCamera();
    stopSimulation();
    setErrorMessage(null);
    setStatus("battery_saver");
    lastTickSecRef.current = Date.now();

    simIntervalRef.current = window.setInterval(() => {
      const wallNow = Date.now();
      const elapsedSec = (wallNow - lastTickSecRef.current) / 1000;
      lastTickSecRef.current = wallNow;

      const isVisible =
        typeof document === "undefined" || document.visibilityState === "visible";
      if (isVisible) {
        awaySecRef.current = 0;
        continuousScreenSecRef.current += elapsedSec;
      } else {
        awaySecRef.current += elapsedSec;
        if (awaySecRef.current >= AUTO_BREAK_AWAY_SEC) {
          continuousScreenSecRef.current = 0;
        }
      }

      const sec = Math.round(continuousScreenSecRef.current);
      const sample: TelemetrySample = {
        ...INITIAL_TELEMETRY,
        timestamp: wallNow,
        continuousScreenSec: sec,
        faceDetected: isVisible,
        fps: 0,
      };
      setTelemetry(sample);
      const nextRisk = riskEngineRef.current.evaluate(sample, baselineRef.current);
      setRisk(nextRisk);

      if (sec >= 20 * 60) {
        const alert = advisorRef.current.evaluate(sample, nextRisk, baselineRef.current);
        if (alert) {
          setActiveAlert(alert);
          void dispatchSystemNotification(alert, notificationsEnabledRef.current);
        }
      }
    }, 1000);
  }, [stopCamera, stopSimulation]);

  const toggleNotifications = useCallback(async () => {
    const next = !notificationsEnabledRef.current;
    if (next) {
      const perm = await requestNotificationPermission();
      setNotificationPermission(perm);
    }
    notificationsEnabledRef.current = next;
    setNotificationsEnabled(next);
    saveNotificationsEnabled(next);
  }, []);

  const triggerTestNotification = useCallback(async () => {
    if (!notificationsEnabledRef.current) {
      const perm = await requestNotificationPermission();
      setNotificationPermission(perm);
      notificationsEnabledRef.current = true;
      setNotificationsEnabled(true);
      saveNotificationsEnabled(true);
    }
    await sendTestNotification(true);
  }, []);

  const pauseTracking = useCallback(() => {
    stopCamera();
    stopSimulation();
    setStatus("paused");
    drawWireframe(null);
  }, [drawWireframe, stopCamera, stopSimulation]);

  const startCalibration = useCallback(() => {
    calibRef.current = {
      active: true,
      startedAt: Date.now(),
      ears: [],
      faceWidths: [],
      pitches: [],
      luminances: [],
      initialBlinks: 0,
    };
    setCalibrationProgress(0);
    setIsCalibrating(true);
  }, []);

  const cancelCalibration = useCallback(() => {
    calibRef.current.active = false;
    setIsCalibrating(false);
    setCalibrationProgress(0);
  }, []);

  const completeBreak = useCallback(() => {
    continuousScreenSecRef.current = 0;
    awaySecRef.current = 0;
    setTelemetry((prev) => ({ ...prev, continuousScreenSec: 0 }));
    setTrends((prev) => recordBreakCompleted(prev));
    setActiveAlert(null);
  }, []);

  const dismissAlert = useCallback(() => {
    setActiveAlert(null);
  }, []);

  const snoozeAlerts = useCallback((minutes = 15) => {
    const until = advisorRef.current.setSnooze(minutes);
    setSnoozedUntilMs(until);
    setActiveAlert(null);
  }, []);

  const clearSnooze = useCallback(() => {
    advisorRef.current.clearSnooze();
    setSnoozedUntilMs(0);
  }, []);

  const clearTrendsData = useCallback(() => {
    const empty = createEmptyTrendsData();
    saveTrendsData(empty);
    setTrends(empty);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
      stopSimulation();
      if (landmarkerRef.current) {
        landmarkerRef.current.close();
        landmarkerRef.current = null;
      }
    };
  }, [stopCamera, stopSimulation]);

  return {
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
    stopSimulation,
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
  };
}
