"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { CLIENT_LOGOS } from "@jobbersoft/shared/about-page";

const AUTO_SCROLL_SPEED = 0.6;

type ClientLogosCarouselProps = {
  edgeFadeClassName?: string;
};

export function ClientLogosCarousel({
  edgeFadeClassName = "from-white",
}: ClientLogosCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const loopWidthRef = useRef(0);
  const dragRef = useRef({ pointerId: -1, startX: 0, scrollLeft: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const items = [...CLIENT_LOGOS, ...CLIENT_LOGOS];

  const normalizeScroll = useCallback((el: HTMLDivElement) => {
    const loop = loopWidthRef.current;
    if (loop <= 0) return;
    while (el.scrollLeft >= loop) el.scrollLeft -= loop;
    while (el.scrollLeft < 0) el.scrollLeft += loop;
  }, []);

  const measureLoop = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    loopWidthRef.current = el.scrollWidth / 2;
    normalizeScroll(el);
  }, [normalizeScroll]);

  useEffect(() => {
    measureLoop();
    const el = scrollerRef.current;
    if (!el) return;

    const observer = new ResizeObserver(measureLoop);
    observer.observe(el);

    return () => observer.disconnect();
  }, [measureLoop]);

  useEffect(() => {
    if (isDragging || isHovered) return;

    let frame = 0;
    const tick = () => {
      const el = scrollerRef.current;
      if (el && loopWidthRef.current > 0) {
        el.scrollLeft += AUTO_SCROLL_SPEED;
        normalizeScroll(el);
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isDragging, isHovered, normalizeScroll]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollerRef.current;
    if (!el || event.button !== 0) return;

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      scrollLeft: el.scrollLeft,
    };
    setIsDragging(true);
    el.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current.pointerId !== event.pointerId) return;

    const el = scrollerRef.current;
    if (!el) return;

    const delta = event.clientX - dragRef.current.startX;
    el.scrollLeft = dragRef.current.scrollLeft - delta;
    normalizeScroll(el);
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current.pointerId !== event.pointerId) return;

    scrollerRef.current?.releasePointerCapture(event.pointerId);
    dragRef.current.pointerId = -1;
    setIsDragging(false);
  };

  return (
    <div className="relative">
      <div
        className={`pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r sm:w-24 ${edgeFadeClassName}`}
        aria-hidden
      />
      <div
        className={`pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l sm:w-24 ${edgeFadeClassName}`}
        aria-hidden
      />

      <div
        ref={scrollerRef}
        className={`flex gap-8 overflow-x-auto px-4 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] sm:gap-12 sm:px-6 [&::-webkit-scrollbar]:hidden ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        role="region"
        aria-label="Client logos"
        aria-roledescription="carousel"
      >
        {items.map((client, index) => (
          <div
            key={`${client.name}-${index}`}
            className="flex min-w-[10rem] shrink-0 items-center justify-center bg-transparent px-4 py-3 sm:min-w-[12rem] sm:px-6 sm:py-4"
            draggable={false}
          >
            <Image
              src={client.src}
              alt={client.name}
              width={200}
              height={80}
              className="pointer-events-none h-14 w-auto max-w-full select-none object-contain sm:h-16 lg:h-[4.5rem]"
              draggable={false}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
