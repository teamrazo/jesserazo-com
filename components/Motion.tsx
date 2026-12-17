"use client";

import { usePathname } from "next/navigation";
import { Children, cloneElement, isValidElement, useEffect, useRef, type CSSProperties, type ReactElement, type ReactNode } from "react";
import { track } from "@/lib/track";

// Site-wide motion is plain CSS (app/globals.css, "Motion" block) plus one small observer, so
// pages do not ship an animation library. Only ScrollStory (Home, My Story) loads motion/react.
// Everything respects the visitor's reduce-motion setting.

// Premium "snap" easing, shared with ScrollStory.
export const EASE = [0.16, 1, 0.3, 1] as const;

// Kept for layout.tsx; motion/react's provider now lives inside ScrollStory.
export function MotionProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

// Adds data-in="true" once the element scrolls into view. CSS does the animation.
function useInView<T extends HTMLElement>(margin = "0px 0px -12% 0px") {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") { el.dataset.in = "true"; return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.dataset.in = "true"; io.disconnect(); }
    }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return ref;
}

// Section-level reveal as it enters the viewport.
export function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useInView<HTMLDivElement>();
  return <div ref={ref} className={`rv ${className}`}>{children}</div>;
}

// Staggered group: children wrapped in <RevealItem> rise in one after another.
export function RevealGroup({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useInView<HTMLDivElement>("0px 0px -10% 0px");
  let i = 0;
  const kids = Children.map(children, (c) =>
    isValidElement(c) ? cloneElement(c as ReactElement<{ index?: number }>, { index: i++ }) : c,
  );
  return <div ref={ref} className={`rv-group ${className}`}>{kids}</div>;
}

export function RevealItem({ children, className = "", index = 0 }: { children: ReactNode; className?: string; index?: number }) {
  return <div className={`rv-item ${className}`} style={{ "--rv-i": index } as CSSProperties}>{children}</div>;
}

// Hero headline: each line slides up. Text stays painted so it never delays first paint.
export function HeadlineLines({ lines, className = "" }: { lines: { text: string; accent?: boolean }[]; className?: string }) {
  return (
    <h1 className={className}>
      {lines.map((l, i) => (
        <span key={l.text} className="block overflow-hidden pb-[0.06em]">
          <span className={`hl-line block ${l.accent ? "sheen text-purple" : ""}`} style={{ "--hl-i": i } as CSSProperties}>
            {l.text}
          </span>
        </span>
      ))}
    </h1>
  );
}

// Magnetic wrapper for the primary CTA. Desktop pointers only; inert on touch and reduced motion.
export function Magnetic({ children, strength = 0.35, radius = 60 }: { children: ReactNode; strength?: number; radius?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const set = (x: number, y: number) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { el.style.transform = `translate3d(${x}px, ${y}px, 0)`; });
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const near = Math.abs(dx) < r.width / 2 + radius && Math.abs(dy) < r.height / 2 + radius;
      set(near ? dx * strength : 0, near ? dy * strength : 0);
    };
    const reset = () => set(0, 0);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", reset);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", reset);
    };
  }, [radius, strength]);
  return (
    <span ref={ref} className="magnetic inline-block will-change-transform">
      {children}
    </span>
  );
}

// One listener for the whole site: any element with data-track="event:label" reports a click.
// Also reports scroll depth at 50% and 90%.
export function EngagementTracker() {
  const pathname = usePathname();
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-track]");
      if (!el) return;
      const [event, label] = (el.dataset.track || "").split(":");
      if (event === "cta_click" || event === "path_click") track(event, { label: label || el.textContent?.trim() || "" });
    };
    const marks = new Set<number>();
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      const pct = (window.scrollY / max) * 100;
      for (const m of [50, 90]) {
        if (pct >= m && !marks.has(m)) {
          marks.add(m);
          track("scroll_depth", { percent: m });
        }
      }
    };
    document.addEventListener("click", onClick);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);
  return null;
}
