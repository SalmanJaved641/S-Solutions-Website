"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const VISITOR_KEY = "me4tech_vid";
const SESSION_KEY = "me4tech_sid";
const HEARTBEAT_MS = 45_000;

function randomId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function getOrCreate(storage: Storage, key: string): string {
  try {
    const existing = storage.getItem(key);
    if (existing) return existing;
    const id = randomId();
    storage.setItem(key, id);
    return id;
  } catch {
    return randomId();
  }
}

function sendEvent(payload: Record<string, unknown>, useBeacon = false) {
  try {
    const json = JSON.stringify(payload);
    if (useBeacon && typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([json], { type: "application/json" });
      if (navigator.sendBeacon("/api/analytics/track", blob)) return;
    }
    void fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: json,
      keepalive: true,
    }).catch(() => {
      /* never disrupt visitor experience */
    });
  } catch {
    /* ignore */
  }
}

export function AnalyticsTracker() {
  const pathname = usePathname();
  const prevPathRef = useRef<string | undefined>(undefined);
  const enteredAtRef = useRef<number>(0);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin") || pathname.startsWith("/api")) {
      return;
    }

    const visitorId = getOrCreate(window.localStorage, VISITOR_KEY);
    const sessionId = getOrCreate(window.sessionStorage, SESSION_KEY);
    const params = new URLSearchParams(window.location.search);
    const prevPath = prevPathRef.current;
    const isFirstPageInMemory = prevPath === undefined;

    sendEvent({
      type: "pageview",
      path: pathname,
      prevPath,
      sessionId,
      visitorId,
      referrer: isFirstPageInMemory ? document.referrer || undefined : undefined,
      utmSource: params.get("utm_source") || undefined,
      utmMedium: params.get("utm_medium") || undefined,
      utmCampaign: params.get("utm_campaign") || undefined,
    });

    prevPathRef.current = pathname;
    enteredAtRef.current = Date.now();

    const flushDuration = (useBeacon: boolean) => {
      const elapsed = Date.now() - enteredAtRef.current;
      if (elapsed < 1000 || elapsed > 30 * 60 * 1000) return;
      enteredAtRef.current = Date.now();
      sendEvent(
        {
          type: "duration",
          path: pathname,
          sessionId,
          visitorId,
          durationMs: elapsed,
        },
        useBeacon
      );
    };

    const heartbeat = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        sendEvent({
          type: "heartbeat",
          path: pathname,
          sessionId,
          visitorId,
        });
      }
    }, HEARTBEAT_MS);

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        flushDuration(true);
      } else {
        enteredAtRef.current = Date.now();
      }
    };

    const onPageHide = () => flushDuration(true);

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      window.clearInterval(heartbeat);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
      flushDuration(false);
    };
  }, [pathname]);

  return null;
}
