"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type LazyMountProps = {
  children: ReactNode;
  fallback?: ReactNode;
  className?: string;
  style?: React.CSSProperties;
  rootMargin?: string;
  eager?: boolean;
};

export function LazyMount({
  children,
  fallback = null,
  className,
  style,
  rootMargin = "400px",
  eager = false,
}: LazyMountProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMounted, setIsMounted] = useState(eager);

  useEffect(() => {
    if (eager || isMounted) return;

    const element = containerRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setIsMounted(true);
        observer.disconnect();
      },
      { rootMargin }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [eager, isMounted, rootMargin]);

  return (
    <div ref={containerRef} className={className} style={style}>
      {isMounted ? children : fallback}
    </div>
  );
}
