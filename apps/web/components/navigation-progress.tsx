"use client";

import NextTopLoader from "nextjs-toploader";

export function NavigationProgress() {
  return (
    <NextTopLoader
      color="#2563eb"
      height={3}
      showSpinner={false}
      crawl
      crawlSpeed={200}
      speed={200}
      easing="ease"
      shadow="0 0 12px rgba(37,99,235,0.45)"
    />
  );
}
