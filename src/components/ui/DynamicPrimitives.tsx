'use client';

import React, { useRef, useEffect, useState } from 'react';

/**
 * Interactive card with GPU-smooth mouse-following spotlight highlight.
 */
export function SpotlightCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      className={`spotlight-card ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Smooth scroll-triggered reveal with stagger support.
 */
export function MotionReveal({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Kinetic horizontal ecosystem strip (pauses smoothly on hover).
 */
export function EcosystemMarquee({ items }: { items: string[] }) {
  const doubled = [...items, ...items];
  return (
    <div
      dir="ltr"
      className="marquee-wrap relative overflow-hidden border-y border-zinc-200 dark:border-white/10 bg-white dark:bg-[#0b0b0f] py-4 select-none"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-white dark:from-[#0b0b0f] to-transparent z-10" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-white dark:from-[#0b0b0f] to-transparent z-10" />
      <div className="marquee-track items-center gap-10">
        {doubled.map((item, idx) => (
          <div
            key={`${item}-${idx}`}
            className="flex items-center gap-10 shrink-0"
          >
            <span className="font-mono text-xs sm:text-[13px] font-medium uppercase tracking-[0.2em] text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors">
              {item}
            </span>
            <span className="w-1 h-1 rounded-full bg-red-600/80" />
          </div>
        ))}
      </div>
    </div>
  );
}
