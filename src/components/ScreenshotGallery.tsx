'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';

export type GalleryItem = {
  title: string;
  desc: string;
  src: string;
};

type Labels = {
  open: string;
  close: string;
  previous: string;
  next: string;
  zoomIn: string;
  zoomOut: string;
};

/**
 * Screenshot cards that open a full-screen viewer. In the viewer a click
 * toggles between "fit to screen" and the image's real size (scrollable).
 */
export function ScreenshotGallery({ items, labels }: { items: GalleryItem[]; labels: Labels }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);

  const close = useCallback(() => {
    setOpenIndex(null);
    setZoomed(false);
  }, []);

  const step = useCallback(
    (delta: number) => {
      setZoomed(false);
      setOpenIndex((current) => {
        if (current === null) return current;
        return (current + delta + items.length) % items.length;
      });
    },
    [items.length],
  );

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
      else if (event.key === 'ArrowRight') step(1);
      else if (event.key === 'ArrowLeft') step(-1);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [openIndex, close, step]);

  const active = openIndex === null ? null : items[openIndex];

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item, index) => (
          <div
            key={item.title}
            className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#111114] flex flex-col"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(index)}
              aria-label={`${labels.open}: ${item.title}`}
              className="group relative aspect-[16/10] bg-zinc-900 border-b border-zinc-200 dark:border-white/10 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-red-600"
            >
              <Image
                src={item.src}
                alt={item.title}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <span className="absolute end-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-black/70 px-2.5 py-1.5 text-[11px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                <ZoomIn className="w-3.5 h-3.5" />
                {labels.open}
              </span>
            </button>
            <div className="p-5">
              <h3 className="font-display font-bold text-base text-zinc-950 dark:text-white mb-1">{item.title}</h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {active && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          className="fixed inset-0 z-[100] flex flex-col bg-black/90 backdrop-blur-sm"
          onClick={close}
        >
          <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-3 text-white" onClick={(e) => e.stopPropagation()}>
            <p className="font-display font-semibold text-sm sm:text-base truncate">
              {active.title}
              <span className="ms-3 font-mono text-xs text-zinc-400">
                {(openIndex ?? 0) + 1} / {items.length}
              </span>
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={zoomed ? labels.zoomOut : labels.zoomIn}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                {zoomed ? <ZoomOut className="w-5 h-5" /> : <ZoomIn className="w-5 h-5" />}
              </button>
              <button
                type="button"
                onClick={close}
                aria-label={labels.close}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className={`relative flex-1 min-h-0 ${zoomed ? 'overflow-auto' : 'overflow-hidden flex items-center justify-center p-4 sm:p-8'}`}>
            {/* Plain img: the viewer needs the full-resolution file, not a resized variant. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={active.src}
              alt={active.title}
              onClick={(e) => {
                e.stopPropagation();
                setZoomed((z) => !z);
              }}
              className={
                zoomed
                  ? 'max-w-none w-auto h-auto cursor-zoom-out'
                  : 'max-w-full max-h-full object-contain rounded-xl shadow-2xl cursor-zoom-in'
              }
            />
          </div>

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  step(-1);
                }}
                aria-label={labels.previous}
                className="absolute start-3 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  step(1);
                }}
                aria-label={labels.next}
                className="absolute end-3 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <p className="pb-3 text-center text-xs text-zinc-400" onClick={(e) => e.stopPropagation()}>
            {active.desc}
          </p>
        </div>
      )}
    </>
  );
}
