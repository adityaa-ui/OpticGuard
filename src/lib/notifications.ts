import type { AdvisorAlert } from "@/types/opticguard";

const NOTIF_PREF_KEY = "opticguard_notifications_enabled";

export type NotificationPermissionState =
  | NotificationPermission
  | "unsupported";

export function loadNotificationsEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = window.localStorage.getItem(NOTIF_PREF_KEY);
    if (raw === null) return false;
    return raw === "true";
  } catch {
    return false;
  }
}

export function saveNotificationsEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(NOTIF_PREF_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage quota errors
  }
}

export function getNotificationPermission(): NotificationPermissionState {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  return window.Notification.permission;
}

export function isIosSafariOutsidePwa(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(ua);
  const isStandalone =
    (window.navigator as unknown as { standalone?: boolean }).standalone ===
      true || window.matchMedia("(display-mode: standalone)").matches;
  return isIos && !isStandalone && !("Notification" in window);
}

export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return null;
  }
  try {
    const reg = await navigator.serviceWorker.register("/sw.js", {
      scope: "/",
    });
    return reg;
  } catch {
    return null;
  }
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  if (window.Notification.permission === "granted") {
    return "granted";
  }
  try {
    const perm = await window.Notification.requestPermission();
    return perm;
  } catch {
    return window.Notification.permission;
  }
}

export function playSoftNotificationChime(): void {
  if (typeof window === "undefined") return;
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
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch {
    // Ignore autoplay audio restrictions
  }
}

export function triggerHapticFeedback(): void {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate([180, 80, 180]);
    } catch {
      // Ignore unsupported devices
    }
  }
}

/**
 * Dispatches an OS/mobile system notification via ServiceWorkerRegistration (preferred
 * for Android/PWA system tray + action buttons) with fallback to window.Notification.
 */
export async function dispatchSystemNotification(
  alert: Pick<AdvisorAlert, "title" | "message">,
  enabled: boolean
): Promise<void> {
  if (!enabled || typeof window === "undefined") return;

  playSoftNotificationChime();
  triggerHapticFeedback();

  if (!("Notification" in window) || window.Notification.permission !== "granted") {
    return;
  }

  const options: NotificationOptions & {
    vibrate?: number[];
    actions?: Array<{ action: string; title: string }>;
    renotify?: boolean;
  } = {
    body: alert.message,
    icon: "/icon.svg",
    badge: "/icon.svg",
    tag: "opticguard-alert",
    renotify: true,
    vibrate: [180, 80, 180],
    actions: [
      { action: "start-break", title: "Start 20s Break" },
      { action: "snooze", title: "Snooze 15m" },
    ],
  };

  try {
    if ("serviceWorker" in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && "showNotification" in reg) {
        await reg.showNotification(`OPTICGUARD // ${alert.title}`, options);
        return;
      }
    }
    new window.Notification(`OPTICGUARD // ${alert.title}`, {
      body: alert.message,
      icon: "/icon.svg",
      tag: "opticguard-alert",
    });
  } catch {
    // Fallback quietly if OS blocks notification
  }
}

export async function sendTestNotification(enabled: boolean): Promise<void> {
  await dispatchSystemNotification(
    {
      title: "System Alert Test",
      message:
        "Device notifications are active. OPTICGUARD will alert you for 20-20-20 breaks, low blink rate, and posture shifts.",
    },
    enabled
  );
}
