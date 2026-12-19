"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { GA_MEASUREMENT_ID } from "@/lib/analytics";

export const COOKIE_CONSENT_KEY = "gdzietakoperta.cookieConsent.v1";
export const COOKIE_POLICY_VERSION = "2026-12-19";
export const COOKIE_CONSENT_RESET_EVENT = "gtk:cookie-consent-reset";

type CookieConsentValue = {
  accepted: boolean;
  acceptedAt: string;
  policyVersion: string;
};

type ConsentStatus = "pending" | "accepted" | "rejected";

function getCookieConsentStatus(): ConsentStatus {
  if (typeof window === "undefined") {
    return "pending";
  }

  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_KEY);

    if (!raw) {
      return "pending";
    }

    const parsed = JSON.parse(raw) as Partial<CookieConsentValue>;

    if (parsed.policyVersion !== COOKIE_POLICY_VERSION) {
      return "pending";
    }

    if (parsed.accepted === true) {
      return "accepted";
    }

    if (parsed.accepted === false) {
      return "rejected";
    }

    return "pending";
  } catch {
    return "pending";
  }
}

export function CookieConsent() {
  const [hydrated, setHydrated] = useState(false);
  const [status, setStatus] = useState<ConsentStatus>("pending");
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    setStatus(getCookieConsentStatus());
    setHydrated(true);

    const handleReset = () => {
      setConfirmed(false);
      setStatus("pending");
    };

    window.addEventListener(COOKIE_CONSENT_RESET_EVENT, handleReset);
    return () => {
      window.removeEventListener(COOKIE_CONSENT_RESET_EVENT, handleReset);
    };
  }, []);

  function saveConsent(accepted: boolean) {
    try {
      const value: CookieConsentValue = {
        accepted,
        acceptedAt: new Date().toISOString(),
        policyVersion: COOKIE_POLICY_VERSION
      };

      window.localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(value));
    } catch {
      // Jeżeli localStorage jest niedostępny, zapamiętujemy decyzję tylko w tej sesji.
    }

    setStatus(accepted ? "accepted" : "rejected");
  }

  function acceptCookiePolicy() {
    if (!confirmed) {
      return;
    }

    saveConsent(true);
  }

  function rejectAnalytics() {
    saveConsent(false);
  }

  if (!hydrated) {
    return null;
  }

  return (
    <>
      {status === "accepted" ? <Analytics /> : null}
      {status === "accepted" && GA_MEASUREMENT_ID ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('js', new Date());
              gtag('config', '${GA_MEASUREMENT_ID}');
            `}
          </Script>
        </>
      ) : null}

      {status === "pending" ? (
        <section
          className="cookie-consent"
          role="dialog"
          aria-label="Zgoda na cookies"
          aria-live="polite"
        >
          <div className="cookie-consent-copy">
            <strong>Cookies i dane lokalne</strong>
            <p>
              Korzystamy z niezbędnych plików cookies oraz pamięci lokalnej
              przeglądarki do działania mapy i logowania przez OpenStreetMap.
              Analityka (Vercel Analytics, Google Analytics 4) zostanie
              uruchomiona dopiero po wyrażeniu zgody.
            </p>

            <label className="cookie-consent-checkbox">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(event) => setConfirmed(event.target.checked)}
              />
              <span>
                Potwierdzam, że zapoznałem/am się z polityką cookies i
                akceptuję uruchomienie analityki.
              </span>
            </label>
          </div>

          <div className="cookie-consent-actions">
            <Link href="/polityka-cookies" className="ghost-button">
              Przeczytaj politykę
            </Link>

            <button
              type="button"
              className="ghost-button"
              onClick={rejectAnalytics}
            >
              Tylko niezbędne
            </button>

            <button
              type="button"
              className="primary-button cookie-consent-accept"
              onClick={acceptCookiePolicy}
              disabled={!confirmed}
            >
              Akceptuję
            </button>
          </div>
        </section>
      ) : null}
    </>
  );
}
