"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/* Fire a global toast (see Toasts.tsx) from anywhere. */
export interface ToastOpts { actionLabel?: string; onAction?: () => void; }
export function toast(message: string, opts?: ToastOpts) {
  if (typeof window !== "undefined")
    window.dispatchEvent(new CustomEvent("cf-toast", { detail: { message, ...opts } }));
}

/* True once the element scrolls into view (fires once). */
export function useInView<T extends HTMLElement>(threshold = 0.18) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") { setInView(true); return; }
    const io = new IntersectionObserver(
      (entries) => { if (entries.some((e) => e.isIntersecting)) { setInView(true); io.disconnect(); } },
      { threshold, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, inView };
}

/* Scroll-reveal wrapper: rise + fade + slight un-blur, staggered by `delay` (ms). */
export function Reveal({ children, delay = 0, className = "", style }: {
  children: ReactNode; delay?: number; className?: string; style?: CSSProperties;
}) {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className={`reveal${inView ? " in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms`, ...style }}>
      {children}
    </div>
  );
}

/* Animated number counter — counts up with easeOutExpo when scrolled into view. */
export function Counter({ value, prefix = "", suffix = "", duration = 1500, className = "" }: {
  value: number; prefix?: string; suffix?: string; duration?: number; className?: string;
}) {
  const { ref, inView } = useInView<HTMLSpanElement>(0.4);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(value); return; }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setShown(Math.round(value * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, duration]);
  return <span ref={ref} className={className}>{prefix}{shown.toLocaleString("en-US")}{suffix}</span>;
}

/* Kinetic headline: each word rises out of a mask, staggered. Words wrapped
   in *asterisks* render as italic serif accent words. */
export function Kinetic({ text, className = "", baseDelay = 0 }: {
  text: string; className?: string; baseDelay?: number;
}) {
  const words = text.split(" ");
  return (
    <span className={`kinetic ${className}`} aria-label={text.replaceAll("*", "")}>
      {words.map((w, i) => {
        const accent = w.startsWith("*");
        const clean = w.replaceAll("*", "");
        return (
          <span className="kw-mask" key={i} aria-hidden="true">
            <span className={`kw${accent ? " kw-accent" : ""}`} style={{ animationDelay: `${baseDelay + i * 90}ms` }}>
              {clean}{i < words.length - 1 ? "\u00A0" : ""}
            </span>
          </span>
        );
      })}
    </span>
  );
}
