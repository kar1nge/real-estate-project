import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

declare global {
  interface Window {
    clarity?: (...args: unknown[]) => void;
    __clarityLoaded?: boolean;
  }
}

const PROJECT_ID = "zszrlnao3z";
const CONSENT_KEY = "ndukawa-analytics-consent";

export default function ClarityTracker() {
  const { pathname } = useLocation();
  const isPrivate = pathname.startsWith("/manage") || pathname.startsWith("/activate/");
  const [choice, setChoice] = useState<string | null>(() => localStorage.getItem(CONSENT_KEY));

  useEffect(() => {
    if (isPrivate || choice !== "accepted") {
      window.clarity?.("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" });
      return;
    }
    if (!window.__clarityLoaded) {
      const clarity = (...args: unknown[]) => {
        const queue = (clarity as typeof clarity & { q?: unknown[][] }).q ?? [];
        queue.push(args);
        (clarity as typeof clarity & { q?: unknown[][] }).q = queue;
      };
      window.clarity = clarity;
      window.__clarityLoaded = true;
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.clarity.ms/tag/${PROJECT_ID}`;
      document.head.appendChild(script);
    }
    window.clarity?.("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
  }, [choice, isPrivate]);

  function chooseConsent(value: "accepted" | "declined") {
    localStorage.setItem(CONSENT_KEY, value);
    setChoice(value);
  }

  if (isPrivate || choice) return null;
  return (
    <aside className="fixed inset-x-4 bottom-4 z-[100] mx-auto max-w-3xl rounded-2xl border border-[#C5A572]/50 bg-white p-5 text-[#232323] shadow-2xl sm:inset-x-6 sm:flex sm:items-center sm:justify-between sm:gap-6" aria-label="Analytics preferences">
      <div>
        <p className="font-medium">Help us improve this website</p>
        <p className="mt-1 text-sm leading-6 text-[#4A4A4A]">With your choice, Microsoft Clarity can collect website usage and interaction data. Form fields are masked.</p>
      </div>
      <div className="mt-4 flex shrink-0 gap-2 sm:mt-0">
        <button onClick={() => chooseConsent("declined")} className="rounded-full border border-[#18352F] px-4 py-2 text-sm text-[#18352F]">Decline</button>
        <button onClick={() => chooseConsent("accepted")} className="rounded-full bg-[#18352F] px-4 py-2 text-sm text-white">Allow analytics</button>
      </div>
    </aside>
  );
}
