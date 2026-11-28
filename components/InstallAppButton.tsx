"use client";
import { useEffect, useState } from "react";
import { Download, X, Share, PlusSquare, MoreVertical } from "lucide-react";

/* eslint-disable @typescript-eslint/no-explicit-any */
type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/**
 * Always-visible "Install App" button for the header. Uses the native
 * beforeinstallprompt on Android/Chrome; shows step-by-step instructions on
 * iOS (and any browser that hides the native prompt). Hidden once installed.
 * variant="card" renders the full-width "Install App" banner used under the
 * homepage header; variant="pill" is the compact header button.
 */
export default function InstallAppButton({ variant = "pill" }: { variant?: "pill" | "card" }) {
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const [installed, setInstalled] = useState(true); // assume installed until we know otherwise (avoids flash)
  const [showHelp, setShowHelp] = useState(false);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setInstalled(standalone);
    setIsIos(/iphone|ipad|ipod/i.test(navigator.userAgent));

    const onBIP = (e: Event) => { e.preventDefault(); setEvt(e as BIPEvent); };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onBIP as EventListener);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBIP as EventListener);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (evt) {
      try { await evt.prompt(); await evt.userChoice; } catch {}
      setEvt(null);
      return;
    }
    setShowHelp(true); // iOS / browsers without the native prompt
  }

  if (installed) return null;

  const installCard = (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "clamp(8px, 4px + 1vw, 12px)",
        margin: "clamp(10px, 6px + 1.2vw, 16px) 0 0",
        padding: "clamp(9px, 5px + 1vw, 14px)",
        borderRadius: "clamp(16px, 11px + 1.2vw, 20px)",
        border: "1px solid var(--border-default)",
        background: "var(--bg-surface)",
        boxShadow: "var(--shadow-card)",
      }}
    >
      <svg width="34" height="40" viewBox="6 0 28 40" fill="none" aria-hidden="true" style={{ flexShrink: 0, color: "var(--text-secondary)", width: "clamp(24px, 14px + 2.4vw, 34px)", height: "auto", aspectRatio: "34 / 40" }}>
        <rect x="9" y="3" width="22" height="34" rx="5" stroke="currentColor" strokeWidth="2" />
        <path d="M16.5 7h7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontWeight: 600,
            fontSize: "clamp(15px, 11px + 1vw, 18px)",
            lineHeight: 1.2,
            color: "var(--text-primary)",
          }}
        >
          Install App
        </div>
        <div style={{ fontSize: "clamp(11px, 9px + .5vw, 12px)", color: "var(--ink-2)", marginTop: 2, lineHeight: 1.3 }}>
          Opens from your home screen, works offline
        </div>
      </div>

      <button
        type="button"
        className="iab-card-btn"
        onClick={install}
        aria-label="Install the InstaGrab app"
        style={{
          position: "relative",
          flexShrink: 0,
          height: "clamp(36px, 28px + 2vw, 44px)",
          minWidth: 64,
          padding: "0 clamp(14px, 8px + 1.6vw, 20px)",
          borderRadius: "clamp(11px, 8px + .8vw, 14px)",
          cursor: "pointer",
          color: "var(--text-primary)",
          fontWeight: 600,
          fontSize: "clamp(13px, 11px + .5vw, 15px)",
          background: "var(--bg-surface)",
          border: "1px solid var(--border-default)",
        }}
      >
        Install
      </button>
    </div>
  );

  return (
    <>
      {variant === "card" ? installCard : (
      <button className="btn btn-molten iab" onClick={install}
        aria-label="Install the InstaGrab app" title="Install the app — works offline, opens from your home screen"
        style={{ height: 40, padding: "0 14px", fontSize: 13 }}>
        <Download size={15} strokeWidth={1.75} />
        <span className="iab-label">Install App</span>
      </button>
      )}

      {showHelp && (
        <div onClick={() => setShowHelp(false)} role="dialog" aria-modal="true" aria-label="How to install"
          style={{ position: "fixed", inset: 0, zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, background: "var(--overlay-scrim)", backdropFilter: "blur(8px)" }}>
          <div onClick={(e) => e.stopPropagation()} className="card" style={{ maxWidth: 380, width: "100%", padding: 26, position: "relative" }}>
            <button onClick={() => setShowHelp(false)} aria-label="Close" className="btn-icon" style={{ position: "absolute", top: 12, right: 12 }}>
              <X size={18} strokeWidth={1.5} />
            </button>
            <span className="medallion" style={{ margin: "0 auto 14px" }}><Download size={24} strokeWidth={1.5} /></span>
            <h3 style={{ fontSize: 19, textAlign: "center", marginBottom: 16 }}>Install InstaGrab</h3>
            {isIos ? (
              <ol style={{ display: "flex", flexDirection: "column", gap: 12, listStyle: "none", padding: 0 }}>
                <li style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 14, color: "var(--ink-2)" }}>
                  <Share size={18} strokeWidth={1.5} style={{ color: "var(--text-secondary)", flexShrink: 0 }} />
                  Tap the <b>Share</b> button in Safari&apos;s toolbar
                </li>
                <li style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 14, color: "var(--ink-2)" }}>
                  <PlusSquare size={18} strokeWidth={1.5} style={{ color: "var(--text-secondary)", flexShrink: 0 }} />
                  Scroll and tap <b>Add to Home Screen</b>
                </li>
                <li style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 14, color: "var(--ink-2)" }}>
                  <Download size={18} strokeWidth={1.5} style={{ color: "var(--text-secondary)", flexShrink: 0 }} />
                  Tap <b>Add</b> — InstaGrab appears like a real app
                </li>
              </ol>
            ) : (
              <ol style={{ display: "flex", flexDirection: "column", gap: 12, listStyle: "none", padding: 0 }}>
                <li style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 14, color: "var(--ink-2)" }}>
                  <MoreVertical size={18} strokeWidth={1.5} style={{ color: "var(--text-secondary)", flexShrink: 0 }} />
                  Open your browser&apos;s <b>⋮ menu</b>
                </li>
                <li style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 14, color: "var(--ink-2)" }}>
                  <Download size={18} strokeWidth={1.5} style={{ color: "var(--text-secondary)", flexShrink: 0 }} />
                  Tap <b>Install app</b> (or <b>Add to Home screen</b>)
                </li>
              </ol>
            )}
            <p className="mono" style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 16, lineHeight: 1.6, textAlign: "center" }}>
              Free, no store needed — opens instantly, works offline, and shows up in your Share menu.
            </p>
          </div>
        </div>
      )}

      <style jsx>{`
        .iab-card-btn::after {
          content: "";
          position: absolute;
          inset: -2px; /* keeps a 40px touch target around the 36px visual button */
        }
        @media (max-width: 479px) {
          .iab .iab-label { display: none; }
          .iab { padding: 0 11px !important; }
        }
      `}</style>
    </>
  );
}
