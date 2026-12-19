export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || "G-P54B31KTHH";

type EventParamValue = string | number | boolean | undefined;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Wysyła niestandardowe zdarzenie do Google Analytics 4 (gtag),
 * jeśli użytkownik zaakceptował cookies i skrypt GA4 jest załadowany.
 */
export function trackEvent(
  eventName: string,
  params?: Record<string, EventParamValue>
): void {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }

  if (!params) {
    window.gtag("event", eventName);
    return;
  }

  const cleanParams: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) {
      cleanParams[key] = value;
    }
  }

  window.gtag("event", eventName, cleanParams);
}
