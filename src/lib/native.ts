import { useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { App as CapApp } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";
import { LocalNotifications } from "@capacitor/local-notifications";
import { Network } from "@capacitor/network";
import { Share } from "@capacitor/share";
import { SplashScreen } from "@capacitor/splash-screen";
import { StatusBar, Style } from "@capacitor/status-bar";

export function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android";
}

export async function triggerHaptic(kind: "light" | "medium" | "success" = "light") {
  if (!Capacitor.isNativePlatform()) return;
  try {
    if (kind === "success") {
      await Haptics.notification({ type: NotificationType.Success });
    } else {
      await Haptics.impact({
        style: kind === "medium" ? ImpactStyle.Medium : ImpactStyle.Light,
      });
    }
  } catch {
    // Ignore on unsupported devices
  }
}

export async function notifyFocusComplete() {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== "granted") {
      const req = await LocalNotifications.requestPermissions();
      if (req.display !== "granted") return;
    }
    await LocalNotifications.schedule({
      notifications: [
        {
          id: Math.floor(Date.now() % 100000),
          title: "Arth Focus Complete",
          body: "25-minute deep focus session finished. Great work!",
          schedule: { at: new Date(Date.now() + 100) },
        },
      ],
    });
  } catch {
    // Ignore notification errors
  }
}

export async function shareNote(title: string, text: string): Promise<"shared" | "copied" | "failed"> {
  if (Capacitor.isNativePlatform()) {
    try {
      await Share.share({
        title: title || "Arth A.I Note",
        text: `${title ? `${title}\n\n` : ""}${text}`,
        dialogTitle: "Share Note",
      });
      return "shared";
    } catch {
      return "failed";
    }
  }

  if (navigator.share) {
    try {
      await navigator.share({ title: title || "Arth A.I Note", text });
      return "shared";
    } catch {
      // Fall through to clipboard
    }
  }

  try {
    await navigator.clipboard.writeText(`${title ? `${title}\n\n` : ""}${text}`);
    return "copied";
  } catch {
    return "failed";
  }
}

export function useNetworkOnline(): boolean {
  const [online, setOnline] = useState<boolean>(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true,
  );

  useEffect(() => {
    let active = true;
    if (Capacitor.isNativePlatform()) {
      Network.getStatus()
        .then((status) => {
          if (active) setOnline(status.connected);
        })
        .catch(() => {});
      const sub = Network.addListener("networkStatusChange", (status) => {
        if (active) setOnline(status.connected);
      });
      return () => {
        active = false;
        void sub.then((handle) => handle.remove());
      };
    }

    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      active = false;
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  return online;
}

export async function initNativeAndroid(onDeepLink?: (path: string) => void) {
  if (!Capacitor.isNativePlatform()) return () => {};

  if (isNativeAndroid()) {
    try {
      await StatusBar.setStyle({ style: Style.Dark });
      await StatusBar.setBackgroundColor({ color: "#080D0D" });
      await StatusBar.setOverlaysWebView({ overlay: false });
    } catch {
      // Ignore if unavailable
    }
  }

  try {
    await SplashScreen.hide();
  } catch {
    // Ignore
  }

  const backHandle = await CapApp.addListener("backButton", ({ canGoBack }) => {
    const path = window.location.pathname;
    if (canGoBack && path !== "/" && path !== "/app") {
      window.history.back();
    } else {
      void CapApp.minimizeApp();
    }
  });

  const urlHandle = await CapApp.addListener("appUrlOpen", async ({ url }) => {
    try {
      await Browser.close();
    } catch {
      // Browser wasn't open
    }
    if (url.startsWith("arthai://")) {
      const cleaned = url.replace("arthai://auth", "/auth").replace("arthai://", "/");
      onDeepLink?.(cleaned || "/app");
    }
  });

  return () => {
    void backHandle.remove();
    void urlHandle.remove();
  };
}
