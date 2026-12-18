"use client";
import { useEffect, useState } from "react";

interface Toast { id: number; message: string; leaving: boolean; actionLabel?: string; onAction?: () => void; }

export default function Toasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  useEffect(() => {
    const onToast = (e: Event) => {
      const detail = (e as CustomEvent).detail as { message: string; actionLabel?: string; onAction?: () => void } | string;
      const t: Toast = typeof detail === "string"
        ? { id: Date.now() + Math.random(), message: detail, leaving: false }
        : { id: Date.now() + Math.random(), message: detail.message, leaving: false, actionLabel: detail.actionLabel, onAction: detail.onAction };
      const life = t.onAction ? 6500 : 3200;
      setToasts((prev) => [...prev.slice(-2), t]);
      window.setTimeout(() => setToasts((prev) => prev.map((x) => (x.id === t.id ? { ...x, leaving: true } : x))), life);
      window.setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== t.id)), life + 450);
    };
    window.addEventListener("cf-toast", onToast);
    return () => window.removeEventListener("cf-toast", onToast);
  }, []);
  const act = (t: Toast) => {
    t.onAction?.();
    setToasts((prev) => prev.filter((x) => x.id !== t.id));
  };
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast${t.leaving ? " leaving" : ""}`} role="status">
          <span className="toast-dot" aria-hidden="true">✓</span>
          <span className="toast-msg">{t.message}</span>
          {t.onAction && (
            <button type="button" className="toast-undo" onClick={() => act(t)}>
              {t.actionLabel ?? "Undo"}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
