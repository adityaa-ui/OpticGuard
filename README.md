<div align="center">

# OPTICGUARD AI

### Real-Time, On-Device Digital Eye Strain Risk Monitoring System

**Preventive visual wellness powered by client-side computer vision, adaptive behavioral telemetry, and cross-device notifications.**

[![Next.js](https://img.shields.io/badge/Next.js-App_Router-0D0D0E?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-0D0D0E?style=for-the-badge&logo=typescript&logoColor=3178C6)](https://www.typescriptlang.org/)
[![MediaPipe](https://img.shields.io/badge/MediaPipe-FaceLandmarker_478-0D0D0E?style=for-the-badge&logo=google&logoColor=FF3B6B)](https://developers.google.com/mediapipe)
[![Privacy](https://img.shields.io/badge/Privacy-100%25_On--Device-10B981?style=for-the-badge)](#privacy-by-design--security)
[![PWA Ready](https://img.shields.io/badge/Platform-Desktop_%26_Mobile_PWA-F59E0B?style=for-the-badge)](#mobile-efficiency--pwa-architecture)

</div>

---

## Table of Contents

1. [Overview & Problem Statement](#overview--problem-statement)
2. [Core Objectives & Scope](#core-objectives--scope)
3. [System Architecture & Data Pipeline](#system-architecture--data-pipeline)
4. [Monitored Risk Factors & Computer Vision Math](#monitored-risk-factors--computer-vision-math)
5. [Personalised Calibration & Rolling Risk Scoring](#personalised-calibration--rolling-risk-scoring)
6. [Adaptive Suggestions & Cross-Device Notification Engine](#adaptive-suggestions--cross-device-notification-engine)
7. [Design System & Motion Architecture](#design-system--motion-architecture)
8. [Mobile Efficiency & PWA Architecture](#mobile-efficiency--pwa-architecture)
9. [Daily & Weekly Trends Analytics Dashboard](#daily--weekly-trends-analytics-dashboard)
10. [Tech Stack](#tech-stack)
11. [Project Directory Structure](#project-directory-structure)
12. [Installation & Local Development](#installation--local-development)
13. [Deployment Guide (GitHub & Vercel)](#deployment-guide-github--vercel)
14. [Privacy by Design & Security](#privacy-by-design--security)
15. [Known Limitations & Future Scope](#known-limitations--future-scope)
16. [Wellness Disclaimer & License](#wellness-disclaimer--license)

---

## Overview & Problem Statement

### The Challenge: Digital Eye Strain (Computer Vision Syndrome)
Students, software engineers, remote professionals, and mobile users spend the majority of their waking hours looking at backlit screens. Prolonged exposure frequently leads to **Digital Eye Strain (DES)**—also known as **Computer Vision Syndrome (CVS)**—characterized by:
* Ocular dryness, burning, and irritation
* Tension headaches and brow fatigue
* Blurred or fluctuating near-to-far focus
* Neck, shoulder, and upper-back musculoskeletal strain

### Why Existing Solutions Fall Short
* **Gradual Onset:** Symptoms accumulate silently during deep focus and are typically noticed only after discomfort becomes persistent.
* **Static Timers Fail:** Generic fixed-interval alarms (such as rigid 20-minute timers) ignore actual ocular behavior, frequently get dismissed during flow states, and fail to account for environmental factors like dim rooms or leaning too close to a display.
* **Hardware Friction:** Specialized eye-tracking glasses or external sensors are expensive and impractical for everyday adoption.

### The OpticGuard AI Solution
OpticGuard AI turns any standard built-in laptop webcam, USB camera, or smartphone front camera into a **real-time preventive eye-care assistant**. By combining lightweight 478-point facial landmark tracking with system activity signals entirely in browser memory, OpticGuard estimates a **personalized eye strain risk score** and delivers timely, context-aware interventions before physical symptoms set in.

---

## Core Objectives & Scope

| Dimension | Specification |
| :--- | :--- |
| **Target Users** | Students, software developers, office workers, researchers, and remote professionals |
| **Supported Platforms** | Desktop/Laptop browsers (Chrome, Edge, Safari, Firefox) & Mobile PWA (Android Chrome, iOS 16.4+ Home Screen) |
| **Hardware Requirement** | Standard built-in/USB webcam or mobile front camera (zero wearables or external sensors) |
| **Processing Model** | 100% client-side WebAssembly / WebGL inference; offline-capable once loaded |
| **Positioning** | Preventive daily wellness aid and habit-awareness tool (not a medical diagnostic device) |

---

## System Architecture & Data Pipeline

All five stages execute strictly within the client browser runtime (`in-memory` frames + `localStorage` numeric telemetry):

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│                        100% CLIENT-SIDE BROWSER PIPELINE                     │
└──────────────────────────────────────────────────────────────────────────────┘

  [1. CAPTURE]                   [2. DETECT]                   [3. EXTRACT]
 ┌──────────────┐               ┌──────────────┐              ┌────────────────┐
 │ Webcam Stream│──────────────▶│ MediaPipe    │─────────────▶│ • Blink BPM    │
 │ (12 FPS Desk │               │ FaceLandmarker│             │ • Completeness │
 │  8 FPS Mob)  │               │ (478 Points) │              │ • Closure (ms) │
 ├──────────────┤               ├──────────────┤              │ • Distance/Pose│
 │ System State │──────────────▶│ Offscreen    │─────────────▶│ • Luminance    │
 │ & Visibility │               │ Canvas Pixel │              │ • Session Time │
 └──────────────┘               └──────────────┘              └───────┬────────┘
        │                                                             │
  (Frames discarded                                                   ▼
   immediately in RAM)          [5. ADVISE & LOG]              [4. SCORE RISK]
                               ┌────────────────┐             ┌────────────────┐
                               │ • Native OS /  │◀────────────│ Rolling 1m/5m  │
                               │   Mobile Push  │             │ Window Model   │
                               │ • 20-20-20 UI  │             │ Calibrated to  │
                               │ • Local Trends │             │ User Baseline  │
                               └────────────────┘             └────────────────┘
