"use client";

// Counts a proof number up from zero the first time it scrolls into view ("15+", "1,000+").
// The real value is in the HTML from the start, so search engines and no-JS visitors see it.
import { useEffect, useRef } from "react";

export default function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    const m = value.match(/^([^\d]*)([\d,]+)(.*)$/);
    if (!el || !m || window.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof IntersectionObserver === "undefined") return;
    const [, pre, num, post] = m;
    const target = Number(num.replace(/,/g, ""));
    const fmt = (n: number) => pre + (num.includes(",") ? n.toLocaleString("en-US") : String(n)) + post;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const dur = 1400;
      const step = (t: number) => {
        const p = Math.min(1, (t - t0) / dur);
        el.textContent = fmt(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      el.textContent = fmt(0);
      raf = requestAnimationFrame(step);
    }, { rootMargin: "0px 0px -10% 0px" });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);
  return <span ref={ref} className="count-up">{value}</span>;
}
