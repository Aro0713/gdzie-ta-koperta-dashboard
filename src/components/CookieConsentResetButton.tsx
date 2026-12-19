"use client";

import { useState } from "react";
import {
  COOKIE_CONSENT_KEY,
  COOKIE_CONSENT_RESET_EVENT
} from "@/components/CookieConsent";

function clearAnalyticsCookies() {
  if (typeof document === "undefined") {
    return;
  }

  const cookies = document.cookie ? document.cookie.split(";") : [];
  for (const cookie of cookies) {
    const name = cookie.split("=")[0]?.trim();
    if (!name) continue;

    if (name === "_ga" || name.startsWith("_ga_")) {
      document.cookie = `${name}=; Max-Age=0; path=/`;
      document.cookie = `${name}=; Max-Age=0; path=/; domain=${window.location.hostname}`;
    }
  }
}

export function CookieConsentResetButton() {
  const [resetDone, setResetDone] = useState(false);

  function handleResetConsent() {
    try {
      window.localStorage.removeItem(COOKIE_CONSENT_KEY);
    } catch {
      // Ignorujemy brak dostępu do localStorage.
    }

    clearAnalyticsCookies();
    window.dispatchEvent(new Event(COOKIE_CONSENT_RESET_EVENT));
    setResetDone(true);
  }

  return (
    <div style={{ marginTop: "12px", marginBottom: "16px" }}>
      <button
        type="button"
        className="ghost-button"
        onClick={handleResetConsent}
      >
        Zmień lub wycofaj zgodę na cookies
      </button>

      {resetDone ? (
        <p style={{ marginTop: "8px", fontSize: "0.9rem", color: "#0f766e" }}>
          Poprzednia decyzja została wyczyszczona. Możesz wybrać nowe ustawienia
          w banerze na dole ekranu.
        </p>
      ) : null}
    </div>
  );
}
